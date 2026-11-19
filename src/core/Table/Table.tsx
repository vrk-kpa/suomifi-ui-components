import React, { forwardRef, useEffect, useState } from 'react';
import { styled } from 'styled-components';
import classnames from 'classnames';
import {
  SuomifiThemeProp,
  SuomifiThemeConsumer,
  SpacingConsumer,
} from '../theme';
import {
  separateMarginProps,
  MarginProps,
  GlobalMarginProps,
  GlobalMargins,
} from '../theme/utils/spacing';
import { baseStyles, Overflow, ColumnWidthProps } from './Table.baseStyles';
import {
  filterDuplicateKeys,
  HTMLAttributesIncludingDataAttributes,
} from '../../utils/common/common';
import { AutoId } from '../utils/AutoId/AutoId';
import {
  HtmlButton,
  HtmlDivWithRef,
  HtmlTable,
  HtmlTableBody,
  HtmlTableCaption,
  HtmlTableCell,
  HtmlTableHeader,
  HtmlTableHeaderCell,
  HtmlTableProps,
  HtmlTableRow,
} from '../../reset';
import {
  IconSort,
  IconSortDown,
  IconSortDownAlph,
  IconSortUp,
  IconSortUpAlph,
} from 'suomifi-icons';
import { getConditionalAriaProp } from '../../utils/aria';
import { Checkbox } from '../Form/Checkbox/Checkbox';
import { VisuallyHidden } from '../VisuallyHidden/VisuallyHidden';
import { RadioButton } from '../Form/RadioButton/RadioButton';
import { Block } from '../Block/Block';

const baseClassName = 'fi-table';

const tableClassNames = {
  selectedTr: `${baseClassName}_tr--highlighted`,
  selectableTr: `${baseClassName}_tr--selectable`,
  table: `${baseClassName}_table`,
  thead: `${baseClassName}_thead`,
  tbody: `${baseClassName}_tbody`,
  th: `${baseClassName}_th`,
  tr: `${baseClassName}_tr`,
  td: `${baseClassName}_td`,
  selectionTd: `${baseClassName}_td--selection`,
  tdAlignRight: `${baseClassName}_td--align-right`,
  tdAlignCenter: `${baseClassName}_td--align-center`,
  overflowBreakWord: `${baseClassName}_cell--overflow-break-word`,
  overflowNowrap: `${baseClassName}_cell--overflow-nowrap`,
  overflowWrap: `${baseClassName}_cell--overflow-wrap`,
  caption: `${baseClassName}_caption`,
  condensed: `${baseClassName}--condensed`,
  sortIcon: `${baseClassName}_sort-icon`,
  sortButton: `${baseClassName}_sort-button`,
  sortButtonLabel: `${baseClassName}_sort-button_label`,
  skeleton: `${baseClassName}_skeleton`,
  skeletonRow: `${baseClassName}_skeleton-row`,
  skeletonCell: `${baseClassName}_skeleton-cell`,
  skeletonContent: `${baseClassName}_skeleton-content`,
  selectionCellSkeleton: `${baseClassName}_selection-cell-skeleton`,
};

const getOverflowClassName = (overflow: Overflow): string => {
  switch (overflow) {
    case 'break-word':
      return tableClassNames.overflowBreakWord;

    case 'wrap':
      return tableClassNames.overflowWrap;

    case 'nowrap':
    default:
      return tableClassNames.overflowNowrap;
  }
};

export interface TableColumn extends ColumnWidthProps {
  key: string;
  labelText: string;
  textAlign?: 'left' | 'center' | 'right';
  sortable?: boolean;
  sortIcon?: 'alphabetical' | 'generic';
  className?: string;
  overflow?: Overflow;
}

