import { css } from 'styled-components';
import { SuomifiTheme } from '../../theme';

/**
 * How long after the slide-out starts the slot begins to collapse.
 * 0 overlaps the two fully.
 */
const COLLAPSE_DELAY = '100ms';

export const baseStyles = (theme: SuomifiTheme) => css`
  &.fi-toast-provider {
    position: fixed;
    top: var(--fi-toast-top, ${theme.spacing.xs});
    left: 0;
    right: 0;
    padding-inline: var(--fi-toast-offset, ${theme.spacing.xs});
    z-index: var(--fi-toast-z-index, ${theme.zindexes.toast});
    /* The container spans the viewport width; only the toasts take clicks */
    pointer-events: none;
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
        width: fit-content;
        min-width: 350px;
      }
    }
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
