'use server';
/**
 * @fileOverview A flow for notifying a hotel about a flight disruption.
 *
 * - sendDisruptionEmail - A function that generates and sends an email to a hotel.
 */

import { ai } from '@/ai/genkit';
import { Resend } from 'resend';
import { 
    SendDisruptionEmailInputSchema, 
    SendDisruptionEmailOutputSchema,
    EmailContentSchema,
    type SendDisruptionEmailInput,
    type SendDisruptionEmailOutput
} from './send-disruption-email-schemas';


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
