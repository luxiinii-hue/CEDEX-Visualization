'use client';

import { useState } from 'react';
import { UploadCloud, File, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { CedexData } from '@/lib/types';

interface FileUploaderProps {
  onDataParsed: (data: CedexData[]) => void;
  onFileReset: () => void;
}

export function FileUploader({ onDataParsed, onFileReset }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv') || selectedFile.type === 'text/tab-separated-values') {
        setFile(selectedFile);
      } else {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please upload a .csv file.',
        });
        event.target.value = ''; // Reset input
      }
    }
  };

  const handleReset = () => {
    setFile(null);
    onFileReset();
    const input = document.getElementById('csv-uploader') as HTMLInputElement;
    if (input) input.value = '';
  }

  const parseComplexCSV = (lines: string[], delimiter: string): CedexData[] => {
    const data: CedexData[] = [];
    const rows = lines.slice(1);

    rows.forEach((row, rowIndex) => {
      if (!row.trim()) return;
      const values = row.split(delimiter).map(v => v.trim());
      
      let dateString = values[40]?.trim();
      let date = dateString || new Date().toISOString().split('T')[0];

      if (dateString) {
          const separator = dateString.includes('.') ? '.' : dateString.includes('/') ? '/' : null;

          if (separator) {
              const parts = dateString.split(separator);
              if (parts.length === 3) {
                  const day = parts[0].padStart(2, '0');
                  const month = parts[1].padStart(2, '0');
                  const year = parts[2];
                  date = `${year}-${month}-${day}`;
              }
          }
      }

      for (let i = 0; i < 8; i++) {
        const batchId = values[i] || 'N/A';
        const cedexNr = values[8 + (i * 3)] || 'N/A';
        const sampleIdIndex = 32 + i;
        const sampleId = values[sampleIdIndex];

        if (sampleId && sampleId !== '') {
          const analysisTypeIndex = 8 + (i * 3) + 1;
          const resultIndex = 8 + (i * 3) + 2;
          const projectIndex = 41 + (i * 2);
          const cloneIndex = 41 + (i * 2) + 1;

          const analysisType = values[analysisTypeIndex] || 'Unknown';
          const resultString = values[resultIndex] ? values[resultIndex].replace(',', '.') : '0';
          const resultValue = parseFloat(resultString) || 0;
          
          const project = values[projectIndex] || 'N/A';
          const clone = values[cloneIndex] || 'N/A';

          let glucose = 0;
          let mabs = 0;

          const typeLower = analysisType.toLowerCase();
          if (typeLower.includes('glucose') || typeLower.includes('glc')) {
            glucose = resultValue;
          } else if (typeLower.includes('mabs') || typeLower.includes('igg') || typeLower.includes('titer') || analysisType.includes('MIGHB / MIGLB')) {
            mabs = resultValue;
          }

          data.push({
            id: `${sampleId}-${rowIndex}-${i}`,
            batchId,
            cedexNr,
            clone,
            project,
            sampleId,
            analysisType,
            date,
            glucose,
            mabs,
          });
        }
      }
    });

    return data;
  };

  const parseGenericCSV = (lines: string[], delimiter: string): CedexData[] => {
    if (lines.length < 2) return [];
    
    const header = lines[0].split(delimiter).map(h => h.trim());
    const rows = lines.slice(1);

    return rows.map((row, index) => {
      const values = row.split(delimiter).map(v => v.trim());
      const entry = header.reduce((obj, key, i) => {
        if (key) obj[key] = values[i];
        return obj;
      }, {} as any);

      return {
        id: entry.id || `${entry.sampleId}-${index}` || `row-${index}`,
        batchId: entry.batchId || 'N/A',
        cedexNr: entry.cedexNr || 'N/A',
        clone: entry.clone || 'N/A',
        project: entry.project || 'N/A',
        sampleId: entry.sampleId || 'N/A',
        analysisType: entry.analysisType || 'N/A',
        date: entry.date || new Date().toISOString().split('T')[0],
        glucose: parseFloat(entry.glucose) || 0,
        mabs: parseFloat(entry.mabs) || 0,
      };
    }).filter(item => item.sampleId !== 'N/A');
  };

  const detectDelimiter = (line: string): string => {
    const commaCount = (line.match(/,/g) || []).length;
    const semicolonCount = (line.match(/;/g) || []).length;
    const tabCount = (line.match(/\t/g) || []).length;

    if (tabCount > commaCount && tabCount > semicolonCount) return '\t';
    if (semicolonCount > commaCount) return ';';
    return ',';
  };

  const parseCSV = (text: string): CedexData[] => {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length === 0) return [];
    
    const headerLine = lines[0];
    const delimiter = detectDelimiter(headerLine);
    
    if (headerLine.includes('1-Batch') || headerLine.includes('1-CEDNr')) {
      return parseComplexCSV(lines, delimiter);
    } else {
      return parseGenericCSV(lines, delimiter);
    }
  };

  const handleParse = () => {
    if (!file) return;

    setIsParsing(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsedData = parseCSV(text);
        if (parsedData.length > 0) {
            onDataParsed(parsedData);
            toast({
                title: 'Parsing Successful',
                description: `Found ${parsedData.length} records.`,
            });
        } else {
            throw new Error("No valid records found in the file.");
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        toast({
          variant: 'destructive',
          title: 'Parsing Failed',
          description: errorMessage,
        });
        handleReset();
      } finally {
        setIsParsing(false);
      }
    };

    reader.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'File Read Error',
        description: 'Could not read the selected file.',
      });
      setIsParsing(false);
      handleReset();
    };

    reader.readAsText(file);
  };

  if (file) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4">
        <div className="flex items-center gap-3">
            <File className="h-6 w-6 text-primary" />
            <span className="font-medium text-sm truncate max-w-xs">{file.name}</span>
        </div>
        <div className="flex items-center gap-2">
            <Button onClick={handleParse} disabled={isParsing}>
                {isParsing ? 'Parsing...' : 'Parse Data'}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleReset} disabled={isParsing}>
                <X className="h-4 w-4" />
            </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-card p-8 text-center">
      <UploadCloud className="mb-4 h-12 w-12 text-muted-foreground/50" />
      <h3 className="text-lg font-semibold">Upload CSV File</h3>
      <p className="text-sm text-muted-foreground mb-4">Drag and drop or click to select a file.</p>
      <Input id="csv-uploader" type="file" accept=".csv" onChange={handleFileChange} className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0" />
    </div>
  );
}
