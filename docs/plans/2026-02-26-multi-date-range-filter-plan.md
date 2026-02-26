# Multi-Range Date Filter Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the single-range calendar-only date filter with a multi-range filter supporting typed date input and chip-based range management.

**Architecture:** Change `DataFilters.dateRange?: DateRange` to `DataFilters.dateRanges: DateRange[]`. Build a new `MultiDateRangeFilter` component with text inputs (parsed via date-fns), calendar popovers, an "Add Range" button, and removable Badge chips. Dashboard filter logic uses OR across all ranges.

**Tech Stack:** React 19, TypeScript, date-fns, react-day-picker, shadcn/ui (Input, Button, Popover, Calendar, Badge)

---

### Task 1: Update the data model

**Files:**
- Modify: `src/lib/types.ts:1-24`

**Step 1: Change the type definition**

Replace the `dateRange` field in `DataFilters`:

```typescript
// Before (line 23):
dateRange?: DateRange;

// After:
dateRanges: DateRange[];
```

The import of `DateRange` from `react-day-picker` on line 1 stays as-is.

**Step 2: Verify typecheck catches all usages**

Run: `npx tsc --noEmit 2>&1 | head -30`

Expected: Type errors in `dashboard.tsx` and `filter-controls.tsx` (these are expected — we fix them in later tasks).

**Step 3: Commit**

```bash
git add src/lib/types.ts
git commit -m "refactor: change dateRange to dateRanges array in DataFilters type"
```

---

### Task 2: Update dashboard state and filter logic

**Files:**
- Modify: `src/components/cedex/dashboard.tsx:1-178`

**Step 1: Update initial state (line 19-27)**

Change `initialFilters`:

```typescript
const initialFilters: DataFilters = {
  clone: '',
  project: '',
  sampleId: '',
  analysisType: '',
  batchId: '',
  cedexNr: '',
  dateRanges: [],
};
```

**Step 2: Update filter logic (lines 79-108)**

Replace the date filtering block inside `filteredData` useMemo. The current code (lines 94-103) checks a single `dateRange`. Replace the entire `filteredData` useMemo body with:

```typescript
const filteredData = useMemo(() => {
  return allData.filter((item) => {
    const matchesProject = filters.project ? item.project === filters.project : true;
    const matchesClone = filters.clone ? item.clone === filters.clone : true;
    const matchesType = filters.analysisType ? item.analysisType === filters.analysisType : true;
    const matchesSampleId = item.sampleId.toLowerCase().includes(filters.sampleId.toLowerCase());
    const matchesBatchId = filters.batchId
      ? item.batchId.toLowerCase().includes(filters.batchId.toLowerCase())
      : true;
    const matchesCedexNr = filters.cedexNr
      ? item.cedexNr.toLowerCase().includes(filters.cedexNr.toLowerCase())
      : true;

    let matchesDate = true;
    if (filters.dateRanges.length > 0) {
      try {
        const itemDate = parse(item.date, 'yyyy-MM-dd', new Date());
        matchesDate = filters.dateRanges.some((range) => {
          if (!range.from) return false;
          const toDate = range.to || range.from;
          return isWithinInterval(itemDate, { start: range.from, end: toDate });
        });
      } catch {
        matchesDate = true;
      }
    }

    return matchesProject && matchesClone && matchesType && matchesSampleId && matchesBatchId && matchesCedexNr && matchesDate;
  });
}, [allData, filters]);
```

Note: The imports `parse` and `isWithinInterval` from `date-fns` on line 5 are already present — keep them.

**Step 3: Verify no runtime errors in the dashboard**

Run: `npx tsc --noEmit 2>&1 | grep dashboard`

