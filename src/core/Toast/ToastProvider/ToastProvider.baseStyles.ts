import { css } from 'styled-components';
import { SuomifiTheme } from '../../theme';

/**
Delay between slide-out start and vertical collapse
 */
const COLLAPSE_DELAY = '100ms';

/*
 * Nudges let services fine-tune the position from their own CSS, e.g.
 * `.fi-toast-provider { --fi-toast-nudge-y: 8px; }`.
 * Values need a unit (0px, not 0), or the calc() using them becomes invalid.
 */
const NUDGE_X = 'var(--fi-toast-nudge-x, 0px)';
const NUDGE_Y = 'var(--fi-toast-nudge-y, 0px)';

/*
 * Offset that aligns toasts with the right edge of a centered content area.
 */
const contentWidthStyles = (gap: string, contentMaxWidth: string) => css`
  padding-inline: max(${gap}, calc((100% - ${contentMaxWidth}) / 2 + ${gap}));
  padding-inline-end: calc(
    max(${gap}, calc((100% - ${contentMaxWidth}) / 2 + ${gap})) + ${NUDGE_X}
  );
`;

export const baseStyles = (
  theme: SuomifiTheme,
  contentMaxWidth?: string,
) => css`
  &.fi-toast-provider {
    position: fixed;
    top: calc(var(--fi-toast-top, ${theme.spacing.xs}) + ${NUDGE_Y});
    left: 0;
    right: 0;
    padding-inline-end: calc(
      var(--fi-toast-offset, ${theme.spacing.xs}) + ${NUDGE_X}
    );
    z-index: var(--fi-toast-z-index, ${theme.zindexes.toast});
    /* The container spans the viewport width; only the toasts take clicks */
    pointer-events: none;
    margin-left: ${theme.spacing.xs};
    ${contentMaxWidth && contentWidthStyles(theme.spacing.xs, contentMaxWidth)};
  }

  & .fi-toast-provider_slot {
    display: grid;
    grid-template-rows: 1fr;
    transition: grid-template-rows ${theme.transitions.toastTime}
      ${theme.transitions.basicTimingFunction};

    &.fi-toast-provider_slot--collapsing {
      grid-template-rows: 0fr;
      transition-delay: ${COLLAPSE_DELAY};
    }
  }

  & .fi-toast-provider_slot-inner {
    /* Lets the grid row shrink below the content's height */
    min-height: 0;
  }

  & .fi-toast-provider_slot-content {
    display: flex;
    justify-content: flex-end;
    /* The gap is inside the collapsing row, so it closes along with the slot */
    padding-bottom: ${theme.spacing.xs};

    & > .fi-toast {
      pointer-events: auto;
      /* stylelint-disable media-query-no-invalid */
      @media (min-width: ${theme.breakpoints.s}) {
        width: 350px;
      }
    }
  }

  & .fi-toast-provider_content {
    line-height: inherit;
  }

  @media (prefers-reduced-motion: reduce) {
    & .fi-toast-provider_slot,
    & .fi-toast-provider_slot.fi-toast-provider_slot--collapsing {
      /* Not 0, so transitionend still fires */
      transition-duration: 1ms;
      transition-delay: 0s;
    }
  }
`;
