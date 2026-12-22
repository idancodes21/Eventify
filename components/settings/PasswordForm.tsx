"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FieldError from "../FieldError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword } from "@/lib/settings/password-actions";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validations/change-password";

export default function PasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onSubmit(values: ChangePasswordValues) {
    const result = await changePassword(values);

    if (!result.success) {
      // Show the problem next to the field it belongs to.
      setError(
        result.error === "Incorrect password." ? "currentPassword" : "root",
        { message: result.error },
      );
      return;
    }

    toast.success("Password updated.");
    reset();
  }

  return (
    <div className="w-full max-w-3xl px-6 py-8 md:px-10">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Change Password
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose a strong password you do not use anywhere else.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-8 max-w-md space-y-5"
      >
        <div>
          <Label htmlFor="currentPassword">Current password</Label>
          <Input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.currentPassword}
            className="mt-2"
            {...register("currentPassword")}
          />
          <FieldError message={errors.currentPassword?.message} />
        </div>

        <div>
          <Label htmlFor="newPassword">New password</Label>
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.newPassword}
            className="mt-2"
            {...register("newPassword")}
          />
          <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
          <FieldError message={errors.newPassword?.message} />
        </div>

        <div>
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            className="mt-2"
            {...register("confirmPassword")}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>

        <FieldError message={errors.root?.message} />

        <Button
          type="submit"
          disabled={isSubmitting}
          className="rounded-sm bg-slate-900 px-7 text-xs hover:bg-slate-800"
        >
          {isSubmitting ? "Saving..." : "Change Password"}
        </Button>
      </form>
    </div>
  );
}
