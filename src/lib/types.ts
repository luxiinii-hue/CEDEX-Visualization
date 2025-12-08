import type { DateRange } from "react-day-picker";

export type CedexData = {
  id: string;
  clone: string;
  project: string;
  sampleId: string;
  analysisType: string;
  date: string;
  viability: number;
  tvc: number;
  vcd: number;
};

export type DataFilters = {
  clone: string;
  project: string;
  sampleId: string;
  analysisType: string;
  dateRange?: DateRange;
};
