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

  const validateFrom = useCallback((text: string) => {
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

  const validateTo = useCallback((text: string) => {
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

  const canAddRange = !!fromText.trim() && !fromError && !toError;

  const handleAddRange = useCallback(() => {
    validateFrom(fromText);
    validateTo(toText);
    const parsedFrom = tryParseDate(fromText);
    if (!parsedFrom) {
      setFromError(true);
      return;
    }
    if (toText.trim() && !tryParseDate(toText)) {
      setToError(true);
      return;
    }
    const parsedTo = tryParseDate(toText);
    let start = parsedFrom;
    let end = parsedTo || parsedFrom;
    if (end < start) {
      [start, end] = [end, start];
    }
    const newRange: DateRange = { from: start, to: end };
    onRangesChange([...ranges, newRange]);
    setFromText('');
    setToText('');
    setFromDate(undefined);
    setToDate(undefined);
    setFromError(false);
    setToError(false);
  }, [fromText, toText, ranges, onRangesChange, validateFrom, validateTo]);

  const handleRemoveRange = useCallback((index: number) => {
    onRangesChange(ranges.filter((_, i) => i !== index));
  }, [ranges, onRangesChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      validateFrom(fromText);
      validateTo(toText);
      // Use tryParseDate directly since state updates are async
      const parsedFrom = tryParseDate(fromText);
      if (parsedFrom) {
        const parsedTo = tryParseDate(toText);
        let start = parsedFrom;
        let end = parsedTo || parsedFrom;
        if (end < start) {
          [start, end] = [end, start];
        }
        onRangesChange([...ranges, { from: start, to: end }]);
        setFromText('');
        setToText('');
        setFromDate(undefined);
        setToDate(undefined);
        setFromError(false);
        setToError(false);
      }
    }
  }, [fromText, toText, ranges, onRangesChange, validateFrom, validateTo]);

  return (
    <div className="space-y-3">
      {/* From date input */}
      <div className="space-y-1">
        <span className="text-xs text-muted-foreground">From</span>
        <div className="flex gap-1">
          <Input
            placeholder="YYYY-MM-DD"
            value={fromText}
            onChange={(e) => { setFromText(e.target.value); setFromError(false); }}
            onBlur={() => validateFrom(fromText)}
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
            onChange={(e) => { setToText(e.target.value); setToError(false); }}
            onBlur={() => validateTo(toText)}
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
