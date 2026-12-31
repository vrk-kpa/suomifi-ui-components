'use client';

import React, {
  ReactNode,
  RefObject,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { styled } from 'styled-components';
import classnames from 'classnames';
import { InternalToastProps, Toast } from '../Toast';
import { TOAST_CLOSING_CLASS_NAME, useToast } from './useToast';
import { baseStyles } from './ToastProvider.baseStyles';
import { HtmlDiv, HtmlDivWithRef, HtmlDivWithRefProps } from '../../../reset';
import { VisuallyHidden } from '../../VisuallyHidden/VisuallyHidden';
import { SuomifiThemeContext, SuomifiThemeProp } from '../../theme';
import { useAnnouncer } from '../../utils/Announcer/useAnnouncer';
import { getLogger } from '../../../utils/log/logger';

export interface ToastProviderProps {
  children: ReactNode;
  /** Accessible name for each toast's close button */
  closeText: string;
  /**
   * Selector for the element toasts are placed below while it's in view,
   * usually the site header. If nothing matches, toasts are placed at the top
   * of the viewport.
   * @default 'header'
   */
  headerSelector?: string;
  /**
   * Selector for the main content area. Toasts align with its right edge.
   * If nothing matches, toasts are placed at the edge of the viewport.
   * @default 'main'
   */
  mainSelector?: string;
  /**
   * Max width of main content area. Providing this will allow dynamic
   * horizontal alignment without using resize observers.
   *
   * For a width that varies by screen size, pass a CSS custom property,
   * e.g. `'var(--content-max-width)'`, and set it in your own media queries.
   */
  contentMaxWidth?: string;
  /**
   * z-index of the toast container. Defaults to the theme's `zindexes.toast`.
   */
  zIndex?: number;
}

export interface ShowToastOptions
  extends Pick<
    InternalToastProps,
    'headingText' | 'headingVariant' | 'className'
  > {
  /** @default 10000. `null` disables auto-close. */
  duration?: number | null;
  /** Defaults to the element that had focus when the toast was shown. */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** Overrides the provider's closeText for this toast */
  closeText?: string;
  /**
   * Called when the user clicks the close button, before the toast closes.
   * Not called when the toast closes by timeout or dismissToast.
   */
  onCloseButtonClick?: () => void;
}

export interface ToastsContextValue {
  /** Shows a toast and returns its id */
  showToast: (content: ReactNode, options?: ShowToastOptions) => number;
  /** Closes a toast early */
  dismissToast: (id: number) => void;
}

const baseClassName = 'fi-toast-provider';
export const toastProviderClassNames = {
  slot: `${baseClassName}_slot`,
  slotCollapsing: `${baseClassName}_slot--collapsing`,
  slotInner: `${baseClassName}_slot-inner`,
  slotContent: `${baseClassName}_slot-content`,
  content: `${baseClassName}_content`,
};

/** Removes a collapsed slot if its transitionend never fires */
const COLLAPSE_FALLBACK_TIMEOUT = 1000;

const ToastsContext = createContext<ToastsContextValue | null>(null);

export const useToasts = () => {
  const context = useContext(ToastsContext);
  if (!context) {
    throw new Error('useToasts must be used within a ToastProvider');
  }
  return context;
};

const findAnchor = (selector: string, warned: Set<string>) => {
  const element = document.querySelector(selector);
  if (!element && !warned.has(selector)) {
    warned.add(selector);
    getLogger().warn(
      `ToastProvider: no element matches "${selector}". Toasts are positioned relative to the viewport instead.`,
    );
  }
  return element;
};

/** Below the header while it's in view, otherwise below the top of the viewport */
const getTop = (header: Element | null, gap: number) =>
  Math.max(header?.getBoundingClientRect().bottom ?? 0, 0) + gap;

/** Aligned with the main content area's right edge, except on small screens */
const getOffset = (main: Element | null, gap: number, breakpoint: string) => {
  const isMobile =
    window.matchMedia?.(`(min-width: ${breakpoint})`).matches === false;
  if (isMobile || !main) return gap;
  return (
    document.documentElement.clientWidth -
    main.getBoundingClientRect().right +
    gap
  );
};

/** Sets or removes a CSS custom property on an element */
const setProperty = (
  element: HTMLElement | null,
  name: string,
  value: string | null,
) => {
  if (!element) return;
  if (value === null) element.style.removeProperty(name);
  else element.style.setProperty(name, value);
};

interface StyledToastContainerProps
  extends HtmlDivWithRefProps,
    SuomifiThemeProp {
  contentMaxWidth?: string;
}

const StyledToastContainer = styled(
  ({ theme, contentMaxWidth, ...passProps }: StyledToastContainerProps) => (
    <HtmlDivWithRef {...passProps} />
  ),
)`
  ${({ theme, contentMaxWidth }) => baseStyles(theme, contentMaxWidth)}
`;

interface ToastEntry {
  id: number;
  content: ReactNode;
  options: ShowToastOptions;
  returnFocusRef: RefObject<HTMLElement | null>;
  dismissed: boolean;
}

interface ToastItemProps {
  entry: ToastEntry;
  closeText: string;
  onAnnounce: (text: string) => void;
  onRemove: (id: number) => void;
}

const ToastItem = ({
  entry,
  closeText,
  onAnnounce,
  onRemove,
}: ToastItemProps) => {
  const { options } = entry;

  const toast = useToast({
    defaultOpen: true,
    duration: options.duration,
    returnFocusRef: entry.returnFocusRef,
  });
  const { close } = toast;
  const contentRef = useRef<HTMLDivElement>(null);
  const announced = useRef(false);
  const [collapsed, setCollapsed] = useState(false);

  const closing = toast.state !== 'open';
  const slideDone = toast.state === 'hidden';

  useEffect(() => {
    if (announced.current) return;
    announced.current = true;
    const text = contentRef.current?.textContent ?? '';
    onAnnounce([options.headingText, text].filter(Boolean).join('. '));
  }, [onAnnounce, options.headingText]);

  useEffect(() => {
    if (entry.dismissed) close();
  }, [entry.dismissed, close]);

  useEffect(() => {
    if (slideDone && collapsed) onRemove(entry.id);
  }, [slideDone, collapsed, entry.id, onRemove]);

  // Fallback in case transitionend never fires
  useEffect(() => {
    if (!slideDone) return;
    const timer = window.setTimeout(
      () => onRemove(entry.id),
      COLLAPSE_FALLBACK_TIMEOUT,
    );
    return () => window.clearTimeout(timer);
  }, [slideDone, entry.id, onRemove]);

  const { className: animationClassName, ...lifecycleProps } = toast.toastProps;

  return (
    <HtmlDiv
      className={classnames(toastProviderClassNames.slot, {
        [toastProviderClassNames.slotCollapsing]: closing,
      })}
      aria-hidden={closing || undefined}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && closing) setCollapsed(true);
      }}
    >
      <HtmlDiv className={toastProviderClassNames.slotInner}>
        <HtmlDiv className={toastProviderClassNames.slotContent}>
          <Toast
            {...lifecycleProps}
            className={classnames(animationClassName, options.className, {
              [TOAST_CLOSING_CLASS_NAME]: slideDone,
            })}
            headingText={options.headingText}
            headingVariant={options.headingVariant}
            showCloseButton
            closeText={options.closeText ?? closeText}
            onCloseButtonClick={() => {
              options.onCloseButtonClick?.();
              close();
            }}
          >
            <HtmlDivWithRef
              className={toastProviderClassNames.content}
              forwardedRef={contentRef}
            >
              {entry.content}
            </HtmlDivWithRef>
          </Toast>
        </HtmlDiv>
      </HtmlDiv>
    </HtmlDiv>
  );
};

