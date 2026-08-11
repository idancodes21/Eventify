"use server";

import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function uploadEventBanner(
  eventId: string,
  formData: FormData,
) {
  try {
    const session = await auth();

    const userId = session?.user?.id;

    if (!userId) {
      return {
        success: false,
        error: "You must be logged in.",
      };
    }

    const file = formData.get("banner");

    if (!(file instanceof File)) {
      return {
        success: false,
        error: "Please select a banner image.",
      };
    }

    if (!file.type.startsWith("image/")) {
      return {
        success: false,
        error: "Please upload an image file.",
      };
    }

    if (file.size > 5 * 1024 * 1024) {
      return {
        success: false,
        error: "Image must be less than 5MB.",
      };
    }

    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        organizerId: userId,
      },
      select: {
        id: true,
      },
    });

    if (!event) {
      return {
        success: false,
        error: "Event not found.",
      };
    }

    const extension = file.name.split(".").pop() || "jpg";

    const filename = `events/${eventId}/banner-${Date.now()}.${extension}`;

    const blob = await put(filename, file, {
  access: "public",
  oidcToken: process.env.VERCEL_OIDC_TOKEN,
  storeId: process.env.BLOB_STORE_ID,
});

    await prisma.event.update({
      where: {
        id: eventId,
      },
      data: {
        bannerUrl: blob.url,
      },
    });

    return {
      success: true,
      url: blob.url,
    };
  } catch (error) {
    console.error("Banner upload error:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : String(error),
    };
  }
}