'use client';

import { useState, useMemo, useTransition, useCallback } from 'react';
import { Loader2, Save, Table, BarChart2 } from 'lucide-react';
import { parse, isWithinInterval } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { saveDataToFirestore } from '@/lib/actions';
import type { CedexData, DataFilters } from '@/lib/types';
import { Header } from './header';
import { FileUploader } from './file-uploader';
import { FilterControls } from './filter-controls';
import { CedexDataTable } from './cedex-data-table';
import { CedexDataChart } from './cedex-data-chart';

const initialFilters: DataFilters = {
  clone: '',
  project: '',
  sampleId: '',
  analysisType: '',
  batchId: '',
  cedexNr: '',
  dateRange: undefined,
};

export function Dashboard() {
  const [allData, setAllData] = useState<CedexData[]>([]);
  const [filters, setFilters] = useState<DataFilters>(initialFilters);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleDataParsed = (data: CedexData[]) => {
    setAllData(data);
    setFilters(initialFilters);
  };

  const handleFileReset = () => {
    setAllData([]);
    setFilters(initialFilters);
  };

  const handleFilterChange = useCallback((newFilters: Partial<DataFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const handleSaveData = () => {
    if (allData.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Data',
        description: 'There is no data to save.',
      });
      return;
    }
    startTransition(async () => {
      const result = await saveDataToFirestore(allData);
      if (result.success) {
        toast({
          title: 'Success',
          description: result.success,
        });
      } else if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      }
    });
  };

  const filteredData = useMemo(() => {
    return allData.filter((item) => {
      const { clone, project, sampleId, analysisType, batchId, cedexNr, dateRange } = filters;
      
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
      
      if (dateRange?.from) {
        try {
          const itemDate = parse(item.date, 'yyyy-MM-dd', new Date());
          const toDate = dateRange.to || dateRange.from;
          if (!isWithinInterval(itemDate, { start: dateRange.from, end: toDate })) {
            return false;
          }
        } catch (e) {
          // Ignore if date is invalid format
        }
      }

      return matchesProject && matchesClone && matchesType && matchesSampleId && matchesBatchId && matchesCedexNr;
    });
  }, [allData, filters]);

  return (
    <main className="container mx-auto p-4 md:p-8">
      <Header />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Controls */}
        <div className="space-y-6 lg:col-span-1">
          <FileUploader onDataParsed={handleDataParsed} onFileReset={handleFileReset} />
          {allData.length > 0 && (
            <>
              <Button onClick={handleSaveData} disabled={isPending} className="w-full">
                {isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save All Parsed Data to DB
              </Button>
              <FilterControls
                data={allData}
                filters={filters}
                onFilterChange={handleFilterChange}
                onResetFilters={handleResetFilters}
              />
            </>
          )}
        </div>

        {/* Right Column: Data Visualization */}
        <div className="lg:col-span-2">
          {allData.length > 0 ? (
            <Tabs defaultValue="table" className="w-full">
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="mb-4 sm:mb-0">
                      <CardTitle>Data View</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Displaying {filteredData.length} of {allData.length} records.
                      </p>
                    </div>
                    <TabsList>
                      <TabsTrigger value="table"><Table className="mr-2 h-4 w-4" />Table</TabsTrigger>
                      <TabsTrigger value="chart"><BarChart2 className="mr-2 h-4 w-4" />Chart</TabsTrigger>
                    </TabsList>
                  </div>
                </CardHeader>
                <CardContent>
                  <TabsContent value="table">
                    <CedexDataTable data={filteredData} />
                  </TabsContent>
                  <TabsContent value="chart">
                    <CedexDataChart data={filteredData} />
                  </TabsContent>
                </CardContent>
              </Card>
            </Tabs>
          ) : (
            <Card className="flex h-96 items-center justify-center border-dashed">
              <div className="text-center text-muted-foreground">
                <p>No data to display.</p>
                <p className="text-sm">Please upload a CSV file to get started.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