export const ToastProvider = ({
  children,
  closeText,
  headerSelector = 'header',
  mainSelector = 'main',
  contentMaxWidth,
  zIndex,
}: ToastProviderProps) => {
  const { suomifiTheme } = useContext(SuomifiThemeContext);
  const nextId = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const warnedSelectors = useRef(new Set<string>());
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const { announce, announcerProps } = useAnnouncer();
  const hasToasts = toasts.length > 0;

  const gap = parseFloat(suomifiTheme.spacing.xs);
  const breakpoint = suomifiTheme.breakpoints.s;

  // Positions are written as CSS custom properties through the ref rather
  // than rendered as inline styles: nothing appears in server-rendered HTML,
  // and scrolling doesn't re-render React.
  useEffect(() => {
    setProperty(
      containerRef.current,
      '--fi-toast-z-index',
      zIndex === undefined ? null : String(zIndex),
    );
  }, [zIndex]);

  const updateTop = useCallback(() => {
    const header = findAnchor(headerSelector, warnedSelectors.current);
    setProperty(
      containerRef.current,
      '--fi-toast-top',
      `${getTop(header, gap)}px`,
    );
  }, [headerSelector, gap]);

  const updateOffset = useCallback(() => {
    if (contentMaxWidth) return;
    const main = findAnchor(mainSelector, warnedSelectors.current);
    setProperty(
      containerRef.current,
      '--fi-toast-offset',
      `${getOffset(main, gap, breakpoint)}px`,
    );
  }, [contentMaxWidth, mainSelector, gap, breakpoint]);

  /*
   * Keep the position up to date while any toast is visible, listening only
   * to what can affect it.
   */
  useEffect(() => {
    if (!hasToasts) return;
    const measureOffset = !contentMaxWidth;

    // Throttle measurements to one measurement per frame, however many events fire
    let frame = 0;
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        updateTop();
        updateOffset();
      });
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    if (measureOffset) window.addEventListener('resize', scheduleUpdate);

    // Workaround for when ResizeObserver missing in some test environments such as jsdom
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(scheduleUpdate);
    const observed = [
      document.querySelector(headerSelector),
      ...(measureOffset
        ? [document.querySelector(mainSelector), document.documentElement]
        : []),
    ];
    observed.forEach((element) => {
      if (element) observer?.observe(element);
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      observer?.disconnect();
    };
  }, [
    hasToasts,
    contentMaxWidth,
    headerSelector,
    mainSelector,
    updateTop,
    updateOffset,
  ]);

  const showToast = useCallback(
    (content: ReactNode, options: ShowToastOptions = {}) => {
      const id = nextId.current;
      nextId.current += 1;
      const activeElement =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      updateTop();
      updateOffset();
      setToasts((current) => [
        ...current,
        {
          id,
          content,
          options,
          returnFocusRef: options.returnFocusRef ?? { current: activeElement },
          dismissed: false,
        },
      ]);
      return id;
    },
    [updateTop, updateOffset],
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((current) =>
      current.map((toast) =>
        toast.id === id ? { ...toast, dismissed: true } : toast,
      ),
    );
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast],
  );

  return (
    <ToastsContext.Provider value={value}>
      {children}
      <VisuallyHidden {...announcerProps} />
      <StyledToastContainer
        className={baseClassName}
        forwardedRef={containerRef}
        theme={suomifiTheme}
        contentMaxWidth={contentMaxWidth}
      >
        {toasts.map((entry) => (
          <ToastItem
            key={entry.id}
            entry={entry}
            closeText={closeText}
            onAnnounce={announce}
            onRemove={removeToast}
          />
        ))}
      </StyledToastContainer>
    </ToastsContext.Provider>
  );
};
