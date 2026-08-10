import { z } from "zod";

const locationSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

export const eventEditSchema = z.object({
  title: z.string().min(3, "Event title must be at least 3 characters"),
  categoryId: z.string().min(1, "Please select a category"),

  eventType: z.enum(["single", "recurring"]),

  sessions: z
    .array(
      z.object({
        startDate: z.string().min(1, "Start date is required"),
        startTime: z.string().min(1, "Start time is required"),
        endTime: z.string().optional(),
      })
    )
    .min(1, "At least one session is required"),

  location: locationSchema,

  description: z
    .string()
    .min(20, "Description must be at least 20 characters"),
});

export type EventEditFormValues = z.infer<typeof eventEditSchema>;