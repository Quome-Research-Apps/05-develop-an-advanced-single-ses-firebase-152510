
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText } from 'lucide-react';

interface FileDetailsProps {
  patientName: string;
  setPatientName: (name: string) => void;
  headers: string[];
}

export function FileDetails({ patientName, setPatientName, headers }: FileDetailsProps) {
  return (
    <Card className="h-full shadow-md">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <FileText className="text-primary" />
          Session Details
        </CardTitle>
        <CardDescription>
          Information about the current analysis session.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="patient-name">Patient Name</Label>
            <Input
              id="patient-name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Enter patient's name"
            />
          </div>
          <div>
            <Label>Imported File Headers</Label>
            <pre className="mt-2 w-full bg-muted p-3 rounded-md font-code text-sm text-muted-foreground overflow-x-auto">
              <code>{headers.join(', ')}</code>
            </pre>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
