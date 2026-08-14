import { z } from "zod";

export const profileSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name is too long"),

  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name is too long"),

  website: z
    .string()
    .url("Please enter a valid website URL")
    .or(z.literal("")),

  company: z
    .string()
    .max(100, "Company name is too long")
    .or(z.literal("")),

  phone: z
    .string()
    .max(30, "Phone number is too long")
    .or(z.literal("")),

  address: z
    .string()
    .max(200, "Address is too long")
    .or(z.literal("")),

  city: z
    .string()
    .max(100, "City is too long")
    .or(z.literal("")),

  country: z
    .string()
    .max(100, "Country is too long")
    .or(z.literal("")),

  pincode: z
    .string()
    .max(20, "Pincode is too long")
    .or(z.literal("")),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;