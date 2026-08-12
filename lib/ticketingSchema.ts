import { z } from "zod";

const ticketSchema = z.object({
  name: z
    .string()
    .min(1, "Ticket name is required")
    .max(100, "Ticket name is too long"),

  price: z.string(),
});

export const ticketingSchema = z
  .object({
    eventType: z.enum(["ticketed", "free"]),

    tickets: z
      .array(ticketSchema)
      .min(1, "At least one ticket is required"),
  })
  .superRefine((data, ctx) => {
    data.tickets.forEach((ticket, index) => {
      if (data.eventType === "ticketed") {
        const price = Number(ticket.price);

        if (
          ticket.price.trim() === "" ||
          Number.isNaN(price) ||
          price < 0
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["tickets", index, "price"],
            message: "Please enter a valid ticket price",
          });
        }
      }
    });
  });

export type TicketingFormValues = z.infer<typeof ticketingSchema>;