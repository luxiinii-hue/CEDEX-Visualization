# Multi-Range Date Filter Design

## Problem

The current date range filter uses a single popover calendar (react-day-picker) that only supports one range and requires clicking — no keyboard date entry. Users want to:

1. Select **multiple independent date ranges** (OR logic — records matching ANY range are shown)
2. **Type dates directly** instead of clicking through calendars
3. Have a more interactive and intuitive date selection experience

## Design

### Data Model

`DataFilters.dateRange?: DateRange` becomes `DataFilters.dateRanges: DateRange[]`.

Empty array = no date filtering (show all records).

### Component: MultiDateRangeFilter

Replaces the current `DatePickerWithRange` in the filter panel.

**Layout (vertical stack):**

1. **From input**: Text field (`YYYY-MM-DD`) with calendar icon button that opens a popover calendar
2. **To input**: Same pattern
3. **"Add Range" button**: Commits the current from/to into the ranges array, clears inputs
4. **Chip list**: Each active range as a removable Badge, e.g. `"Jul 16 - Jul 17" ×`

**Text input behavior:**
- Accepts typed dates, parsed on blur or Enter key
- Parsing tries formats: `yyyy-MM-dd`, `dd/MM/yyyy`, `dd.MM.yyyy` (via date-fns `parse()`)
- Invalid input shows red border; valid input syncs the calendar
- Calendar selection fills the text input automatically

**Calendar popover:**
- Single month calendar for each date input (From/To)
- Defaults to the month of the currently typed date, or today if empty

### Filter Logic

Dashboard `filteredData` memo:
```
dateRanges.length === 0 || dateRanges.some(range =>
  isWithinInterval(itemDate, { start: range.from, end: range.to || range.from })
)
```

### Reset

- "Reset Filters" button clears `dateRanges` to `[]`
- Each chip's × removes only that range

## Files Changed

1. `src/lib/types.ts` — `dateRange?: DateRange` → `dateRanges: DateRange[]`
2. `src/components/cedex/multi-date-range-filter.tsx` — New component
3. `src/components/cedex/filter-controls.tsx` — Use new component, remove old import
4. `src/components/cedex/dashboard.tsx` — Update initial state and filter logic
5. `src/components/ui/date-range-picker.tsx` — Delete (no longer used)

## Dependencies

No new dependencies. Uses existing: date-fns, react-day-picker, shadcn/ui (Input, Button, Popover, Calendar, Badge).
