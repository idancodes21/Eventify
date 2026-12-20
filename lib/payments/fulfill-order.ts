import { prisma } from "@/lib/prisma";

export class InsufficientStockError extends Error {
  constructor(ticketName: string) {
    super(`Not enough ${ticketName} tickets remaining.`);
    this.name = "InsufficientStockError";
  }
}

export interface FulfillOrderInput {
  reference: string;
  paidAt?: string | null;
  metadata: Record<string, unknown>;
  amountInKobo?: number;
}

export type FulfillOrderResult =
  | { status: "fulfilled"; orderId: string; ticketOrderIds: string[] }
  | { status: "already_processed"; orderId: string }
  | { status: "not_found" }
  | { status: "amount_mismatch"; expected: number; received: number };

export function generateTicketCode() {
  return `EVT-${crypto.randomUUID()}`;
}

export async function fulfillOrder(
  input: FulfillOrderInput,
): Promise<FulfillOrderResult> {
  const paymentTransaction = await prisma.paymentTransaction.findUnique({
    where: { transactionReference: input.reference },
    include: { order: { include: { items: true } } },
  });

  if (!paymentTransaction) {
    return { status: "not_found" };
  }

  const { order } = paymentTransaction;

  if (input.amountInKobo !== undefined) {
    const expected = Math.round(Number(order.totalAmount) * 100);

    if (input.amountInKobo !== expected) {
      return {
        status: "amount_mismatch",
        expected,
        received: input.amountInKobo,
      };
    }
  }

  return prisma.$transaction(async (tx) => {
    // Atomic claim: only one concurrent caller can flip PENDING -> CONFIRMED.
    const claim = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: { status: "CONFIRMED" },
    });

    if (claim.count === 0) {
      return { status: "already_processed" as const, orderId: order.id };
    }

    const ticketOrderIds: string[] = [];

    for (const item of order.items) {
      const ticket = await tx.ticket.findUnique({
        where: { id: item.ticketId },
      });

      if (!ticket) {
        throw new Error(`Ticket ${item.ticketId} no longer exists.`);
      }

      if (item.quantity > ticket.quantity - ticket.quantitySold) {
        // Throwing rolls back the claim above, so the order stays PENDING.
        throw new InsufficientStockError(ticket.name);
      }

      await tx.ticket.update({
        where: { id: item.ticketId },
        data: { quantitySold: { increment: item.quantity } },
      });

      const ticketOrder = await tx.ticketOrder.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          ticketId: item.ticketId,
          quantity: item.quantity,
          totalAmount: item.subtotal,
          status: "CONFIRMED",
        },
      });

      ticketOrderIds.push(ticketOrder.id);

      for (let i = 0; i < item.quantity; i++) {
        await tx.purchasedTicket.create({
          data: {
            ticketOrderId: ticketOrder.id,
            ticketCode: generateTicketCode(),
          },
        });
      }
    }

    await tx.paymentTransaction.update({
      where: { id: paymentTransaction.id },
      data: {
        status: "SUCCESS",
        paidAt: input.paidAt ? new Date(input.paidAt) : new Date(),
        paymentMetadata: input.metadata as object,
      },
    });

    return {
      status: "fulfilled" as const,
      orderId: order.id,
      ticketOrderIds,
    };
  });
}
