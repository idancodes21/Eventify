import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import OrderSummary from "@/components/OrderSummary";

interface OrderSummaryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function OrderSummaryPage({
  params,
}: OrderSummaryPageProps) {
  const { slug } = await params;

  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const event = await prisma.event.findUnique({
    where: {
      slug,
    },
    select: {
      id: true,
      slug: true,
      title: true,
      bannerUrl: true,

      venue: {
        select: {
          name: true,
          city: true,
          address: true,
        },
      },

      sessions: {
        orderBy: {
          startDate: "asc",
        },
        take: 1,
        select: {
          startDate: true,
          endDate: true,
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <OrderSummary
      event={event}
    />
  );
}