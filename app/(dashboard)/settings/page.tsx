import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import ProfileForm from "@/components/settings/ProfileForm";

export default async function SettingsPage() {
  const session = await auth();

  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      firstName: true,
      lastName: true,
      username: true,
      website: true,
      phone: true,
      location: true,
      headline: true,
      bio: true,
      twitter: true,
      instagram: true,
      linkedin: true,
      avatarUrl: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <ProfileForm
      user={{
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        website: user.website ?? "",
        phone: user.phone ?? "",
        location: user.location ?? "",
        headline: user.headline ?? "",
        bio: user.bio ?? "",
        twitter: user.twitter ?? "",
        instagram: user.instagram ?? "",
        linkedin: user.linkedin ?? "",
        avatarUrl: user.avatarUrl,
      }}
    />
  );
}