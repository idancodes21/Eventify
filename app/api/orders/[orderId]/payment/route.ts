import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface PaymentRouteProps {
  params: Promise<{
    orderId: string;
  }>;
}

export async function POST(request: Request, { params }: PaymentRouteProps) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          error: "You must be logged in.",
        },
        { status: 401 },
      );
    }

    const { orderId } = await params;

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Order ID is required.",
        },
        { status: 400 },
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: session.user.id,
      },
      include: {
        paymentTransaction: true,
        items: {
          include: {
            ticket: {
              include: {
                event: {
                  select: {
                    id: true,
                    organizerId: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error: "Order not found.",
        },
        { status: 404 },
      );
    }

    const event = order.items[0]?.ticket.event;

    if (!event) {
      return NextResponse.json(
        {
          success: false,
          error: "Event information could not be found.",
        },
        { status: 400 },
      );
    }

    const paymentAccount = await prisma.paymentAccount.findUnique({
      where: {
        userId_provider: {
          userId: event.organizerId,
          provider: "PAYSTACK",
        },
      },
    });

    if (
      !paymentAccount ||
      paymentAccount.status !== "CONNECTED" ||
      !paymentAccount.providerAccountId
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "The event organizer has not connected a Paystack account.",
        },
        { status: 400 },
      );
    }

    if (order.status === "CONFIRMED") {
      return NextResponse.json(
        {
          success: false,
          error: "This order has already been paid.",
        },
        { status: 400 },
      );
    }

    if (order.paymentTransaction) {
      const metadata = order.paymentTransaction.paymentMetadata;

      if (
        metadata &&
        typeof metadata === "object" &&
        "authorization_url" in metadata
      ) {
        return NextResponse.json({
          success: true,
          authorizationUrl: metadata.authorization_url,
          reference: order.paymentTransaction.transactionReference,
        });
      }
    }

    const amountInKobo = order.totalAmount.mul(100).toFixed(0);

    const reference = order.reference;

    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!user?.email) {
      return NextResponse.json(
        {
          success: false,
          error: "Your account does not have an email address.",
        },
        { status: 400 },
      );
    }

    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: user.email,
          amount: amountInKobo,
          currency: "NGN",
          reference,

          callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/events/payment/callback`,

          subaccount: paymentAccount.providerAccountId,

          bearer: "account",

          metadata: {
            orderId: order.id,
            userId: user.id,
            eventId: event.id,

            custom_fields: [
              {
                display_name: "Customer",
                variable_name: "customer",
                value: `${user.firstName} ${user.lastName}`,
              },
              {
                display_name: "Order Reference",
                variable_name: "order_reference",
                value: order.reference,
              },
            ],
          },
        }),
      },
    );

    const paystackData = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackData.status) {
      console.error("Paystack initialization failed:", paystackData);

      return NextResponse.json(
        {
          success: false,
          error: paystackData.message ?? "Unable to initialize payment.",
        },
        { status: 400 },
      );
    }

    const {
      authorization_url,
      access_code,
      reference: paystackReference,
    } = paystackData.data;

    const paymentTransaction = await prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        provider: "PAYSTACK",
        transactionReference: paystackReference,
        amount: order.totalAmount,
        currency: "NGN",
        status: "PENDING",

        paymentMetadata: {
          authorization_url,
          access_code,
        },
      },
    });

    return NextResponse.json({
      success: true,
      authorizationUrl: authorization_url,
      accessCode: access_code,
      reference: paymentTransaction.transactionReference,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to initialize payment.",
      },
      { status: 500 },
    );
  }
}
