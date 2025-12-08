'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { CedexData } from '@/lib/types';

interface CedexDataChartProps {
  data: CedexData[];
}

export function CedexDataChart({ data }: CedexDataChartProps) {
  return (
    <div className="h-[500px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="sampleId" angle={-45} textAnchor="end" height={80} interval={0} tick={{ fontSize: 12 }} />
          <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
          <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
          <Tooltip 
             contentStyle={{
                background: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
          />
          <Legend />
          <Bar yAxisId="left" dataKey="vcd" fill="hsl(var(--primary))" name="VCD (10^6/mL)" />
          <Bar yAxisId="right" dataKey="viability" fill="hsl(var(--accent))" name="Viability (%)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
