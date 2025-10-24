import { z } from 'zod';

export const SignUpSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(8, { message: "Password must be at least 8 characters." }),
  hotelName: z.string().min(2, { message: "Hotel name must be at least 2 characters." }),
  hotelEmail: z.string().email({ message: "Please enter a valid hotel email address." }),
});

export const LoginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export const ProfileSchema = z.object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    hotelName: z.string().min(2, { message: "Hotel name must be at least 2 characters." }),
    hotelEmail: z.string().email({ message: "Please enter a valid hotel email address." }),
});
