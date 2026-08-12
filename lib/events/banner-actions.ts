"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import cloudinary from "@/lib/cloudinary";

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

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "eventify/events",
            public_id: `${eventId}-banner`,
            resource_type: "image",
            overwrite: true,
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }

            if (!result) {
              reject(new Error("Cloudinary upload failed."));
              return;
            }

            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          },
        )
        .end(buffer);
    });

    await prisma.event.update({
      where: {
        id: eventId,
      },
      data: {
        bannerUrl: result.secure_url,
      },
    });

    return {
      success: true,
      url: result.secure_url,
    };
  } catch (error) {
    console.error("Cloudinary banner upload error:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to upload banner.",
    };
  }
}