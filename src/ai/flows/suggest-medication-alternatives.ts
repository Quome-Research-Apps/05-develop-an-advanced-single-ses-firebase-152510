'use server';

/**
 * @fileOverview Suggests alternative medications or dosage schedules based on adherence patterns.
 *
 * - suggestMedicationAlternatives - A function that suggests alternative medications.
 * - SuggestMedicationAlternativesInput - The input type for the suggestMedicationAlternatives function.
 * - SuggestMedicationAlternativesOutput - The return type for the suggestMedicationAlternatives function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMedicationAlternativesInputSchema = z.object({
  adherenceData: z
    .string()
    .describe(
      'A CSV string containing the patient medication adherence data. Must have fields for Date, Prescribed Time, and Actual Time of Intake.'
    ),
  patientName: z.string().describe('The name of the patient.'),
});
export type SuggestMedicationAlternativesInput = z.infer<typeof SuggestMedicationAlternativesInputSchema>;

const SuggestMedicationAlternativesOutputSchema = z.object({
  suggestions: z.string().describe('Suggestions for alternative medications or dosage schedules.'),
});
export type SuggestMedicationAlternativesOutput = z.infer<typeof SuggestMedicationAlternativesOutputSchema>;

export async function suggestMedicationAlternatives(
  input: SuggestMedicationAlternativesInput
): Promise<SuggestMedicationAlternativesOutput> {
  return suggestMedicationAlternativesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMedicationAlternativesPrompt',
  input: {schema: SuggestMedicationAlternativesInputSchema},
  output: {schema: SuggestMedicationAlternativesOutputSchema},
  prompt: `You are a clinical pharmacist expert in medication adherence.

  Based on the patient's medication adherence data, suggest alternative medications or dosage schedules that might improve adherence.
  Consider factors like frequency and timing. Mention why you are suggesting this alternative.
  Try to suggest different medicine forms such as pill, injection, or topical.

  Adherence Data:\n{{{adherenceData}}}

  Patient Name: {{{patientName}}}
  `,
});

const suggestMedicationAlternativesFlow = ai.defineFlow(
  {
    name: 'suggestMedicationAlternativesFlow',
    inputSchema: SuggestMedicationAlternativesInputSchema,
    outputSchema: SuggestMedicationAlternativesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
