import { css } from 'styled-components';
import { SuomifiTheme } from '../theme';
import { element, font } from '../theme/reset';

export const baseStyles = (theme: SuomifiTheme) => css`
  ${element(theme)}
  ${font(theme)('bodyText')}

  &.fi-details {
    & .fi-details_summary {
      color: ${theme.colors.highlightBase};
      display: flex;
      align-items: center;
      justify-content: flex-start;
      ${font(theme)('bodyTextSmall')}

      &:focus-visible {
        position: relative;
        ${theme.focuses.highContrastFocus} /* For high contrast mode */

        &::after {
          ${theme.focuses.absoluteFocus}
        }
      }
      list-style: none;

      & .fi-icon {
        transform: rotate(-90deg);
        padding-left: 1px;
        margin-right: ${theme.spacing.insetM};
      }
    }
    & .fi-details_content {
      border-left: 2px solid ${theme.colors.highlightBase};
      padding-left: ${theme.spacing.s};
      padding-top: ${theme.spacing.xs};
      padding-bottom: ${theme.spacing.xxs};
      margin-left: ${theme.spacing.insetM};
      margin-top: ${theme.spacing.xxs};
    }

    &[open] .fi-icon {
      transform: rotate(0deg);
    }
  }
`;
