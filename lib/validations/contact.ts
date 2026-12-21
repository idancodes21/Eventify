import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(80, "Name is too long"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(120, "Email is too long"),

  subject: z
    .string()
    .trim()
    .min(3, "Please add a short subject")
    .max(120, "Subject is too long"),

  message: z
    .string()
    .trim()
    .min(10, "Your message should be at least 10 characters")
    .max(2000, "Your message is too long (2000 characters max)"),

  website: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
