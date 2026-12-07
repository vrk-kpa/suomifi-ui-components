import React, { act } from 'react';
import { render, cleanup, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DateInput } from './DateInput';

describe('snapshots match', () => {
  describe('date input', () => {
    test('minimal implementation', () => {
      const { baseElement } = render(<DateInput labelText="Date" />);
      expect(baseElement).toMatchSnapshot();
      cleanup();
    });

    test('hidden label with placeholder', () => {
      const { baseElement } = render(
        <DateInput
          labelText="Date"
          labelMode="hidden"
          visualPlaceholder="DateInput"
        />,
      );
      expect(baseElement).toMatchSnapshot();
      cleanup();
    });

    test('hint text', () => {
      const { baseElement } = render(
        <DateInput labelText="Date" hintText="User format D.M.YYYY" />,
      );
      expect(baseElement).toMatchSnapshot();
      cleanup();
    });

    test('optional text', () => {
      const { baseElement } = render(
        <DateInput labelText="Date" optionalText="optional" />,
      );
      expect(baseElement).toMatchSnapshot();
      cleanup();
    });

    test('success status with statustext', () => {
      const { baseElement } = render(
        <DateInput labelText="Date" statusText="Success" status="success" />,
      );
      expect(baseElement).toMatchSnapshot();
      cleanup();
    });

    test('error status with statustext', () => {
      const { baseElement } = render(
        <DateInput labelText="Date" statusText="Error" status="error" />,
      );
      expect(baseElement).toMatchSnapshot();
      cleanup();
    });
  });

  describe('date input with datepicker', () => {
    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
    });

    afterEach(() => {
      cleanup();
      jest.useRealTimers();
    });

    test('with smallScreen', async () => {
      const user = userEvent.setup({ delay: null });
      const { baseElement, getByRole } = render(
        <DateInput
          labelText="Date"
          visualPlaceholder="DateInput"
          smallScreen
          datePickerEnabled
          value="15.1.2020"
        />,
      );
      await user.click(getByRole('button'));
      await waitFor(() => {
        expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();
      });
      expect(baseElement).toMatchSnapshot();
    });

    test('with controlled input value', async () => {
      const user = userEvent.setup({ delay: null });
      const { baseElement, getByRole } = render(
        <DateInput
          labelText="Date"
          visualPlaceholder="DateInput"
          datePickerEnabled
          value="15.1.2020"
        />,
      );
      await user.click(getByRole('button'));
      await waitFor(() => {
        expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();
      });
      expect(baseElement).toMatchSnapshot();
    });
  });
});

describe('keyboard events', () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date('2010-01-01'));
  });

  // Re-establish fake timers after each test since global cleanup resets them
  afterEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2010-01-01'));
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('closes dialog with Escape', async () => {
    const user = userEvent.setup({ delay: null });
    const { baseElement, getByRole } = render(
      <DateInput labelText="Date" datePickerEnabled />,
    );
    await user.click(getByRole('button'));
    await waitFor(() => {
      expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();
    });
    await user.keyboard('{Escape}');
    expect(baseElement.querySelector('[role="dialog"]')).toBe(null);
    cleanup();
  });
});

