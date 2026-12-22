"use server";

import bcrypt from "bcryptjs";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema } from "../validations/change-password"; 

export async function changePassword(input: unknown) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return { success: false as const, error: "You must be logged in." };
    }

    const parsed = changePasswordSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false as const,
        error: parsed.error.issues[0]?.message ?? "Please check your details.",
      };
    }

    const { currentPassword, newPassword } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      return { success: false as const, error: "Account not found." };
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!passwordMatches) {
      return { success: false as const, error: "Incorrect password." };
    }

    // Same cost as signup, so every password in the database is equally strong.
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { success: true as const };
  } catch (error) {
    console.error("Change password error:", error);

    return {
      success: false as const,
      error: "Could not change your password. Please try again.",
    };
  }
}
