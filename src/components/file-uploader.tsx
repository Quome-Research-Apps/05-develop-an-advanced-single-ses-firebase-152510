
'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { parse } from 'date-fns';

export type AdherenceRecord = {
  date: Date;
  prescribedTime: string;
  actualTime: string | null;
};

interface FileUploaderProps {
  onDataUploaded: (data: AdherenceRecord[], csvString: string, headers: string[]) => void;
}

export function FileUploader({ onDataUploaded }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const handleFileParse = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) {
        toast({
          variant: "destructive",
          title: "Error Reading File",
          description: "Could not read the contents of the file.",
        });
        return;
      }
      try {
        const lines = text.trim().split(/\r?\n/);
        const headerLine = lines.shift();
        if (!headerLine) throw new Error("CSV is empty.");

        const headers = headerLine.split(',').map(h => h.trim());
        const requiredHeaders = ["Date", "Prescribed Time", "Actual Time of Intake"];
        if (!requiredHeaders.every(h => headers.includes(h))) {
          throw new Error(`CSV must include headers: ${requiredHeaders.join(', ')}.`);
        }

        const dateIndex = headers.indexOf("Date");
        const prescribedIndex = headers.indexOf("Prescribed Time");
        const actualIndex = headers.indexOf("Actual Time of Intake");

        const data: AdherenceRecord[] = lines
          .map((line, i) => {
            const values = line.split(',');
            const dateStr = values[dateIndex];
            // Handle various common date formats
            const recordDate = parse(dateStr, 'yyyy-MM-dd', new Date());
             if (isNaN(recordDate.getTime())) {
                const altDate = parse(dateStr, 'MM/dd/yyyy', new Date());
                if(isNaN(altDate.getTime())) {
                    console.warn(`Invalid date format on line ${i+2}: ${dateStr}`);
                    return null;
                }
                return {
                    date: altDate,
                    prescribedTime: values[prescribedIndex]?.trim(),
                    actualTime: values[actualIndex]?.trim() || null,
                }
            }
            return {
              date: recordDate,
              prescribedTime: values[prescribedIndex]?.trim(),
              actualTime: values[actualIndex]?.trim() || null,
            };
          })
          .filter((record): record is AdherenceRecord => record !== null);

        if (data.length === 0) {
            throw new Error("No valid data rows found in the CSV.");
        }

        onDataUploaded(data, text, headers);
        toast({
          title: "File Uploaded Successfully",
          description: `${data.length} records have been loaded.`,
        });
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Failed to Parse CSV",
          description: error.message,
        });
      }
    };
    reader.readAsText(file);
  }, [onDataUploaded, toast]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileParse(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileParse(e.target.files[0]);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-headline">Import Medication Schedule</CardTitle>
        <CardDescription>
          Drag & drop or click to upload a CSV file.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            "relative border-2 border-dashed rounded-lg p-12 text-center transition-colors duration-300",
            isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
          )}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input
            type="file"
            id="file-upload"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept=".csv"
            onChange={handleFileChange}
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="flex flex-col items-center justify-center space-y-4">
              <UploadCloud className="w-16 h-16 text-muted-foreground" />
              <p className="text-muted-foreground">
                <span className="font-semibold text-primary">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">CSV file up to 10MB</p>
              <p className="text-xs text-muted-foreground mt-2 px-4">
                Required columns: <code className="font-code text-primary/80">Date</code>, <code className="font-code text-primary/80">Prescribed Time</code>, <code className="font-code text-primary/80">Actual Time of Intake</code>
              </p>
            </div>
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
