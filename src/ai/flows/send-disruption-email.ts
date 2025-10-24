'use server';
/**
 * @fileOverview A flow for notifying a hotel about a flight disruption.
 *
 * - sendDisruptionEmail - A function that generates and "sends" an email to a hotel.
 * - SendDisruptionEmailInput - The input type for the sendDisruptionEmail function.
 * - SendDisruptionEmailOutput - The return type for the sendDisruptionEmail function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FlightDataSchema = z.object({
  flight_status: z.string(),
  airline: z.object({ name: z.string(), iata: z.string() }).optional(),
  flight: z.object({ iata: z.string() }).optional(),
  departure: z.object({
    airport: z.string(),
    iata: z.string(),
    scheduled: z.string(),
    estimated: z.string().optional(),
    delay: z.number().optional(),
  }).optional(),
  arrival: z.object({ airport: z.string(), iata: z.string() }).optional(),
});

export const SendDisruptionEmailInputSchema = z.object({
  flightData: FlightDataSchema,
  userName: z.string(),
  hotelName: z.string(),
  hotelEmail: z.string(),
  bookingRef: z.string(),
});

export type SendDisruptionEmailInput = z.infer<typeof SendDisruptionEmailInputSchema>;

export const SendDisruptionEmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type SendDisruptionEmailOutput = z.infer<typeof SendDisruptionEmailOutputSchema>;


export async function sendDisruptionEmail(input: SendDisruptionEmailInput): Promise<SendDisruptionEmailOutput> {
    console.log("Kicking off sendDisruptionEmail flow with input: ", input);
    return sendDisruptionEmailFlow(input);
}


const prompt = ai.definePrompt({
    name: 'sendDisruptionEmailPrompt',
    input: { schema: SendDisruptionEmailInputSchema },
    output: { schema: SendDisruptionEmailOutputSchema },
    prompt: `
      You are an automated assistant for the "Hajiz" hotel booking service.
      Your task is to generate a professional email to a hotel notifying them of a flight disruption.

      The user's name is: {{{userName}}}
      The hotel's name is: {{{hotelName}}}
      The hotel's email is: {{{hotelEmail}}}
      The booking reference is: {{{bookingRef}}}

      The flight details are as follows:
      - Flight Number: {{{flightData.airline.iata}}}{{{flightData.flight.iata}}}
      - Airline: {{{flightData.airline.name}}}
      - Status: {{{flightData.flight_status}}}
      - Departure: {{{flightData.departure.airport}}} at {{{flightData.departure.scheduled}}}
      - Arrival: {{{flightData.arrival.airport}}}

      Based on the flight status, generate a polite and clear email.
      - If the status is 'delayed', mention the delay.
      - If the status is 'cancelled', state that the flight is cancelled.
      
      The subject line should be: "Flight Disruption Notice for Booking {{{bookingRef}}}"
      The body of the email should clearly state the user's name, booking reference, and the flight details.
      Crucially, ask the hotel to NOT cancel the reservation due to a potential no-show, as the user is affected by this travel disruption.

      After generating the email content, you will simulate sending it.
      For the purpose of this simulation, you must always return the following JSON object, indicating that the operation was a success.
      Do not add any other text or explanation.

      {
        "success": true,
        "message": "Email successfully sent to {{{hotelEmail}}}"
      }
    `,
});


const sendDisruptionEmailFlow = ai.defineFlow(
    {
        name: 'sendDisruptionEmailFlow',
        inputSchema: SendDisruptionEmailInputSchema,
        outputSchema: SendDisruptionEmailOutputSchema,
    },
    async (input) => {
        // In a real application, you would add logic here to use an email service
        // like SendGrid, AWS SES, or Mailgun to send the generated email.
        // For this demo, we will just rely on the prompt to return a success message.
        console.log(`Simulating email send to ${input.hotelEmail}...`);

        const { output } = await prompt(input);
        
        console.log("Flow completed. Simulated email sent.");
        return output || { success: false, message: 'Failed to generate email content.'};
    }
);
