"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const eventIdSchema = z.guid();

export async function setInterest(eventId: string, interested: boolean) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return { success: false as const, error: "UNAUTHENTICATED" };
    }

    if (!eventIdSchema.safeParse(eventId).success) {
      return { success: false as const, error: "Event not found." };
    }

    const event = await prisma.event.findFirst({
      where: { id: eventId, status: "PUBLISHED", isPublic: true },
      select: { id: true },
    });

    if (!event) {
      return { success: false as const, error: "Event not found." };
    }

    if (interested) {
      await prisma.savedEvent.upsert({
        where: { userId_eventId: { userId, eventId } },
        create: { userId, eventId },
        update: {},
      });
    } else {
      await prisma.savedEvent.deleteMany({ where: { userId, eventId } });
    }

    const count = await prisma.savedEvent.count({ where: { eventId } });

    revalidatePath("/interested");

    return { success: true as const, interested, count };
  } catch (error) {
    console.error("Set interest error:", error);

    return {
      success: false as const,
      error: "Something went wrong. Please try again.",
    };
  }
}
