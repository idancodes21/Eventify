import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import PaymentSetupForm from "@/components/PaymentSetupForm";

interface PaymentPageProps {
  params: Promise<{
    eventId: string;
  }>;
}

export default async function PaymentPage({
  params,
}: PaymentPageProps) {
  const { eventId } = await params;

  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
      organizerId: session.user.id,
    },
    include: {
      venue: true,
      sessions: {
        orderBy: {
          startDate: "asc",
        },
        take: 1,
      },
    },
  });

  if (!event) {
    notFound();
  }

  const sessionData = event.sessions[0];

  const formattedDate = sessionData
    ? new Date(sessionData.startDate).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const paystackAccount = await prisma.paymentAccount.findUnique({
    where: {
      userId_provider: {
        userId: session.user.id,
        provider: "PAYSTACK",
      },
    },
  });

  return (
    <PaymentSetupForm
      eventId={event.id}
      title={event.title}
      location={event.venue.address}
      date={formattedDate}
      eventType={event.type}
      paystackConnected={paystackAccount?.status === "CONNECTED"}
    />
  );
}