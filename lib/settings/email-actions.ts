"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { changeEmailSchema } from "../validations/change-email"; 

const EMAIL_TAKEN = "An account with this email already exists.";

export async function changeEmail(input: unknown) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return { success: false as const, error: "You must be logged in." };
    }

    const parsed = changeEmailSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false as const,
        error: parsed.error.issues[0]?.message ?? "Please check your details.",
      };
    }

    const { newEmail, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, password: true },
    });

    if (!user) {
      return { success: false as const, error: "Account not found." };
    }

    // Confirm the password first, so a stolen session cannot be used
    // to probe which emails are registered.
    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return { success: false as const, error: "Incorrect password." };
    }

    if (newEmail === user.email) {
      return {
        success: false as const,
        error: "This is already your email address.",
      };
    }

    const existing = await prisma.user.findUnique({
      where: { email: newEmail },
      select: { id: true },
    });

    if (existing) {
      return { success: false as const, error: EMAIL_TAKEN };
    }

    try {
      await prisma.user.update({
        where: { id: userId },
        data: { email: newEmail },
      });
    } catch (error) {
      // Someone else took the address between our check and the update.
      if ((error as { code?: string }).code === "P2002") {
        return { success: false as const, error: EMAIL_TAKEN };
      }

      throw error;
    }

    revalidatePath("/settings/email");

    return { success: true as const, email: newEmail };
  } catch (error) {
    console.error("Change email error:", error);

    return {
      success: false as const,
      error: "Could not change your email. Please try again.",
    };
  }
}
