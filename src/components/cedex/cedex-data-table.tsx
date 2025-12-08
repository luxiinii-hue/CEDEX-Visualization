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
            <TableHead>Project</TableHead>
            <TableHead>Clone</TableHead>
            <TableHead>Analysis Type</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Viability (%)</TableHead>
            <TableHead className="text-right">TVC (10^6/mL)</TableHead>
            <TableHead className="text-right">VCD (10^6/mL)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.sampleId}</TableCell>
              <TableCell>{item.project}</TableCell>
              <TableCell>{item.clone}</TableCell>
              <TableCell>
                <Badge variant="secondary">{item.analysisType}</Badge>
              </TableCell>
              <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
              <TableCell className="text-right">{item.viability.toFixed(2)}</TableCell>
              <TableCell className="text-right">{item.tvc.toFixed(2)}</TableCell>
              <TableCell className="text-right">{item.vcd.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}
