import { z } from "zod";

const ticketSchema = z.object({
  name: z
    .string()
    .min(1, "Ticket name is required")
    .max(100, "Ticket name is too long"),

  price: z.string(),

  quantity: z.string(),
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
        // PRICE VALIDATION
        const price = Number(ticket.price);

        if (ticket.price.trim() === "" || Number.isNaN(price) || price < 0) {
          ctx.addIssue({
            code: "custom",
            path: ["tickets", index, "price"],
            message: "Please enter a valid ticket price",
          });
        }

        // QUANTITY VALIDATION
        const quantity = Number(ticket.quantity);

        if (
          ticket.quantity.trim() === "" ||
          Number.isNaN(quantity) ||
          !Number.isInteger(quantity) ||
          quantity <= 0
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["tickets", index, "quantity"],
            message: "Please enter a valid ticket quantity",
          });
        }
      }
    });
  });

export type TicketingFormValues = z.infer<typeof ticketingSchema>;

export const ticketingSubmitSchema = ticketingSchema.transform((data) => ({
  eventType: data.eventType,
  tickets: data.tickets.map((ticket) => ({
    name: ticket.name,
    price: data.eventType === "free" ? 0 : Number(ticket.price),
    quantity: data.eventType === "free" ? 0 : Number(ticket.quantity),
  })),
}));

export type TicketingSubmitValues = z.infer<typeof ticketingSubmitSchema>;