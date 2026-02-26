'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { CedexData } from '@/lib/types';
import { Badge } from '../ui/badge';

interface CedexDataTableProps {
  data: CedexData[];
}

export function CedexDataTable({ data }: CedexDataTableProps) {
  return (
    <ScrollArea className="h-[500px] rounded-md border">
      <Table>
        <TableHeader className="sticky top-0 bg-card z-10">
          <TableRow>
            <TableHead>Sample ID</TableHead>
            <TableHead>Batch ID</TableHead>
            <TableHead>CEDEX Nr.</TableHead>
            <TableHead>Project</TableHead>
            <TableHead>Clone</TableHead>
            <TableHead>Analysis Type</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Glucose</TableHead>
            <TableHead className="text-right">mAbs (MIGHB / MIGLB)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.sampleId}</TableCell>
              <TableCell>{item.batchId}</TableCell>
              <TableCell>{item.cedexNr}</TableCell>
              <TableCell>{item.project}</TableCell>
              <TableCell>{item.clone}</TableCell>
              <TableCell>
                <Badge variant="secondary">{item.analysisType}</Badge>
              </TableCell>
              <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
              <TableCell className="text-right">{item.glucose > 0 ? item.glucose.toFixed(2) : '-'}</TableCell>
              <TableCell className="text-right">{item.mabs > 0 ? item.mabs.toFixed(2) : '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}
