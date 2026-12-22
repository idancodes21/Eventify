import { redirect } from "next/navigation";

import { auth } from "@/auth";
import PasswordForm from "@/components/settings/PasswordForm";

export default async function PasswordSettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return <PasswordForm />;
}