/**
 * TableRow type that enforces all column keys must be present as properties.
 * Each column key property accepts ReactNode as its value type.
 *
 * @example
 * // For type safety, define columns with 'as const' and explicitly type your data array
 * const columns = [
 *   { key: 'name', labelText: 'Name' },
 *   { key: 'age', labelText: 'Age' }
 * ] as const;
 *
 * // Explicitly type the data array to enforce all column keys are present
 * const data: TableRow<typeof columns>[] = [
 *   { id: '1', name: 'John', age: 30 },
 *   { id: '2', name: 'Jane', age: 25 },
 * ];
 * // TypeScript will show an error if you forget a column key (e.g., missing 'age')
 *
 * // Then use in the component
 * <Table columns={columns} data={data} caption="Users" />
 */
export type TableRow<TColumns extends readonly TableColumn[]> = {
  [K in TColumns[number]['key']]:
    | React.ReactNode
    | HTMLAttributesIncludingDataAttributes<HTMLLabelElement>;
} & {
  id: string;
  rowSelectionCheckboxLabel?: string;
  /** Props to pass to the row selection Checkbox or RadioButton label */
  rowSelectionLabelProps?: HTMLAttributesIncludingDataAttributes<HTMLLabelElement>;
  rowSelectionDisabled?: boolean;
};

export interface BaseTableProps<TColumns extends readonly TableColumn[]>
  extends MarginProps,
    HtmlTableProps {
  /**
   * HTML id attribute.
   * If no id is specified, one will be generated automatically
   */
  id?: string;
  /**
   * Table columns and their configurations.
   *
   * @example
   * // Use 'as const' for type safety
   * const columns = [
   *   { key: 'name', labelText: 'Name', sortable: true },
   *   { key: 'age', labelText: 'Age', sortable: true, textAlign: 'right' }
   * ] as const;
   */
  columns: TColumns;
  /**
   * Rows for the table. Each object must have an `id` property that is unique for the table
   * plus all the key properties defined in columns.
   *
   * @example
   * // Type the data array explicitly to get TypeScript validation
   * const data: TableRow<typeof columns>[] = [
   *   { id: '1', name: 'John Doe', age: 28 },
   *   { id: '2', name: 'Jane Smith', age: 34 }
   * ];
   */
  data: TableRow<TColumns>[];
  /** Condenses the padding of table cells */
  condensed?: boolean;
  /** Used with enableRowSelection/enableSingleRowSelection to enable selection of row(s) by clicking anywhere on the row. */
  wholeRowSelection?: boolean;
  /** Enables selection of rows via checkboxes
   * @default false
   */
  enableRowSelection?: boolean;
  /** Enables selection of a single row via a radiobutton */
  enableSingleRowSelection?: boolean;
  /** Callback fired when selected rows change */
  onSelectedRowsChange?: (selectedRowIds: string[]) => void;
  /** Controlled array */
  controlledSelectedRowIds?: string[];
  /** Function to give text to an aria-live region upon table sort */
  tableSortedAriaLiveText?: (
    columnLabel: string,
    direction: 'asc' | 'desc',
  ) => string;
  /** Optional custom callback which is fired when table is sorted */
  tableSortCallback?: (columnLabel: string, direction: 'asc' | 'desc') => void;
  /** Default sort configuration to be applied when table is first rendered */
  defaultSort?: {
    columnKey: string;
    direction: 'asc' | 'desc';
  };
  /**
   * Text to tell screen reader users the function of the sort buttons e.g. "sort" or "sort table by column"
   * provide this if one or more columns are sortable.
   */
  sortText?: string;
  /** Displays skeleton rows (default of 5) to indicate the table is waiting to receive data */
  loading?: boolean;
  /** Optional override of the default amount (5) of skeleton rows when `loading` is true */
  loadingRowAmount?: number;
  /** Ref object is placed to the main table element. Alternative to React `ref` attribute. */
  forwardedRef?: React.Ref<HTMLTableElement>;
  /**
   * Controls how column widths are calculated.
   *
   * - `auto`: Column widths are determined by their content.
   * - `fixed`: Column widths are determined primarily by configured widths and available table space.
   *
   * @default 'auto'
   */
  tableLayout?: 'auto' | 'fixed';
  /**
   * Default content overflow behavior for all table cells. Individual columns may override this setting.
   *
   * - `nowrap`: Prevent wrapping and keep content on a single line.
   * - `wrap`: Wrap content at normal word boundaries.
   * - `break-word`: Allow long unbroken strings to wrap when necessary.
   *   space.
   *
   * @default 'nowrap'
   */
  overflow?: 'nowrap' | 'wrap' | 'break-word';
}

