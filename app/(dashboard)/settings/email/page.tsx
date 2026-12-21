import { redirect } from "next/navigation";

import { auth } from "@/auth";
import EmailForm from "@/components/settings/EmailForm";
import { prisma } from "@/lib/prisma";

export default async function EmailSettingsPage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  // Read the email from the database, not the session, so it is never stale.
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  });

  if (!user) {
    redirect("/login");
  }

  return <EmailForm currentEmail={user.email} />;
}
