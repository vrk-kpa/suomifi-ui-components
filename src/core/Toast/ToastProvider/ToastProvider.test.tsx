import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import 'jest-styled-components';
import {
  ToastProvider,
  useToasts,
  toastProviderClassNames,
} from './ToastProvider';

let lastId = -1;

const TestView = () => {
  const { showToast, dismissToast } = useToasts();
  return (
    <>
      <button
        onClick={() => {
          lastId = showToast('First message');
        }}
      >
        Show first
      </button>
      <button
        onClick={() => {
          lastId = showToast('Second message');
        }}
      >
        Show second
      </button>
      <button onClick={() => dismissToast(lastId)}>Dismiss last</button>
    </>
  );
};

describe('ToastProvider', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const setup = (contentMaxWidth?: string) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <ToastProvider closeText="Close" contentMaxWidth={contentMaxWidth}>
        <TestView />
      </ToastProvider>,
    );
    const click = (name: string) =>
      user.click(screen.getByRole('button', { name }));
    const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));
    // Query only the toast stack; the announcer repeats the same text
    const toasts = () =>
      within(document.querySelector('.fi-toast-provider') as HTMLElement);
    const getToast = (text: string) =>
      toasts().getByText(text).closest('.fi-toast') as HTMLElement;
    const getSlot = (text: string) =>
      toasts()
        .getByText(text)
        .closest(`.${toastProviderClassNames.slot}`) as HTMLElement;
    return { user, click, advance, toasts, getToast, getSlot };
  };

  it('throws a helpful error when useToasts is used outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => null);
    expect(() => render(<TestView />)).toThrow(
      'useToasts must be used within a ToastProvider',
    );
  });

  it('shows several toasts at once', async () => {
    const { click, toasts } = setup();
    await click('Show first');
    await click('Show second');
    expect(toasts().getByText('First message')).toBeInTheDocument();
    expect(toasts().getByText('Second message')).toBeInTheDocument();
  });

  it('keeps existing toasts mounted when a new one is shown', async () => {
    const { click, getToast } = setup();
    await click('Show first');
    const first = getToast('First message');
    await click('Show second');
    expect(getToast('First message')).toBe(first);
  });

  it('dismisses only the given toast', async () => {
    const { click, getSlot } = setup();
    await click('Show first');
    await click('Show second');
    await click('Dismiss last');
    expect(getSlot('Second message')).toHaveClass(
      toastProviderClassNames.slotCollapsing,
    );
    expect(getSlot('First message')).not.toHaveClass(
      toastProviderClassNames.slotCollapsing,
    );
  });

  it('removes a toast once both the slide and the collapse have finished', async () => {
    const { click, toasts, getToast, getSlot } = setup();
    await click('Show first');
    await click('Dismiss last');
    fireEvent.transitionEnd(getSlot('First message'));
    expect(toasts().getByText('First message')).toBeInTheDocument();
    fireEvent.animationEnd(getToast('First message'));
    expect(toasts().queryByText('First message')).not.toBeInTheDocument();
  });

  it('removes a toast via the fallback if the collapse never ends', async () => {
    const { click, toasts, getToast, advance } = setup();
    await click('Show first');
    await click('Dismiss last');
    fireEvent.animationEnd(getToast('First message'));
    advance(999);
    expect(toasts().getByText('First message')).toBeInTheDocument();
    advance(1);
    expect(toasts().queryByText('First message')).not.toBeInTheDocument();
  });

  it('auto-dismisses after the default duration', async () => {
    const { click, advance, getSlot } = setup();
    await click('Show first');
    advance(10000);
    expect(getSlot('First message')).toHaveClass(
      toastProviderClassNames.slotCollapsing,
    );
  });

  it('announces each toast once', async () => {
    const { click, advance } = setup();
    await click('Show first');
    await click('Show second');
    const region = document.querySelector('[aria-live="polite"]');
    advance(200);
    expect(region).toHaveTextContent('First message');
    advance(400);
    expect(region).toHaveTextContent('Second message');
  });

  it('renders no inline style on the container', () => {
    setup();
    expect(document.querySelector('.fi-toast-provider')).not.toHaveAttribute(
      'style',
    );
  });

  describe('contentMaxWidth', () => {
    const getContainer = () =>
      document.querySelector('.fi-toast-provider') as HTMLElement;

    it('measures the offset when not set', async () => {
      const { click } = setup();
      await click('Show first');
      expect(getContainer().style.getPropertyValue('--fi-toast-offset')).toBe(
        '10px',
      );
    });

    it('computes the offset in CSS instead of measuring it', async () => {
      const { click } = setup('1200px');
      await click('Show first');
      expect(getContainer().style.getPropertyValue('--fi-toast-offset')).toBe(
        '',
      );
      expect(getContainer()).toHaveStyleRule(
        'padding-inline',
        'max(10px, calc((100% - 1200px) / 2 + 10px))',
        { modifier: '&.fi-toast-provider' },
      );
    });
  });

  describe('position nudges', () => {
    const renderProvider = (contentMaxWidth?: string) => {
      render(
        <ToastProvider closeText="Close" contentMaxWidth={contentMaxWidth}>
          {null}
        </ToastProvider>,
      );
      return document.querySelector('.fi-toast-provider') as HTMLElement;
    };
    const modifier = '&.fi-toast-provider';

    it('adds the vertical nudge to the top position', () => {
      expect(renderProvider()).toHaveStyleRule(
        'top',
        expect.stringContaining('+ var(--fi-toast-nudge-y, 0px)'),
        { modifier },
      );
    });

    it('adds the horizontal nudge to the end padding', () => {
      expect(renderProvider()).toHaveStyleRule(
        'padding-inline-end',
        expect.stringContaining('+ var(--fi-toast-nudge-x, 0px)'),
        { modifier },
      );
    });

    it('adds the horizontal nudge with contentMaxWidth', () => {
      expect(renderProvider('1200px')).toHaveStyleRule(
        'padding-inline-end',
        expect.stringMatching(
          /max\(10px, calc\(\(100% - 1200px\) \/ 2 \+ 10px\)\) \+ var\(--fi-toast-nudge-x, 0px\)/,
        ),
        { modifier },
      );
    });
  });
});
