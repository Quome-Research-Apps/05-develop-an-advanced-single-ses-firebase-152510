
'use client';

import { useState, useMemo } from 'react';
import type { DateRange } from 'react-day-picker';
import { addDays, parse } from 'date-fns';
import { FileUploader, type AdherenceRecord } from '@/components/file-uploader';
import { SummaryCards } from '@/components/summary-cards';
import { AdherenceChart } from '@/components/adherence-chart';
import { AiSuggestions } from '@/components/ai-suggestions';
import { DateRangePicker } from '@/components/date-range-picker';
import { FileDetails } from '@/components/file-details';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Pill, Upload } from 'lucide-react';

export function Dashboard() {
  const [data, setData] = useState<AdherenceRecord[] | null>(null);
  const [csvString, setCsvString] = useState<string>('');
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [patientName, setPatientName] = useState<string>('Jane Doe');
  const [chartType, setChartType] = useState<'line' | 'bar' | 'scatter'>(
    'line'
  );
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date(),
  });

  const handleDataUpload = (
    parsedData: AdherenceRecord[],
    rawCsv: string,
    headers: string[]
  ) => {
    setData(parsedData);
    setCsvString(rawCsv);
    setCsvHeaders(headers);

    if (parsedData.length > 0) {
      const dates = parsedData.map((d) => d.date);
      const from = dates.reduce((a, b) => (a < b ? a : b));
      const to = dates.reduce((a, b) => (a > b ? a : b));
      setDateRange({ from, to });
    }
  };

  const handleReset = () => {
    setData(null);
    setCsvString('');
    setCsvHeaders([]);
  };

  const filteredData = useMemo(() => {
    if (!data) return [];
    return data.filter((record) => {
      if (!dateRange?.from) return true;
      const recordDate = record.date;
      const fromDate = dateRange.from;
      const toDate = dateRange.to ?? fromDate;
      return recordDate >= fromDate && recordDate <= toDate;
    });
  }, [data, dateRange]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-card p-4 lg:p-6 border-b border-border sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Pill className="h-8 w-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold font-headline text-foreground">
              Rx Compliance Insights
            </h1>
          </div>
          {data && (
            <Button variant="outline" onClick={handleReset}>
              <Upload className="mr-2 h-4 w-4" />
              New Upload
            </Button>
          )}
        </div>
      </header>

      <div className="flex-1">
        {!data ? (
          <div className="container mx-auto py-10">
            <FileUploader onDataUploaded={handleDataUpload} />
          </div>
        ) : (
          <div className="container mx-auto p-4 md:p-8 grid gap-6">
            <SummaryCards data={filteredData} />
            <Card className="shadow-md">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <CardTitle className="font-headline">
                    Adherence Over Time
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <DateRangePicker
                      date={dateRange}
                      setDate={setDateRange}
                      className="w-full sm:w-auto"
                    />
                    <Select
                      value={chartType}
                      onValueChange={(
                        value: 'line' | 'bar' | 'scatter'
                      ) => setChartType(value)}
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Chart Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="line">Line</SelectItem>
                        <SelectItem value="bar">Bar</SelectItem>
                        <SelectItem value="scatter">Scatter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <AdherenceChart data={filteredData} chartType={chartType} />
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3">
                <AiSuggestions
                  csvString={csvString}
                  patientName={patientName}
                />
              </div>
              <div className="lg:col-span-2">
                <FileDetails
                  patientName={patientName}
                  setPatientName={setPatientName}
                  headers={csvHeaders}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
