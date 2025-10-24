'use server';
/**
 * @fileOverview A flow for notifying a hotel about a flight disruption.
 *
 * - sendDisruptionEmail - A function that generates and sends an email to a hotel.
 * - SendDisruptionEmailInput - The input type for the sendDisruptionEmail function.
 * - SendDisruptionEmailOutput - The return type for the sendDisruptionEmail function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Resend } from 'resend';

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
  userEmail: z.string(),
  hotelName: z.string(),
  hotelEmail: z.string(),
  bookingRef: z.string(),
});

export type SendDisruptionEmailInput = z.infer<typeof SendDisruptionEmailInputSchema>;

const EmailContentSchema = z.object({
    subject: z.string().describe("The subject line of the email."),
    body: z.string().describe("The full HTML body of the email."),
});


export const SendDisruptionEmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type SendDisruptionEmailOutput = z.infer<typeof SendDisruptionEmailOutputSchema>;


export async function sendDisruptionEmail(input: SendDisruptionEmailInput): Promise<SendDisruptionEmailOutput> {
    console.log("Kicking off sendDisruptionEmail flow with input: ", input);
    return sendDisruptionEmailFlow(input);
}


const emailPrompt = ai.definePrompt({
    name: 'sendDisruptionEmailPrompt',
    input: { schema: SendDisruptionEmailInputSchema },
    output: { schema: EmailContentSchema },
    prompt: `
      You are an automated assistant for the "Hajiz" hotel booking service.
      Your task is to generate a professional email to a hotel notifying them of a flight disruption.

      The user's name is: {{{userName}}}
      The hotel's name is: {{{hotelName}}}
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
      The body of the email should be HTML. It should clearly state the user's name, booking reference, and the flight details.
      Crucially, ask the hotel to NOT cancel the reservation due to a potential no-show, as the user is affected by this travel disruption.
    `,
});


const sendDisruptionEmailFlow = ai.defineFlow(
    {
        name: 'sendDisruptionEmailFlow',
        inputSchema: SendDisruptionEmailInputSchema,
        outputSchema: SendDisruptionEmailOutputSchema,
    },
    async (input) => {
        if (!process.env.RESEND_API_KEY) {
            console.error("Resend API key is not configured.");
            return {
                success: false,
                message: "Email service is not configured. Administrator needs to provide a Resend API key."
            };
        }

        console.log("Generating email content...");
        const { output: emailContent } = await emailPrompt(input);

        if (!emailContent) {
            return { success: false, message: 'Failed to generate email content.'};
        }

        const resend = new Resend(process.env.RESEND_API_KEY);

        try {
            console.log(`Sending email to ${input.hotelEmail}...`);
            await resend.emails.send({
                from: 'Hajiz No-Show Protection <onboarding@resend.dev>', // Must be a verified domain in Resend
                to: input.hotelEmail,
                cc: input.userEmail, // Also send a copy to the user
                subject: emailContent.subject,
                html: emailContent.body,
            });

            const message = `Email successfully sent to ${input.hotelEmail}`;
            console.log(message);
            return { success: true, message: message };

        } catch (error) {
            console.error("Failed to send email via Resend:", error);
            return {
                success: false,
                message: "An error occurred while trying to send the email."
            };
        }
    }
);
