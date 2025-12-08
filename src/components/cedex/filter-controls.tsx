'use client';

import React, { useMemo } from 'react';
import { CalendarIcon, FilterIcon, Folder, Copy, FlaskConical, Hash } from 'lucide-react';
import { format } from 'date-fns';
import type { DateRange } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CedexData, DataFilters } from '@/lib/types';

interface FilterControlsProps {
  data: CedexData[];
  filters: DataFilters;
  onFilterChange: (filters: Partial<DataFilters>) => void;
  onResetFilters: () => void;
}

export function FilterControls({
  data,
  filters,
  onFilterChange,
  onResetFilters
}: FilterControlsProps) {
  const options = useMemo(() => {
    const clones = [...new Set(data.map((d) => d.clone))].sort();
    const projects = [...new Set(data.map((d) => d.project))].sort();
    const analysisTypes = [...new Set(data.map((d) => d.analysisType))].sort();
    return { clones, projects, analysisTypes };
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FilterIcon className="h-5 w-5" />
          <span>Filter Data</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Project Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2"><Folder className="w-4 h-4 text-muted-foreground" />Project</label>
            <Select value={filters.project} onValueChange={(value) => onFilterChange({ project: value === 'all' ? '' : value })}>
              <SelectTrigger><SelectValue placeholder="All projects" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All projects</SelectItem>
                {options.projects.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          
          {/* Clone Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2"><Copy className="w-4 h-4 text-muted-foreground" />Clone</label>
            <Select value={filters.clone} onValueChange={(value) => onFilterChange({ clone: value === 'all' ? '' : value })}>
              <SelectTrigger><SelectValue placeholder="All clones" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All clones</SelectItem>
                {options.clones.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Analysis Type Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2"><FlaskConical className="w-4 h-4 text-muted-foreground" />Analysis Type</label>
            <Select value={filters.analysisType} onValueChange={(value) => onFilterChange({ analysisType: value === 'all' ? '' : value })}>
              <SelectTrigger><SelectValue placeholder="All types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {options.analysisTypes.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          
          {/* Sample ID Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2"><Hash className="w-4 h-4 text-muted-foreground" />Sample ID</label>
            <Input
              placeholder="Search by Sample ID"
              value={filters.sampleId}
              onChange={(e) => onFilterChange({ sampleId: e.target.value })}
            />
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Date Range</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={'outline'}
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !filters.dateRange && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.dateRange?.from ? (
                  filters.dateRange.to ? (
                    <>
                      {format(filters.dateRange.from, 'LLL dd, y')} -{' '}
                      {format(filters.dateRange.to, 'LLL dd, y')}
                    </>
                  ) : (
                    format(filters.dateRange.from, 'LLL dd, y')
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={filters.dateRange?.from}
                selected={filters.dateRange}
                onSelect={(range) => onFilterChange({ dateRange: range })}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>

        <Button variant="ghost" onClick={onResetFilters} className="w-full sm:w-auto">
          Reset Filters
        </Button>
      </CardContent>
    </Card>
  );
}