describe('callbacks', () => {
  describe('shouldDisableDate', () => {
    it('has date disabled', async () => {
      const user = userEvent.setup({ delay: null });
      const { baseElement, getByRole } = render(
        <DateInput
          labelText="Date"
          datePickerEnabled
          shouldDisableDate={(date) => date.getDate() === 18}
        />,
      );
      await user.click(getByRole('button'));
      const dateButton = baseElement.querySelector(
        '.fi-month-day_button--disabled',
      );
      expect(dateButton).toHaveAttribute('aria-disabled');
      cleanup();
    });
  });

  describe('onChange', () => {
    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
    });

    afterEach(() => {
      cleanup();
      jest.useRealTimers();
    });

    it('calls onChange when input value is changed', async () => {
      const user = userEvent.setup({ delay: null });
      const mockOnChange = jest.fn();
      const { getByRole } = render(
        <DateInput labelText="Date" onChange={mockOnChange} />,
      );
      await user.clear(getByRole('textbox'));
      await user.type(getByRole('textbox'), '1.1.2020');
      expect(mockOnChange).toBeCalledWith({
        value: '1.1.2020',
        date: new Date(2020, 0, 1),
      });
    });

    it('calls onChange when date is selected', async () => {
      const user = userEvent.setup({ delay: null });
      const mockOnChange = jest.fn();
      const { getByRole, getAllByText } = render(
        <DateInput
          labelText="Date"
          datePickerEnabled
          onChange={mockOnChange}
        />,
      );
      await user.click(getByRole('button'));
      const dateButton = getAllByText('1')[0].closest(
        'button',
      ) as HTMLButtonElement;
      await user.click(dateButton);
      expect(mockOnChange).toBeCalledWith({
        value: '1.1.2020',
        date: new Date(2020, 0, 1),
      });
    });
  });

  describe('onClick', () => {
    it('calls onClick when input is clicked', async () => {
      const user = userEvent.setup({ delay: null });
      const mockOnClick = jest.fn();
      const { getByRole } = render(
        <DateInput labelText="Date" onClick={mockOnClick} />,
      );
      await user.click(getByRole('textbox'));
      expect(mockOnClick).toBeCalledTimes(1);
      cleanup();
    });
  });

  describe('onBlur', () => {
    it('calls onBlur when input is blurred', async () => {
      const user = userEvent.setup({ delay: null });
      const mockOnBlur = jest.fn();
      const { getByRole } = render(
        <DateInput labelText="Date" onBlur={mockOnBlur} />,
      );
      await user.click(getByRole('textbox'));
      await user.tab();
      expect(mockOnBlur).toBeCalledTimes(1);
      cleanup();
    });
  });

  describe('onDatePickerButtonBlur', () => {
    it('calls onBlur when date picker button is blurred', async () => {
      const user = userEvent.setup({ delay: null });
      const mockOnBlur = jest.fn();
      const { getByRole } = render(
        <DateInput
          labelText="Date"
          datePickerEnabled
          onDatePickerButtonBlur={mockOnBlur}
        />,
      );
      getByRole('button').focus();
      await user.tab();
      expect(mockOnBlur).toBeCalledTimes(1);
      cleanup();
    });
  });
});

