"use server";

import { prisma } from "@/lib/prisma";
import { contactSchema } from "../validations/contact";

export async function sendContactMessage(input: unknown) {
  try {
    const parsed = contactSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Please check your details.",
      };
    }

    const { name, email, subject, message, website } = parsed.data;

    if (website) {
      return { success: true };
    }

    await prisma.contactMessage.create({
      data: { name, email, subject, message },
    });

    return { success: true };
  } catch (error) {
    console.error("Contact message error:", error);

    return {
      success: false,
      error: "We could not send your message. Please try again.",
    };
  }
}
