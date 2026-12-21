import { z } from "zod";

export const changeEmailSchema = z.object({
  // Emails are stored lowercase, matching signup and login.
  newEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .max(120, "Email is too long"),

  password: z.string().min(1, "Enter your current password to confirm"),
});

export type ChangeEmailValues = z.input<typeof changeEmailSchema>;
