"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changeEmail } from "@/lib/settings/email-actions";
import {
  changeEmailSchema,
  type ChangeEmailValues,
} from "@/lib/validations/change-email";

interface EmailFormProps {
  currentEmail: string;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

export default function EmailForm({ currentEmail }: EmailFormProps) {
  const router = useRouter();
  const { update } = useSession();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangeEmailValues>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: { newEmail: "", password: "" },
  });

  async function onSubmit(values: ChangeEmailValues) {
    const result = await changeEmail(values);

    if (!result.success) {
      // Show the problem next to the field it belongs to.
      const field = result.error === "Incorrect password." ? "password" : "newEmail";
      setError(field, { message: result.error });
      return;
    }

    // Ask NextAuth to reload the email from the database for this session.
    await update();

    toast.success("Email address updated.");
    reset();
    router.refresh();
  }

  return (
    <div className="w-full max-w-3xl px-6 py-8 md:px-10">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-semibold text-slate-900">Change Email</h2>
        <p className="mt-1 text-sm text-slate-500">
          This is the email you use to log in.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 max-w-md space-y-5">
        <div>
          <Label htmlFor="currentEmail">Current email</Label>
          <Input
            id="currentEmail"
            value={currentEmail}
            readOnly
            disabled
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="newEmail">New email</Label>
          <Input
            id="newEmail"
            type="email"
            autoComplete="email"
            placeholder="Enter your new email"
            aria-invalid={!!errors.newEmail}
            className="mt-2"
            {...register("newEmail")}
          />
          <FieldError message={errors.newEmail?.message} />
        </div>

        <div>
          <Label htmlFor="password">Current password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Confirm with your password"
            aria-invalid={!!errors.password}
            className="mt-2"
            {...register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="rounded-sm bg-slate-900 px-7 text-xs hover:bg-slate-800"
        >
          {isSubmitting ? "Saving..." : "Change Email"}
        </Button>
      </form>
    </div>
  );
}
