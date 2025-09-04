
'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import {
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Scatter,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import type { AdherenceRecord } from './file-uploader';

interface AdherenceChartProps {
  data: AdherenceRecord[];
  chartType: 'line' | 'bar' | 'scatter';
}

const timeToHour = (time: string | null): number | null => {
  if (!time) return null;
  const parts = time.split(':');
  if (parts.length !== 2) return null;
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  if (isNaN(hours) || isNaN(minutes)) return null;
  return hours + minutes / 60;
};

export function AdherenceChart({ data, chartType }: AdherenceChartProps) {
  const chartData = useMemo(() => {
    return data
      .map((record) => ({
        date: format(record.date, 'MMM d'),
        fullDate: record.date.toISOString(),
        prescribed: timeToHour(record.prescribedTime),
        actual: timeToHour(record.actualTime),
      }))
      .sort((a, b) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime());
  }, [data]);

  const chartConfig = {
    prescribed: {
      label: 'Prescribed',
      color: 'hsl(var(--chart-1))',
    },
    actual: {
      label: 'Actual',
      color: 'hsl(var(--chart-2))',
    },
  };

  return (
    <div className="h-[450px]">
      <ChartContainer config={chartConfig} className="w-full h-full">
        <ResponsiveContainer>
          <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value, index) => {
                 if(chartData.length > 30 && index % 3 !== 0) return '';
                 return value;
              }}
            />
            <YAxis
              label={{ value: 'Hour of Day', angle: -90, position: 'insideLeft', offset: 10 }}
              domain={[0, 24]}
              ticks={[0, 4, 8, 12, 16, 20, 24]}
            />
            <Tooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) => {
                    const hours = Math.floor(value as number);
                    const minutes = Math.round(((value as number) % 1) * 60);
                    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
                  }}
                />
              }
            />
            <Legend content={<ChartLegendContent />} />
            
            {chartType === 'line' && (
              <>
                <Line type="monotone" dataKey="prescribed" stroke="var(--color-prescribed)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="actual" stroke="var(--color-actual)" strokeWidth={2} dot={false} />
              </>
            )}
            
            {chartType === 'bar' && (
               <>
                <Bar dataKey="prescribed" fill="var(--color-prescribed)" radius={4} />
                <Bar dataKey="actual" fill="var(--color-actual)" radius={4} />
               </>
            )}

            {chartType === 'scatter' && (
              <>
                <Scatter dataKey="prescribed" fill="var(--color-prescribed)" />
                <Scatter dataKey="actual" fill="var(--color-actual)" />
              </>
            )}
            
          </ComposedChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}