type TableHeadingProps =
  | { caption: string; 'aria-labelledby'?: never }
  | {
      /** An accessible heading for the table. Required if no `aria-labelledby` is present */
      caption?: never;
      /** Required if no `caption` is present */
      'aria-labelledby': string;
    };

export type TableProps<TColumns extends readonly TableColumn[]> =
  BaseTableProps<TColumns> & TableHeadingProps;

type InternalTableProps<TColumns extends readonly TableColumn[]> =
  TableProps<TColumns> & GlobalMarginProps;

const BaseTable = <TColumns extends readonly TableColumn[]>(
  props: InternalTableProps<TColumns>,
) => {
  const {
    id,
    columns,
    data: propData,
    caption,
    condensed,
    enableRowSelection,
    enableSingleRowSelection,
    wholeRowSelection,
    onSelectedRowsChange,
    tableSortedAriaLiveText,
    tableSortCallback,
    defaultSort,
    loading,
    loadingRowAmount = 5,
    controlledSelectedRowIds,
    className,
    'aria-labelledby': ariaLabelledBy,
    tableLayout,
    overflow,
    globalMargins,
    sortText,
    ...rest
  } = props;
  const [_marginProps, passProps] = separateMarginProps(rest);

  const [data, setData] = useState(propData);
  const [sortColumn, setSortColumn] = useState('');
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>(
    controlledSelectedRowIds || [],
  );

  const [hasHorizontalScrollbar, setHasHorizontalScrollbar] = useState(false);
  const wrapperRef = React.createRef<HTMLDivElement>();

  const isWholeRowSelectionAllowed =
    wholeRowSelection && (enableRowSelection || enableSingleRowSelection);

  useEffect(() => {
    if (controlledSelectedRowIds !== undefined) {
      setSelectedRowIds(controlledSelectedRowIds);
    }
  }, [controlledSelectedRowIds]);

  useEffect(() => {
    setData(propData);
  }, [propData]);

  // Apply default sort on mount or when defaultSort changes
  useEffect(() => {
    if (defaultSort && defaultSort.columnKey) {
      // Verify that the column exists and is sortable
      const column = columns.find((col) => col.key === defaultSort.columnKey);
      if (column && column.sortable) {
        sortData(defaultSort.columnKey, defaultSort.direction);
      }
    }
  }, [defaultSort?.columnKey, defaultSort?.direction]);

  useEffect(() => {
    const targetDiv = wrapperRef.current;
    if (!targetDiv) return;

    const observer = new ResizeObserver(() => {
      const isScrollbarVisible = targetDiv.scrollWidth > targetDiv.clientWidth;
      setHasHorizontalScrollbar(isScrollbarVisible);
    });

    observer.observe(targetDiv);

    return () => observer.disconnect();
  }, []);

  const sortData = (key: string, forceDirection?: 'asc' | 'desc') => {
    // Determine the direction to sort
    const newDirection =
      forceDirection ||
      (!sortColumn.includes(key) || sortColumn === `${key}-desc`
        ? 'asc'
        : 'desc');

    const sortedData = [...data].sort((a, b) => {
      const aValue = a[key as keyof TableRow<TColumns>] as React.ReactNode;
      const bValue = b[key as keyof TableRow<TColumns>] as React.ReactNode;

      const getTextContent = (element: React.ReactNode): string => {
        if (typeof element === 'string' || typeof element === 'number') {
          return element.toString();
        }
        if (React.isValidElement(element)) {
          const { children } = element.props;
          if (Array.isArray(children)) {
            return children.map(getTextContent).join('');
          }
          return getTextContent(children);
        }
        return '';
      };

      const aValueText = getTextContent(aValue);
      const bValueText = getTextContent(bValue);

      const isNumeric =
        !Number.isNaN(Number(aValueText)) && !Number.isNaN(Number(bValueText));

      if (isNumeric) {
        return newDirection === 'asc'
          ? Number(aValueText) - Number(bValueText)
          : Number(bValueText) - Number(aValueText);
      }

      return newDirection === 'asc'
        ? aValueText.localeCompare(bValueText)
        : bValueText.localeCompare(aValueText);
    });

    if (!!tableSortCallback) {
      tableSortCallback(key, newDirection);
    } else {
      setData(sortedData);
    }
    setSortColumn(`${key}-${newDirection}`);
  };

  const handleRowSelection = (rowId: string, operation: 'add' | 'remove') => {
    let newSelectedRowIds = [];
    if (enableSingleRowSelection) {
      newSelectedRowIds = [rowId];
    } else {
      newSelectedRowIds =
        operation === 'add'
          ? [...selectedRowIds, rowId]
          : selectedRowIds.filter((rid) => rid !== rowId);
    }
    if (controlledSelectedRowIds === undefined) {
      setSelectedRowIds(newSelectedRowIds);
    }
    if (onSelectedRowsChange) {
      onSelectedRowsChange(newSelectedRowIds);
    }
  };

  const handleRowClick = (
    event: React.MouseEvent<HTMLTableRowElement>,
    row: TableRow<TColumns>,
  ) => {
    if (!isWholeRowSelectionAllowed || row.rowSelectionDisabled) {
      return;
    }
    // Check if the click originated from checkbox/radio button within the row selection cell
    // and let checkbox/radio button handle selection if it did
    if (
      event.target instanceof Element &&
      event.target.closest('input, label') &&
      event.target.closest('td[data-fi-table="selectable-cell"]')
    ) {
      return;
    }

    handleRowSelection(
      row.id,
      selectedRowIds.includes(row.id) ? 'remove' : 'add',
    );
  };

  const getSortColumnLabel = () =>
    columns.find((col) => sortColumn.includes(col.key))?.labelText || '';

  const getSortDirection = () => (sortColumn.endsWith('-asc') ? 'asc' : 'desc');

  const skeletonRows = [];
  if (loading) {
    for (let i = 0; i < loadingRowAmount; i += 1) {
      skeletonRows.push(i);
    }
  }

  const tableCaptionId = `${id}-caption`;
  const sortTextId = `${id}-sort-button-description`;
  const getTableCaptionId = () => (caption ? tableCaptionId : ariaLabelledBy);

  return (
    <HtmlDivWithRef
      className={classnames(baseClassName, className)}
      forwardedRef={wrapperRef}
      tabIndex={hasHorizontalScrollbar ? 0 : undefined}
      role={hasHorizontalScrollbar ? 'region' : undefined}
      aria-labelledby={hasHorizontalScrollbar ? getTableCaptionId() : undefined}
    >
      <VisuallyHidden aria-live="polite">
        {sortColumn !== '' &&
          tableSortedAriaLiveText &&
          tableSortedAriaLiveText(getSortColumnLabel(), getSortDirection())}
      </VisuallyHidden>
      {sortText && <VisuallyHidden id={sortTextId}>{sortText}</VisuallyHidden>}
      <HtmlTable
        className={classnames(tableClassNames.table, {
          [tableClassNames.condensed]: condensed,
        })}
        id={id}
        {...getConditionalAriaProp('aria-labelledby', [ariaLabelledBy])}
        aria-busy={loading}
        {...passProps}
      >
        {caption && (
          <HtmlTableCaption
            className={tableClassNames.caption}
            id={tableCaptionId}
          >
            {caption}
          </HtmlTableCaption>
        )}
        <HtmlTableHeader className={tableClassNames.thead}>
          <HtmlTableRow>
            {/* Empty header cell for row selection */}
            {(enableRowSelection || enableSingleRowSelection) && (
              <HtmlTableCell
                className={classnames(
                  tableClassNames.th,
                  tableClassNames.selectionTd,
                )}
              />
            )}
            {columns.map((col) => (
              <HtmlTableHeaderCell
                scope="col"
                key={col.key}
                className={classnames(
                  tableClassNames.th,
                  col.className,
                  col.overflow && getOverflowClassName(col.overflow),
                  {
                    [tableClassNames.tdAlignRight]: col.textAlign === 'right',
                    [tableClassNames.tdAlignCenter]: col.textAlign === 'center',
                  },
                )}
                aria-sort={
                  sortColumn === `${col.key}-asc`
                    ? 'ascending'
                    : sortColumn === `${col.key}-desc`
                    ? 'descending'
                    : undefined
                }
                width={col.width}
                minWidth={col.minWidth}
                maxWidth={col.maxWidth}
              >
                {col.sortable ? (
                  <HtmlButton
                    onClick={() => sortData(col.key)}
                    className={tableClassNames.sortButton}
                    aria-describedby={sortText ? sortTextId : undefined}
                  >
                    <span className={tableClassNames.sortButtonLabel}>
                      {col.labelText}
                    </span>
                    {!sortColumn.includes(col.key) && (
                      <IconSort className={tableClassNames.sortIcon} />
                    )}
                    {sortColumn === `${col.key}-asc` &&
                      col.sortIcon !== 'generic' && (
                        <IconSortDownAlph
                          className={tableClassNames.sortIcon}
                        />
                      )}
                    {sortColumn === `${col.key}-desc` &&
                      col.sortIcon !== 'generic' && (
                        <IconSortUpAlph className={tableClassNames.sortIcon} />
                      )}
                    {sortColumn === `${col.key}-asc` &&
                      col.sortIcon === 'generic' && (
                        <IconSortDown className={tableClassNames.sortIcon} />
                      )}
                    {sortColumn === `${col.key}-desc` &&
                      col.sortIcon === 'generic' && (
                        <IconSortUp className={tableClassNames.sortIcon} />
                      )}
                  </HtmlButton>
                ) : (
                  col.labelText
                )}
              </HtmlTableHeaderCell>
            ))}
          </HtmlTableRow>
        </HtmlTableHeader>
        <HtmlTableBody className={tableClassNames.tbody}>
          {loading
            ? skeletonRows.map((val) => (
                <HtmlTableRow
                  key={`loading-row-${val}}`}
                  className={tableClassNames.skeletonRow}
                  aria-hidden="true"
                >
                  {/* Empty header cell for row selection */}
                  {(enableRowSelection || enableSingleRowSelection) && (
                    <HtmlTableCell
                      className={classnames(
                        tableClassNames.skeletonCell,
                        tableClassNames.selectionCellSkeleton,
                      )}
                    >
                      <Block
                        className={classnames(
                          tableClassNames.skeleton,
                          tableClassNames.skeletonContent,
                        )}
                      />
                    </HtmlTableCell>
                  )}
                  {columns.map((col) => (
                    <HtmlTableCell
                      key={`loading-cell-${col.key}`}
                      className={tableClassNames.skeletonCell}
                      width={col.width}
                      minWidth={col.minWidth}
                      maxWidth={col.maxWidth}
                    >
                      <Block
                        className={classnames(
                          tableClassNames.skeleton,
                          tableClassNames.skeletonContent,
                        )}
                      />
                    </HtmlTableCell>
                  ))}
                </HtmlTableRow>
              ))
            : data.map((row) => (
                <HtmlTableRow
                  key={row.id}
                  className={classnames(tableClassNames.tr, {
                    [tableClassNames.selectedTr]: selectedRowIds.includes(
                      row.id,
                    ),
                    [tableClassNames.selectableTr]:
                      isWholeRowSelectionAllowed && !row.rowSelectionDisabled,
                  })}
                  onClick={(event) => handleRowClick(event, row)}
                >
                  {(enableRowSelection || enableSingleRowSelection) &&
                    row.rowSelectionDisabled === true && (
                      <HtmlTableCell
                        className={classnames(
                          tableClassNames.td,
                          tableClassNames.selectionTd,
                        )}
                      />
                    )}
                  {enableRowSelection && row.rowSelectionDisabled !== true && (
                    <HtmlTableCell
                      className={classnames(
                        tableClassNames.td,
                        tableClassNames.selectionTd,
                      )}
                      data-fi-table="selectable-cell"
                    >
                      <Checkbox
                        checked={selectedRowIds.includes(row.id)}
                        onClick={(checkedVal) =>
                          handleRowSelection(
                            row.id,
                            checkedVal.checkboxState ? 'add' : 'remove',
                          )
                        }
                        labelProps={row.rowSelectionLabelProps}
                      >
                        <VisuallyHidden>
                          {row.rowSelectionCheckboxLabel}
                        </VisuallyHidden>
                      </Checkbox>
                    </HtmlTableCell>
                  )}
                  {enableSingleRowSelection &&
                    row.rowSelectionDisabled !== true && (
                      <HtmlTableCell
                        className={classnames(
                          tableClassNames.td,
                          tableClassNames.selectionTd,
                        )}
                      >
                        <RadioButton
                          value={`radiobutton-${row.id}`}
                          checked={selectedRowIds.includes(row.id)}
                          onChange={(newValue) =>
                            handleRowSelection(
                              row.id,
                              newValue ? 'add' : 'remove',
                            )
                          }
                          labelProps={row.rowSelectionLabelProps}
                        >
                          <VisuallyHidden>
                            {row.rowSelectionCheckboxLabel}
                          </VisuallyHidden>
                        </RadioButton>
                      </HtmlTableCell>
                    )}
                  {columns.map((col) => (
                    <HtmlTableCell
                      key={`${row.id}-${col.key}`}
                      className={classnames(
                        tableClassNames.td,
                        col.className,
                        col.overflow && getOverflowClassName(col.overflow),
                        {
                          [tableClassNames.tdAlignRight]:
                            col.textAlign === 'right',
                          [tableClassNames.tdAlignCenter]:
                            col.textAlign === 'center',
                        },
                      )}
                    >
                      {
                        row[
                          col.key as keyof TableRow<TColumns>
                        ] as React.ReactNode
                      }
                    </HtmlTableCell>
                  ))}
                </HtmlTableRow>
              ))}
        </HtmlTableBody>
      </HtmlTable>
    </HtmlDivWithRef>
  );
};