Expected: No errors in dashboard.tsx (filter-controls.tsx may still have errors — that's fine).

**Step 4: Commit**

```bash
git add src/components/cedex/dashboard.tsx
git commit -m "feat: update dashboard to support multiple date ranges with OR logic"
```

---

### Task 3: Create the MultiDateRangeFilter component

**Files:**
- Create: `src/components/cedex/multi-date-range-filter.tsx`

**Step 1: Create the component file**

Create `src/components/cedex/multi-date-range-filter.tsx` with this content:

```tsx
'use client';

import { useState, useCallback } from 'react';
import { CalendarIcon, Plus, X } from 'lucide-react';
import { format, parse, isValid } from 'date-fns';
import type { DateRange } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const DATE_FORMATS = ['yyyy-MM-dd', 'dd/MM/yyyy', 'dd.MM.yyyy'];

function tryParseDate(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  for (const fmt of DATE_FORMATS) {
    const parsed = parse(trimmed, fmt, new Date());
    if (isValid(parsed)) return parsed;
  }
  return null;
}

function formatDateDisplay(date: Date): string {
  return format(date, 'MMM dd, yyyy');
}

interface MultiDateRangeFilterProps {
  ranges: DateRange[];
  onRangesChange: (ranges: DateRange[]) => void;
}

export function MultiDateRangeFilter({ ranges, onRangesChange }: MultiDateRangeFilterProps) {
  const [fromText, setFromText] = useState('');
  const [toText, setToText] = useState('');
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
  const [toDate, setToDate] = useState<Date | undefined>(undefined);
  const [fromError, setFromError] = useState(false);
  const [toError, setToError] = useState(false);
  const [fromCalendarOpen, setFromCalendarOpen] = useState(false);
  const [toCalendarOpen, setToCalendarOpen] = useState(false);

  const validateAndSetFrom = useCallback((text: string) => {
    setFromText(text);
    if (!text.trim()) {
      setFromDate(undefined);
      setFromError(false);
      return;
    }
    const parsed = tryParseDate(text);
    if (parsed) {
      setFromDate(parsed);
      setFromError(false);
    } else {
      setFromDate(undefined);
      setFromError(true);
    }
  }, []);

  const validateAndSetTo = useCallback((text: string) => {
    setToText(text);
    if (!text.trim()) {
      setToDate(undefined);
      setToError(false);
      return;
    }
    const parsed = tryParseDate(text);
    if (parsed) {
      setToDate(parsed);
      setToError(false);
    } else {
      setToDate(undefined);
      setToError(true);
    }
  }, []);

  const handleFromCalendarSelect = useCallback((day: Date | undefined) => {
    if (day) {
      setFromDate(day);
      setFromText(format(day, 'yyyy-MM-dd'));
      setFromError(false);
    }
    setFromCalendarOpen(false);
  }, []);

  const handleToCalendarSelect = useCallback((day: Date | undefined) => {
    if (day) {
      setToDate(day);
      setToText(format(day, 'yyyy-MM-dd'));
      setToError(false);
    }
    setToCalendarOpen(false);
  }, []);

  const canAddRange = fromDate && !fromError && !toError;

  const handleAddRange = useCallback(() => {
    if (!fromDate) return;
    const newRange: DateRange = { from: fromDate, to: toDate || fromDate };
    onRangesChange([...ranges, newRange]);
    setFromText('');
    setToText('');
    setFromDate(undefined);
    setToDate(undefined);
    setFromError(false);
    setToError(false);
  }, [fromDate, toDate, ranges, onRangesChange]);

  const handleRemoveRange = useCallback((index: number) => {
    onRangesChange(ranges.filter((_, i) => i !== index));
  }, [ranges, onRangesChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canAddRange) {
      e.preventDefault();
      handleAddRange();
    }
  }, [canAddRange, handleAddRange]);

  return (
    <div className="space-y-3">
      {/* From date input */}
      <div className="space-y-1">
        <span className="text-xs text-muted-foreground">From</span>
        <div className="flex gap-1">
          <Input
            placeholder="YYYY-MM-DD"
            value={fromText}
            onChange={(e) => validateAndSetFrom(e.target.value)}
            onKeyDown={handleKeyDown}
            className={cn('flex-1 text-sm', fromError && 'border-destructive')}
          />
          <Popover open={fromCalendarOpen} onOpenChange={setFromCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <CalendarIcon className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={fromDate}
                onSelect={handleFromCalendarSelect}
                defaultMonth={fromDate || undefined}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* To date input */}
      <div className="space-y-1">
        <span className="text-xs text-muted-foreground">To</span>
        <div className="flex gap-1">
          <Input
            placeholder="YYYY-MM-DD"
            value={toText}
            onChange={(e) => validateAndSetTo(e.target.value)}
            onKeyDown={handleKeyDown}
            className={cn('flex-1 text-sm', toError && 'border-destructive')}
          />
          <Popover open={toCalendarOpen} onOpenChange={setToCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <CalendarIcon className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={toDate}
                onSelect={handleToCalendarSelect}
                defaultMonth={toDate || fromDate || undefined}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Add Range button */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleAddRange}
        disabled={!canAddRange}
        className="w-full"
      >
        <Plus className="mr-1 h-3 w-3" />
        Add Range
      </Button>

      {/* Active ranges as chips */}
      {ranges.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {ranges.map((range, index) => (
            <Badge key={index} variant="secondary" className="gap-1 pr-1">
              <span className="text-xs">
                {range.from ? formatDateDisplay(range.from) : '?'}
                {' – '}
                {range.to ? formatDateDisplay(range.to) : range.from ? formatDateDisplay(range.from) : '?'}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveRange(index)}
                className="ml-0.5 rounded-full p-0.5 hover:bg-muted"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
```

**Step 2: Verify the file compiles**

Run: `npx tsc --noEmit 2>&1 | grep multi-date-range`

Expected: No errors for this file.

**Step 3: Commit**

```bash
git add src/components/cedex/multi-date-range-filter.tsx
git commit -m "feat: add MultiDateRangeFilter component with text input and calendar"
```

---

### Task 4: Wire up FilterControls to use the new component

**Files:**
- Modify: `src/components/cedex/filter-controls.tsx:1-162`

**Step 1: Update imports (lines 1-17)**

Replace the `DatePickerWithRange` import with the new component:

```typescript
// Remove this line:
import { DatePickerWithRange } from '@/components/ui/date-range-picker';

// Add this line:
import { MultiDateRangeFilter } from './multi-date-range-filter';
```

**Step 2: Replace the Date Range Picker section (lines 151-158)**

Replace:

```tsx
{/* Date Range Picker */}
<div className="space-y-2">
  <Label>Date Range</Label>
  <DatePickerWithRange
    date={filters.dateRange}
    onDateChange={(range) => onFilterChange({ dateRange: range })}
  />
</div>
```

With:

```tsx
{/* Date Range Filter */}
<div className="space-y-2">
  <Label>Date Ranges</Label>
  <MultiDateRangeFilter
    ranges={filters.dateRanges}
    onRangesChange={(dateRanges) => onFilterChange({ dateRanges })}
  />
</div>
```

**Step 3: Verify full typecheck passes**

Run: `npx tsc --noEmit`

Expected: No errors.

**Step 4: Commit**

```bash
git add src/components/cedex/filter-controls.tsx
git commit -m "feat: replace single date range picker with multi-range filter in FilterControls"
```

---

### Task 5: Delete the old date-range-picker component

**Files:**
- Delete: `src/components/ui/date-range-picker.tsx`

**Step 1: Verify no other files import it**

Run: `grep -r "date-range-picker" src/ --include="*.tsx" --include="*.ts"`

Expected: No results (since filter-controls.tsx was updated in Task 4).

**Step 2: Delete the file**

```bash
rm src/components/ui/date-range-picker.tsx
```

**Step 3: Final typecheck**

Run: `npx tsc --noEmit`

Expected: No errors.

**Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove unused DatePickerWithRange component"
```

---

### Task 6: Manual smoke test

**Step 1: Start dev server**

Run: `npm run dev`

**Step 2: Verify functionality**

1. Upload the example CSV file (`example file/CED SUPERCOMP (1).csv`)
2. In the filter panel, verify the "Date Ranges" section shows From/To text inputs with calendar buttons
3. Type `2025-07-16` in From, `2025-07-17` in To — verify no red borders
4. Click "Add Range" — verify a chip appears: `Jul 16, 2025 – Jul 17, 2025`
5. Verify the table/chart filters to only show records in that date range
6. Add a second range: `2025-08-06` to `2025-08-12` — verify both chips show, records from both ranges appear
7. Click × on the first chip — verify it's removed and only the second range filters
8. Click "Reset" — verify all chips clear and all records show
9. Test calendar popover: click the calendar icon, pick a date, verify text input updates
10. Test invalid input: type `abc` in From — verify red border appears, "Add Range" stays disabled
11. Test Enter key: fill valid From/To, press Enter — verify range is added

**Step 3: Commit all work if any fixes were needed**
