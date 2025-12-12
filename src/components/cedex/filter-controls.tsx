'use client';

import { useMemo } from 'react';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import type { CedexData, DataFilters } from '@/lib/types';

interface FilterControlsProps {
  data: CedexData[];
  filters: DataFilters;
  onFilterChange: (newFilters: Partial<DataFilters>) => void;
  onResetFilters: () => void;
}

export function FilterControls({ 
  data, 
  filters, 
  onFilterChange, 
  onResetFilters 
}: FilterControlsProps) {
  const uniqueProjects = useMemo(() => 
    [...new Set(data.map(item => item.project))].filter(Boolean)
  , [data]);

  const uniqueClones = useMemo(() => 
    [...new Set(data.map(item => item.clone))].filter(Boolean)
  , [data]);

  const uniqueAnalysisTypes = useMemo(() => 
    [...new Set(data.map(item => item.analysisType))].filter(Boolean)
  , [data]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: keyof DataFilters, value: string) => {
    onFilterChange({ [name]: value });
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filters</h3>
        <Button variant="ghost" size="sm" onClick={onResetFilters} className="text-xs">
          <X className="mr-1 h-3 w-3" />
          Reset
        </Button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Project Select */}
            <div className="space-y-2">
              <Label htmlFor="project">Project</Label>
              <Select 
                name="project" 
                onValueChange={(value) => handleSelectChange('project', value)} 
                value={filters.project}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Projects" />
                </SelectTrigger>
                <SelectContent>
                  {uniqueProjects.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {/* Clone Select */}
            <div className="space-y-2">
              <Label htmlFor="clone">Clone</Label>
              <Select 
                name="clone" 
                onValueChange={(value) => handleSelectChange('clone', value)} 
                value={filters.clone}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Clones" />
                </SelectTrigger>
                <SelectContent>
                  {uniqueClones.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
        </div>

        {/* Analysis Type Select */}
        <div className="space-y-2">
            <Label htmlFor="analysisType">Analysis Type</Label>
            <Select 
              name="analysisType" 
              onValueChange={(value) => handleSelectChange('analysisType', value)} 
              value={filters.analysisType}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                {uniqueAnalysisTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
              </SelectContent>
            </Select>
        </div>
        
        {/* Sample ID Input */}
        <div className="space-y-2">
          <Label htmlFor="sampleId">Sample ID</Label>
          <Input 
            id="sampleId"
            name="sampleId"
            placeholder="Search by Sample ID..."
            value={filters.sampleId}
            onChange={handleInputChange}
          />
        </div>

        {/* Batch / Run ID Input */}
        <div className="space-y-2">
          <Label htmlFor="batchId">Batch / Run ID</Label>
          <Input 
            id="batchId"
            name="batchId"
            placeholder="Search by Batch ID..."
            value={filters.batchId}
            onChange={handleInputChange}
          />
        </div>

        {/* CEDNr Input */}
        <div className="space-y-2">
          <Label htmlFor="cedexNr">CEDNr</Label>
          <Input 
            id="cedexNr"
            name="cedexNr"
            placeholder="Search by CEDNr..."
            value={filters.cedexNr}
            onChange={handleInputChange}
          />
        </div>

        {/* Date Range Picker */}
        <div className="space-y-2">
          <Label>Date Range</Label>
          <DatePickerWithRange
            date={filters.dateRange}
            onDateChange={(range) => onFilterChange({ dateRange: range })}
          />
        </div>
      </div>
    </div>
  );
}
