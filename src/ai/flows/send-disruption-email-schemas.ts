
import { z } from 'zod';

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

export const EmailContentSchema = z.object({
    subject: z.string().describe("The subject line of the email."),
    body: z.string().describe("The full HTML body of the email."),
});


export const SendDisruptionEmailOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type SendDisruptionEmailOutput = z.infer<typeof SendDisruptionEmailOutputSchema>;
