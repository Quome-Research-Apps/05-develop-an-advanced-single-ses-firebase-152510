
'use client';

import { useMemo } from 'react';
import type { AdherenceRecord } from './file-uploader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pill, CheckCircle2, XCircle, Percent } from 'lucide-react';

interface SummaryCardsProps {
  data: AdherenceRecord[];
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
}

function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-5 w-5 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

export function SummaryCards({ data }: SummaryCardsProps) {
  const stats = useMemo(() => {
    const total = data.length;
    const taken = data.filter((d) => d.actualTime && d.actualTime.trim() !== '').length;
    const missed = total - taken;
    const adherence = total > 0 ? (taken / total) * 100 : 0;
    return {
      total,
      taken,
      missed,
      adherence,
    };
  }, [data]);

  const summaryData: StatCardProps[] = [
    {
      title: 'Total Dosages',
      value: stats.total.toString(),
      icon: Pill,
      color: 'text-primary',
    },
    {
      title: 'Doses Taken',
      value: stats.taken.toString(),
      icon: CheckCircle2,
      color: 'text-green-600',
    },
    {
      title: 'Doses Missed',
      value: stats.missed.toString(),
      icon: XCircle,
      color: 'text-destructive',
    },
    {
      title: 'Adherence Rate',
      value: `${stats.adherence.toFixed(1)}%`,
      icon: Percent,
      color: 'text-amber-600',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {summaryData.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
