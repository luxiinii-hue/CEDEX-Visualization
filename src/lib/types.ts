import type { DateRange } from "react-day-picker";

export type CedexData = {
  id: string;
  batchId: string;
  cedexNr: string;
  clone: string;
  project: string;
  sampleId: string;
  analysisType: string;
  date: string;
  glucose: number;
  mabs: number;
};

export type DataFilters = {
  clone: string;
  project: string;
  sampleId: string;
  analysisType: string;
  batchId: string;
  cedexNr: string;
  dateRanges: DateRange[];
};