const StyledTable = styled(
  <TColumns extends readonly TableColumn[]>({
    theme,
    ...passProps
  }: TableProps<TColumns> &
    SuomifiThemeProp & { globalMargins: GlobalMargins }) => (
    <BaseTable {...passProps} />
  ),
)`
  ${({
    theme,
    tableLayout = 'auto',
    overflow = 'nowrap',
    globalMargins,
    ...rest
  }) => {
    const [marginProps, _passProps] = separateMarginProps(rest);
    const cleanedGlobalMargins = filterDuplicateKeys(
      globalMargins.table,
      marginProps,
    );
    return baseStyles(
      theme,
      tableLayout,
      overflow,
      cleanedGlobalMargins,
      marginProps,
    );
  }}
`;

const Table = forwardRef<HTMLTableElement, TableProps<readonly TableColumn[]>>(
  (
    props: TableProps<readonly TableColumn[]>,
    ref: React.Ref<HTMLTableElement>,
  ) => {
    const { id: propId, ...passProps } = props;
    return (
      <SpacingConsumer>
        {({ margins }) => (
          <SuomifiThemeConsumer>
            {({ suomifiTheme }) => (
              <AutoId id={propId}>
                {(id) => (
                  <StyledTable
                    theme={suomifiTheme}
                    id={id}
                    forwardedRef={ref}
                    globalMargins={margins}
                    {...passProps}
                  />
                )}
              </AutoId>
            )}
          </SuomifiThemeConsumer>
        )}
      </SpacingConsumer>
    );
  },
);

Table.displayName = 'Table';
export { Table };
