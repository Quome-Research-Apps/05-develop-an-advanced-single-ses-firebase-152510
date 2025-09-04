
'use client';

import { useState } from 'react';
import { suggestMedicationAlternatives } from '@/ai/flows/suggest-medication-alternatives';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface AiSuggestionsProps {
  csvString: string;
  patientName: string;
}

export function AiSuggestions({ csvString, patientName }: AiSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const getSuggestions = async () => {
    setIsLoading(true);
    setSuggestions('');
    try {
      const result = await suggestMedicationAlternatives({
        adherenceData: csvString,
        patientName: patientName,
      });
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      toast({
        variant: 'destructive',
        title: 'AI Suggestion Error',
        description: 'Could not generate suggestions. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="h-full shadow-md">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="font-headline flex items-center gap-2">
                    <Sparkles className="text-primary" />
                    AI-Powered Insights
                </CardTitle>
                <CardDescription>
                    Generate suggestions to improve adherence.
                </CardDescription>
            </div>
            <Button onClick={getSuggestions} disabled={isLoading}>
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading && (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="ml-4 text-muted-foreground">Analyzing patterns...</p>
            </div>
        )}
        {!isLoading && !suggestions && (
             <Alert>
                <Sparkles className="h-4 w-4" />
                <AlertTitle>Ready for Analysis</AlertTitle>
                <AlertDescription>
                    Click "Generate" to get personalized suggestions for improving medication adherence based on the uploaded data.
                </AlertDescription>
            </Alert>
        )}
        {suggestions && (
          <div className="prose prose-sm max-w-none text-foreground bg-muted p-4 rounded-lg">
            <h4 className="font-semibold">Suggestions for {patientName}:</h4>
            <p className="whitespace-pre-wrap">{suggestions}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
