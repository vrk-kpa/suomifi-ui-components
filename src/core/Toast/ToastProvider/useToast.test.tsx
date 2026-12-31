import React, { useRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toast } from '../Toast';
import {
  useToast,
  UseToastOptions,
  TOAST_CLOSING_CLASS_NAME,
} from './useToast';

const TestToast = (props: Omit<UseToastOptions, 'returnFocusRef'>) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const toast = useToast({ returnFocusRef: triggerRef, ...props });
  return (
    <>
      <div aria-live="polite">
        {toast.isVisible && (
          <Toast
            {...toast.toastProps}
            data-testid="toast"
            showCloseButton
            closeText="Close"
            onCloseButtonClick={toast.close}
          >
            Test content
          </Toast>
        )}
      </div>
      <button ref={triggerRef} onClick={toast.open}>
        Show toast
      </button>
      <button>Outside</button>
    </>
  );
};

describe('useToast', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const setup = (props: Omit<UseToastOptions, 'returnFocusRef'> = {}) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const utils = render(<TestToast {...props} />);
    const open = () =>
      user.click(screen.getByRole('button', { name: 'Show toast' }));
    const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));
    const finishExit = () =>
      fireEvent.animationEnd(screen.getByTestId('toast'));
    return { user, open, advance, finishExit, ...utils };
  };

  describe('opening and closing', () => {
    it('is hidden by default', () => {
      setup();
      expect(screen.queryByTestId('toast')).not.toBeInTheDocument();
    });

    it('shows the toast when opened', async () => {
      const { open } = setup();
      await open();
      expect(screen.getByTestId('toast')).toBeInTheDocument();
      expect(screen.getByTestId('toast')).not.toHaveClass(
        TOAST_CLOSING_CLASS_NAME,
      );
    });

    it('applies the closing class until the exit animation ends', async () => {
      const { user, open, finishExit } = setup();
      await open();
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.getByTestId('toast')).toHaveClass(TOAST_CLOSING_CLASS_NAME);
      finishExit();
      expect(screen.queryByTestId('toast')).not.toBeInTheDocument();
    });

    it('ignores animationend events bubbling from children', async () => {
      const { user, open } = setup();
      await open();
      await user.click(screen.getByRole('button', { name: 'Close' }));
      fireEvent.animationEnd(screen.getByText('Test content'));
      expect(screen.getByTestId('toast')).toBeInTheDocument();
    });

    it('removes the toast after exitTimeout if no animation ends', async () => {
      const { user, open, advance } = setup({ exitTimeout: 500 });
      await open();
      await user.click(screen.getByRole('button', { name: 'Close' }));
      advance(499);
      expect(screen.getByTestId('toast')).toBeInTheDocument();
      advance(1);
      expect(screen.queryByTestId('toast')).not.toBeInTheDocument();
    });

    it('calls onClosed once the toast is removed', async () => {
      const onClosed = jest.fn();
      const { user, open, finishExit } = setup({ onClosed });
      await open();
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onClosed).not.toHaveBeenCalled();
      finishExit();
      expect(onClosed).toHaveBeenCalledTimes(1);
    });
  });

  describe('auto-dismiss', () => {
    it('starts closing after the given duration', async () => {
      const { open, advance } = setup({ duration: 3000 });
      await open();
      advance(2999);
      expect(screen.getByTestId('toast')).not.toHaveClass(
        TOAST_CLOSING_CLASS_NAME,
      );
      advance(1);
      expect(screen.getByTestId('toast')).toHaveClass(TOAST_CLOSING_CLASS_NAME);
    });

    it('does not auto-dismiss when duration is null', async () => {
      const { open, advance } = setup({ duration: null });
      await open();
      advance(60000);
      expect(screen.getByTestId('toast')).not.toHaveClass(
        TOAST_CLOSING_CLASS_NAME,
      );
    });

    it('restarts the timer when opened again', async () => {
      const { open, advance } = setup({ duration: 3000 });
      await open();
      advance(2000);
      await open();
      advance(2000);
      expect(screen.getByTestId('toast')).not.toHaveClass(
        TOAST_CLOSING_CLASS_NAME,
      );
      advance(1000);
      expect(screen.getByTestId('toast')).toHaveClass(TOAST_CLOSING_CLASS_NAME);
    });
  });

  describe('pausing', () => {
    it('pauses while hovered', async () => {
      const { user, open, advance } = setup({ duration: 3000 });
      await open();
      await user.hover(screen.getByTestId('toast'));
      advance(10000);
      expect(screen.getByTestId('toast')).not.toHaveClass(
        TOAST_CLOSING_CLASS_NAME,
      );
      await user.unhover(screen.getByTestId('toast'));
      advance(3000);
      expect(screen.getByTestId('toast')).toHaveClass(TOAST_CLOSING_CLASS_NAME);
    });

    it('pauses while focus is inside', async () => {
      const { open, advance } = setup({ duration: 3000 });
      await open();
      act(() => screen.getByRole('button', { name: 'Close' }).focus());
      advance(10000);
      expect(screen.getByTestId('toast')).not.toHaveClass(
        TOAST_CLOSING_CLASS_NAME,
      );
      act(() => screen.getByRole('button', { name: 'Outside' }).focus());
      advance(3000);
      expect(screen.getByTestId('toast')).toHaveClass(TOAST_CLOSING_CLASS_NAME);
    });

    it('stays paused when the mouse leaves but focus remains inside', async () => {
      const { user, open, advance } = setup({ duration: 3000 });
      await open();
      await user.hover(screen.getByTestId('toast'));
      act(() => screen.getByRole('button', { name: 'Close' }).focus());
      await user.unhover(screen.getByTestId('toast'));
      advance(10000);
      expect(screen.getByTestId('toast')).not.toHaveClass(
        TOAST_CLOSING_CLASS_NAME,
      );
    });
  });

  describe('focus management', () => {
    it('returns focus to returnFocusRef when closed with focus inside', async () => {
      const { user, open } = setup();
      await open();
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.getByRole('button', { name: 'Show toast' })).toHaveFocus();
    });

    it('does not move focus when closed with focus outside', async () => {
      const { open, advance } = setup({ duration: 3000 });
      await open();
      act(() => screen.getByRole('button', { name: 'Outside' }).focus());
      advance(3000);
      expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
    });
  });
});