describe('props', () => {
  describe('labelText', () => {
    it('has text in label', () => {
      const { getByText } = render(<DateInput labelText="Start date" />);
      const label = getByText('Start date');
      expect(label.tagName).toBe('LABEL');
      cleanup();
    });
  });

  describe('labelMode', () => {
    it('has label visually hidden', () => {
      const { getByText } = render(
        <DateInput labelText="Start date" labelMode="hidden" />,
      );
      const label = getByText('Start date');
      expect(label).toHaveClass('fi-visually-hidden');
      cleanup();
    });
  });

  describe('hintText', () => {
    it('has hint text', () => {
      const { getByText } = render(
        <DateInput labelText="Date" hintText="Use format D.M.YYYY" />,
      );
      const span = getByText('Use format D.M.YYYY');
      expect(span).toBeDefined();
      cleanup();
    });
  });

  describe('optionalText', () => {
    it('has optional text', () => {
      const { getByText } = render(
        <DateInput labelText="Date" optionalText="optional" />,
      );
      const span = getByText('(optional)');
      expect(span).toBeDefined();
      cleanup();
    });
  });

  describe('className', () => {
    it('has user given className', () => {
      const { baseElement } = render(
        <DateInput labelText="Date" className="custom-class" />,
      );
      const div = baseElement.querySelector('.fi-date-input');
      expect(div).toHaveClass('custom-class');
      cleanup();
    });
  });

  describe('datePickerProps', () => {
    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
    });

    afterEach(() => {
      cleanup();
      jest.useRealTimers();
    });

    it('has user given className', async () => {
      const user = userEvent.setup({ delay: null });
      const { baseElement, getByRole } = render(
        <DateInput
          labelText="Date"
          datePickerEnabled
          datePickerProps={{
            className: 'custom-datePicker-class',
            'aria-disabled': true,
          }}
        />,
      );
      await user.click(getByRole('button'));
      const datePicker = baseElement.querySelector('.fi-date-picker');
      expect(datePicker).toHaveClass('custom-datePicker-class');
      expect(datePicker).toHaveAttribute('aria-disabled');
      cleanup();
    });

    describe('maxDate', () => {
      it('has next date as table cell (instead of button)', async () => {
        const user = userEvent.setup({ delay: null });
        const { getByRole, getByText } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            maxDate={new Date(2020, 0, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const dateCell = getByText('16');
        expect(dateCell.tagName).toBe('TD');
        cleanup();
      });

      it('has next years removed from dropdown', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            maxDate={new Date(2020, 0, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const dropdown = baseElement.querySelector(
          '.fi-date-selectors_year-select',
        );
        const dropdownButton = dropdown?.querySelector('.fi-dropdown_button');
        if (dropdownButton) {
          await user.click(dropdownButton);
          const lis = dropdown?.querySelectorAll('li');
          expect(lis?.length).toBe(11);
          expect(lis?.[10]).toHaveTextContent('2020');
        }
      });

      it('has next months removed from dropdown', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            maxDate={new Date(2020, 0, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const dropdown = baseElement.querySelector(
          '.fi-date-selectors_month-select',
        );
        const dropdownButton = dropdown?.querySelector('.fi-dropdown_button');
        if (dropdownButton) {
          await act(async () => {
            await user.click(dropdownButton);
          });
          const lis = dropdown?.querySelectorAll('li');
          await waitFor(() => {
            expect(lis?.[0]).toHaveTextContent('Tammikuu');
            expect(lis?.length).toBe(1);
          });
        }
      });

      it('has next month button disabled', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            maxDate={new Date(2020, 0, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const button = baseElement.querySelectorAll(
          '.fi-date-selectors_month-button',
        )[1];
        expect(button).toBeDisabled();
      });
    });

    describe('minDate', () => {
      beforeEach(() => {
        jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
      });

      afterEach(() => {
        cleanup();
        jest.useRealTimers();
      });

      it('has previous date as table cell (instead of button)', async () => {
        const user = userEvent.setup({ delay: null });
        const { getByRole, getByText } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            minDate={new Date(2020, 6, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const dateCell = getByText('14');
        expect(dateCell.tagName).toBe('TD');
      });

      it('has previous years removed from dropdown', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            minDate={new Date(2020, 6, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const dropdown = baseElement.querySelector(
          '.fi-date-selectors_year-select',
        );
        const dropdownButton = dropdown?.querySelector('.fi-dropdown_button');
        if (dropdownButton) {
          await user.click(dropdownButton);
          const lis = dropdown?.querySelectorAll('li');
          expect(lis?.[0]).toHaveTextContent('2020');
          expect(lis?.length).toBe(11);
        }
      });

      it('has previous months removed from dropdown', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            minDate={new Date(2020, 6, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const dropdown = baseElement.querySelector(
          '.fi-date-selectors_month-select',
        );
        const dropdownButton = dropdown?.querySelector('.fi-dropdown_button');
        if (dropdownButton) {
          await user.click(dropdownButton);
          const lis = dropdown?.querySelectorAll('li');
          expect(lis?.[0]).toHaveTextContent('Heinäkuu');
          expect(lis?.length).toBe(6);
        }
      });

      it('has previous month button disabled', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            minDate={new Date(2020, 6, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const button = baseElement.querySelectorAll(
          '.fi-date-selectors_month-button',
        )[0];
        await waitFor(() => {
          expect(button).toBeDisabled();
        });
      });
    });

    describe('initialDate', () => {
      beforeEach(() => {
        jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
      });

      afterEach(() => {
        cleanup();
        jest.useRealTimers();
      });

      it('has correct date', async () => {
        const user = userEvent.setup({ delay: null });
        const { getByRole, getByText } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            initialDate={new Date(2015, 5, 15)}
          />,
        );
        await user.click(getByRole('button'));
        const dateButton = getByText('15').closest('button');
        expect(dateButton).toHaveAttribute(
          'aria-label',
          '15 maanantai Kesäkuu 2015',
        );
      });

      it('has focus', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole, getByText } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            initialDate={new Date(2015, 5, 15)}
          />,
        );
        await user.click(getByRole('button'));
        await waitFor(() => {
          expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();
        });
        const dateButton = getByText('15').closest('button');
        expect(dateButton).toHaveFocus();
      });
    });

    describe('dateAdapter', () => {
      beforeEach(() => {
        jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
      });

      afterEach(() => {
        cleanup();
        jest.useRealTimers();
      });

      const dateAdapter = {
        format: (date: Date) =>
          `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
        parse: (value: string) => {
          const values = value.split('-');
          return new Date(
            Number(values[0]),
            Number(values[1]) - 1,
            Number(values[2]),
          );
        },
      };

      it('parses date from input field', async () => {
        const user = userEvent.setup({ delay: null });
        const { baseElement, getByRole } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            dateAdapter={dateAdapter}
          />,
        );
        await user.clear(getByRole('textbox'));
        await user.type(getByRole('textbox'), '2020-8-15');
        await user.click(getByRole('button'));
        await waitFor(() => {
          expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();
        });
        const dateButton = baseElement.querySelector(
          '.fi-month-day_button--selected',
        );
        expect(dateButton).toHaveAttribute(
          'aria-label',
          '15 lauantai Elokuu 2020 Valittu päivä',
        );
      });

      it('formats selected date to input field', async () => {
        const user = userEvent.setup({ delay: null });
        const { getByRole, getByText } = render(
          <DateInput
            labelText="Date"
            datePickerEnabled
            dateAdapter={dateAdapter}
          />,
        );
        await user.click(getByRole('button'));
        const dateButton = getByText('16').closest(
          'button',
        ) as HTMLButtonElement;
        await user.click(dateButton);
        expect(getByRole('textbox')).toHaveValue('2020-1-16');
      });

      describe('datePickerEnabled', () => {
        it('has no datePicker wrapper div when false', () => {
          const { baseElement } = render(<DateInput labelText="Date" />);
          const div = baseElement.querySelector(
            '.fi-date-input_picker-element-container',
          );
          expect(div).toBeNull();
          cleanup();
        });

        it('has datePicker wrapper div when true', () => {
          const { baseElement } = render(
            <DateInput labelText="Date" datePickerEnabled />,
          );
          const div = baseElement.querySelector(
            '.fi-date-input_picker-element-container',
          );
          expect(div).not.toBeNull();
          cleanup();
        });
      });

      describe('language', () => {
        it('has Finnish language option', () => {
          const { getByRole } = render(
            <DateInput labelText="Date" datePickerEnabled language="fi" />,
          );
          expect(getByRole('button')).toHaveTextContent('Valitse päivämäärä');
          cleanup();
        });

        it('has English language option', () => {
          const { getByRole } = render(
            <DateInput labelText="Date" datePickerEnabled language="en" />,
          );
          expect(getByRole('button')).toHaveTextContent('Choose date');
          cleanup();
        });

        it('has Swedish language option', () => {
          const { getByRole } = render(
            <DateInput labelText="Date" datePickerEnabled language="sv" />,
          );
          expect(getByRole('button')).toHaveTextContent('Välj datum');
          cleanup();
        });
      });

      describe('datePickerTexts', () => {
        it('overwrites text in open button', () => {
          const { getByRole } = render(
            <DateInput
              labelText="Date"
              datePickerEnabled
              datePickerTexts={{ openButtonLabel: 'Avaa kalenteri ' }}
            />,
          );
          expect(getByRole('button')).toHaveTextContent('Avaa kalenteri');
          cleanup();
        });

        it('overwrites texts in previous month button', async () => {
          const user = userEvent.setup({ delay: null });
          jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
          const { baseElement, getByRole } = render(
            <DateInput
              labelText="Date"
              datePickerEnabled
              datePickerTexts={{ prevMonthButtonLabel: 'vorheriger Monat' }}
            />,
          );
          await user.click(getByRole('button'));
          const button = baseElement.querySelectorAll(
            '.fi-date-selectors_month-button',
          )[0];
          expect(button).toHaveAttribute(
            'aria-label',
            'vorheriger Monat Joulukuu',
          );
          cleanup();
          jest.useRealTimers();
        });
      });

      describe('debounce', () => {
        it('delays the running of onChange by the given time', async () => {
          jest.useFakeTimers();
          const user = userEvent.setup({ delay: null });
          const mockOnChange = jest.fn();
          const { getByRole } = render(
            <DateInput
              labelText="Date"
              debounce={1000}
              onChange={mockOnChange}
            />,
          );
          await user.clear(getByRole('textbox'));
          await user.type(getByRole('textbox'), '1.1.');
          await user.clear(getByRole('textbox'));
          await user.type(getByRole('textbox'), '1.1.2022');
          expect(getByRole('textbox')).toHaveValue('1.1.2022');
          expect(mockOnChange).not.toBeCalled();
          jest.advanceTimersByTime(1000);
          expect(mockOnChange).toBeCalledTimes(1);
          cleanup();
          jest.useRealTimers();
        });

        it('resolves right away when no debounce is given', async () => {
          const user = userEvent.setup({ delay: null });
          const mockOnChange = jest.fn();
          const { getByRole } = render(
            <DateInput labelText="Date" onChange={mockOnChange} />,
          );
          await user.clear(getByRole('textbox'));
          await user.type(getByRole('textbox'), '1.1.');
          await user.clear(getByRole('textbox'));
          await user.type(getByRole('textbox'), '1.1.2022');
          expect(mockOnChange).toBeCalledTimes(13);
          cleanup();
        });
      });

      describe('disabled', () => {
        it('has input field disabled', () => {
          const { getByRole } = render(<DateInput labelText="Date" disabled />);
          expect(getByRole('textbox')).toHaveAttribute('disabled');
          cleanup();
        });

        it('has date picker button disabled', () => {
          const { getByRole } = render(
            <DateInput labelText="Date" datePickerEnabled disabled />,
          );
          expect(getByRole('button')).toHaveAttribute('disabled');
          cleanup();
        });
      });

      describe('statusText', () => {
        it('has status text defined by prop', () => {
          const { getByText } = render(
            <DateInput labelText="Date" statusText="Test status" />,
          );
          expect(getByText('Test status')).toBeDefined();
          cleanup();
        });
      });

      describe('statusTextAriaLiveMode', () => {
        it('has assertive aria-live by default', () => {
          const { getByText } = render(
            <DateInput labelText="Date" statusText="Test status" />,
          );
          expect(getByText('Test status')).toHaveAttribute(
            'aria-live',
            'assertive',
          );
          cleanup();
        });

        it('has aria-live defined by prop', () => {
          const { getByText } = render(
            <DateInput
              labelText="Date"
              statusText="Test status"
              statusTextAriaLiveMode="off"
            />,
          );
          expect(getByText('Test status')).toHaveAttribute('aria-live', 'off');
          cleanup();
        });
      });

      describe('smallScreen', () => {
        describe('not enabled', () => {
          it('has position absolute', async () => {
            const user = userEvent.setup({ delay: null });
            const { baseElement, getByRole } = render(
              <DateInput labelText="Date" datePickerEnabled />,
            );
            await user.click(getByRole('button'));
            const dialog = baseElement.querySelector('[role="dialog"]');
            expect(dialog).toHaveClass('fi-date-picker');
            expect(dialog).toHaveStyle('position: absolute');
            cleanup();
          });
        });

        describe('enabled', () => {
          it('does not have position absolute', async () => {
            const user = userEvent.setup({ delay: null });
            const { baseElement, getByRole } = render(
              <DateInput labelText="Date" smallScreen datePickerEnabled />,
            );
            await user.click(getByRole('button'));
            const dialog = baseElement.querySelector('.fi-date-picker');
            expect(dialog).toHaveClass('fi-date-picker--small-screen');
            expect(dialog).not.toHaveAttribute('style');
            cleanup();
          });

          it('has current date focused in smallScreen variant', async () => {
            const user = userEvent.setup({ delay: null });
            jest.useFakeTimers().setSystemTime(new Date('2020-01-15'));
            const { baseElement, getByRole, getByText } = render(
              <DateInput labelText="Date" smallScreen datePickerEnabled />,
            );
            await user.click(getByRole('button'));
            await waitFor(() => {
              expect(
                baseElement.querySelector('[role="dialog"]'),
              ).toBeVisible();
            });
            const dateButton = getByText('15').closest(
              'button',
            ) as HTMLButtonElement;
            expect(dateButton).toHaveAttribute(
              'aria-label',
              '15 keskiviikko Tammikuu 2020',
            );
            expect(dateButton).toHaveFocus();
            cleanup();
            jest.useRealTimers();
          });
        });
      });

      describe('value', () => {
        it('has user given value in input', () => {
          const { getByRole } = render(
            <DateInput labelText="Date" value="1.5.2020" />,
          );
          expect(getByRole('textbox')).toHaveValue('1.5.2020');
          cleanup();
        });

        it('has user given value selected in calendar', async () => {
          const user = userEvent.setup({ delay: null });
          const { getByRole, baseElement } = render(
            <DateInput labelText="Date" datePickerEnabled value="1.5.2020" />,
          );
          await user.click(getByRole('button'));
          await waitFor(() => {
            expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();
          });
          const dateButton = baseElement.querySelector(
            '.fi-month-day_button--selected',
          );
          expect(dateButton).toHaveAttribute(
            'aria-label',
            '1 perjantai Toukokuu 2020 Valittu päivä',
          );
          cleanup();
        });

        it('has user given value focused in calendar', async () => {
          const user = userEvent.setup({ delay: null });
          const { getByRole, baseElement } = render(
            <DateInput labelText="Date" datePickerEnabled value="1.5.2020" />,
          );
          await user.click(getByRole('button'));
          await waitFor(() => {
            expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();
          });
          const dateButton = baseElement.querySelector(
            '.fi-month-day_button--selected',
          );
          expect(dateButton).toHaveAttribute(
            'aria-label',
            '1 perjantai Toukokuu 2020 Valittu päivä',
          );
          expect(dateButton).toHaveFocus();
          cleanup();
        });
      });

      describe('visualPlaceholder', () => {
        it('does not have placeholder by default', () => {
          const { getByRole } = render(<DateInput labelText="Date" />);
          expect(getByRole('textbox')).not.toHaveAttribute('placeholder');
          cleanup();
        });

        it('has given text', () => {
          const { getByRole } = render(
            <DateInput labelText="Date" visualPlaceholder="1.1.2022" />,
          );
          expect(getByRole('textbox')).toHaveAttribute(
            'placeholder',
            '1.1.2022',
          );
          cleanup();
        });
      });

      describe('passProps', () => {
        describe('defaultValue', () => {
          beforeAll(() => {
            jest.useFakeTimers().setSystemTime(new Date('2020-01-01'));
          });
          afterAll(() => {
            jest.useRealTimers();
          });

          it('has user given defaultValue in input', () => {
            const { getByRole } = render(
              <DateInput labelText="Date" defaultValue="31.1.2020" />,
            );
            expect(getByRole('textbox')).toHaveValue('31.1.2020');
            cleanup();
          });

          it('has user given defaultValue selected in calendar', async () => {
            const user = userEvent.setup({ delay: null });
            const { getByRole, baseElement } = render(
              <DateInput
                labelText="Date"
                datePickerEnabled
                defaultValue="31.1.2020"
              />,
            );
            await user.click(getByRole('button'));
            await waitFor(() => {
              expect(
                baseElement.querySelector('[role="dialog"]'),
              ).toBeVisible();
            });
            const dateButton = baseElement.querySelector(
              '.fi-month-day_button--selected',
            );
            expect(dateButton).toHaveAttribute(
              'aria-label',
              '31 perjantai Tammikuu 2020 Valittu päivä',
            );
            cleanup();
          });

          it('has user given defaultValue focused in calendar', async () => {
            const user = userEvent.setup({ delay: null });
            const { getByRole, baseElement } = render(
              <DateInput
                labelText="Date"
                datePickerEnabled
                defaultValue="31.1.2020"
              />,
            );
            await user.click(getByRole('button'));
            await waitFor(() => {
              expect(
                baseElement.querySelector('[role="dialog"]'),
              ).toBeVisible();
            });
            const dateButton = baseElement.querySelector(
              '.fi-month-day_button--selected',
            );
            expect(dateButton).toHaveAttribute(
              'aria-label',
              '31 perjantai Tammikuu 2020 Valittu päivä',
            );
            expect(dateButton).toHaveFocus();
            cleanup();
          });
        });

        describe('aria-describedby', () => {
          it('has user given aria-describedby on input', () => {
            const { getByRole } = render(
              <DateInput labelText="Date" aria-describedby="something" />,
            );
            expect(getByRole('textbox')).toHaveAttribute(
              'aria-describedby',
              'something',
            );
            cleanup();
          });
        });
      });

      describe('margin', () => {
        it('has margin style from margin prop', () => {
          const { baseElement } = render(
            <DateInput labelText="Date" margin="xs" />,
          );
          const div = baseElement.querySelector('.fi-date-input');
          expect(div).toHaveStyle('margin: 10px');
          cleanup();
        });

        it('has margin style overwritten by style prop', () => {
          const { baseElement } = render(
            <DateInput style={{ margin: 2 }} labelText="Date" margin="xs" />,
          );
          const div = baseElement.querySelector('.fi-date-input');
          expect(div).toHaveAttribute('style', 'margin: 2px;');
          cleanup();
        });
      });
    });
  });

  describe('dates outside default range', () => {
    it('should handle minDate beyond default +10 year range', async () => {
      const user = userEvent.setup({ delay: null });
      const futureMinDate = new Date(2100, 0, 1); // January 1, 2100 - over 10 years from now
      const { baseElement, getByRole } = render(
        <DateInput
          labelText="Future date"
          hintText="Use format D.M.YYYY"
          language="en"
          datePickerEnabled
          minDate={futureMinDate}
        />,
      );

      // Should not crash when opening calendar
      await user.click(getByRole('button'));

      // Calendar should be visible
      expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();

      // Year dropdown should contain the future year
      const yearDropdown = baseElement.querySelector(
        '.fi-date-selectors_year-select button',
      );
      expect(yearDropdown).toHaveTextContent('2100');
      cleanup();
    });

    it('should handle maxDate before default -10 year range', async () => {
      const user = userEvent.setup({ delay: null });
      const pastMaxDate = new Date(2013, 11, 31); // December 31, 2013 - over 10 years ago
      const { baseElement, getByRole } = render(
        <DateInput
          labelText="Past date"
          hintText="Use format D.M.YYYY"
          language="en"
          datePickerEnabled
          maxDate={pastMaxDate}
        />,
      );

      // Should not crash when opening calendar
      await user.click(getByRole('button'));

      // Calendar should be visible
      expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();

      // Year dropdown should contain the past year
      const yearDropdown = baseElement.querySelector(
        '.fi-date-selectors_year-select button',
      );
      expect(yearDropdown).toHaveTextContent('2013');
      cleanup();
    });

    it('should handle user date range that spans outside defaults', async () => {
      const user = userEvent.setup({ delay: null });
      const futureMinDate = new Date(2100, 0, 1); // January 1, 2100
      const futureMaxDate = new Date(2140, 11, 31); // December 31, 2140
      const { baseElement, getByRole } = render(
        <DateInput
          labelText="Far future date range"
          hintText="Use format D.M.YYYY"
          language="en"
          datePickerEnabled
          minDate={futureMinDate}
          maxDate={futureMaxDate}
        />,
      );

      // Should not crash when opening calendar
      await user.click(getByRole('button'));

      // Calendar should be visible
      expect(baseElement.querySelector('[role="dialog"]')).toBeVisible();

      // Should start with the minDate year
      const yearDropdown = baseElement.querySelector(
        '.fi-date-selectors_year-select button',
      );
      expect(yearDropdown).toHaveTextContent('2100');
      cleanup();
    });
  });
});
