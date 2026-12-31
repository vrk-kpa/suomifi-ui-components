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

      & .fi-details_icon {
        transform: rotate(-90deg) scale(0.8, 1);
        padding-left: 1px;
        margin-right: ${theme.spacing.insetM};
      }
    }
    & .fi-details_content {
      border-left: 2px solid ${theme.colors.highlightBase};
      padding: ${theme.spacing.xs} 0 ${theme.spacing.xxs} ${theme.spacing.s};
      margin-left: ${theme.spacing.insetM};
      margin-top: ${theme.spacing.xxs};
    }

    &[open] .fi-details_icon {
      transform: rotate(0deg) scale(0.8, 1);
    }
  }
`;
