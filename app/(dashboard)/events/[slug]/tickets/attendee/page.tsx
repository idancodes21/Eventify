import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";

import AttendeeDetails from "@/components/AttendeeDetails";

interface AttendeePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function AttendeePage({
  params,
}: AttendeePageProps) {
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
      sessions: {
        orderBy: {
          startDate: "asc",
        },
        take: 1,
        select: {
          startDate: true,
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <AttendeeDetails
      event={{
        id: event.id,
        slug: event.slug,
        title: event.title,
        session: event.sessions[0] ?? null,
      }}
      user={{
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone ?? "",
      }}
    />
  );
}