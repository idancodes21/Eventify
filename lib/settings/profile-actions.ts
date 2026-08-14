"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface UpdateProfileValues {
  firstName: string;
  lastName: string;
  username: string;
  website: string;
  phone: string;
  location: string;
  headline: string;
  bio: string;
  twitter: string;
  instagram: string;
  linkedin: string;
  avatarUrl?: string | null;
}

export async function updateProfile(values: UpdateProfileValues) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        error: "You must be logged in.",
      };
    }

    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const username = values.username.trim();

    if (!firstName || !lastName || !username) {
      return {
        success: false,
        error: "First name, last name, and username are required.",
      };
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        username,
        NOT: {
          id: userId,
        },
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      return {
        success: false,
        error: "That username is already taken.",
      };
    }

    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        firstName,
        lastName,
        username,
        website: values.website.trim() || null,
        phone: values.phone.trim() || null,
        location: values.location.trim() || null,
        headline: values.headline.trim() || null,
        bio: values.bio.trim() || null,
        twitter: values.twitter.trim() || null,
        instagram: values.instagram.trim() || null,
        linkedin: values.linkedin.trim() || null,
        avatarUrl: values.avatarUrl || null,
      },
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Update profile error:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to update profile.",
    };
  }
}