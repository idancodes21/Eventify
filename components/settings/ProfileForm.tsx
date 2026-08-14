"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { updateProfile } from "@/lib/settings/profile-actions";
import { toast } from "sonner";

interface ProfileFormProps {
  user: {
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
    avatarUrl: string | null;
  };
}

type ProfileFormValues = {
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
};

export default function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();

  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ProfileFormValues>({
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      website: user.website,
      phone: user.phone,
      location: user.location,
      headline: user.headline,
      bio: user.bio,
      twitter: user.twitter,
      instagram: user.instagram,
      linkedin: user.linkedin,
    },
  });

  async function onSubmit(values: ProfileFormValues) {
    setServerError("");
    setSuccessMessage("");

    const result = await updateProfile(values);

    if (!result.success) {
      toast.error("Failed to update profile.")
      return;
    }

    toast.success("Profile Updated Successfully!")

    router.refresh();
  }

  return (
    <div className="w-full max-w-3xl px-6 py-8 md:px-10">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Account Information
        </h2>
      </div>

      {/* Profile Photo */}
      <section className="mt-8">
        <h3 className="text-base font-semibold text-slate-900">
          Profile Photo
        </h3>

        <div className="mt-4">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-slate-200">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl font-semibold text-slate-500">
                {user.firstName.charAt(0)}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Profile Information */}
      <section className="mt-10">
        <h3 className="text-base font-semibold text-slate-900">
          Profile Information
        </h3>

        <div className="mt-5 space-y-5">
          <div>
            <Label>First Name</Label>

            <Input
              {...register("firstName")}
              placeholder="Enter first name"
              className="mt-2"
            />
          </div>

          <div>
            <Label>Last Name</Label>

            <Input
              {...register("lastName")}
              placeholder="Enter last name"
              className="mt-2"
            />
          </div>

          <div>
            <Label>Username</Label>

            <Input
              {...register("username")}
              placeholder="Enter username"
              className="mt-2"
            />
          </div>

          <div>
            <Label>Headline</Label>

            <Input
              {...register("headline")}
              placeholder="e.g. Event organizer"
              className="mt-2"
            />
          </div>

          <div>
            <Label>Website</Label>

            <Input
              {...register("website")}
              placeholder="https://example.com"
              className="mt-2"
            />
          </div>

          <div>
            <Label>Location</Label>

            <Input
              {...register("location")}
              placeholder="e.g. Nsukka, Enugu"
              className="mt-2"
            />
          </div>

          <div>
            <Label>Bio</Label>

            <textarea
              {...register("bio")}
              placeholder="Tell people a little about yourself"
              className="mt-2 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
            />
          </div>
        </div>
      </section>

      {/* Contact Details */}
      <section className="mt-10">
        <h3 className="text-base font-semibold text-slate-900">
          Contact Details
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          These details may be used to contact you about your events.
        </p>

        <div className="mt-5 space-y-5">
          <div>
            <Label>Phone Number</Label>

            <Input
              {...register("phone")}
              placeholder="Enter phone number"
              className="mt-2"
            />
          </div>
        </div>
      </section>

      {/* Social Links */}
      <section className="mt-10">
        <h3 className="text-base font-semibold text-slate-900">Social Links</h3>

        <div className="mt-5 space-y-5">
          <div>
            <Label>Twitter</Label>

            <Input
              {...register("twitter")}
              placeholder="Twitter profile URL"
              className="mt-2"
            />
          </div>

          <div>
            <Label>Instagram</Label>

            <Input
              {...register("instagram")}
              placeholder="Instagram profile URL"
              className="mt-2"
            />
          </div>

          <div>
            <Label>LinkedIn</Label>

            <Input
              {...register("linkedin")}
              placeholder="LinkedIn profile URL"
              className="mt-2"
            />
          </div>
        </div>
      </section>

      {/* Messages */}
      {serverError && (
        <p className="mt-5 text-sm text-red-600">{serverError}</p>
      )}

      {successMessage && (
        <p className="mt-5 text-sm text-green-600">{successMessage}</p>
      )}

      {/* Save */}
      <div className="mt-8">
        <Button
          type="button"
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="rounded-sm bg-slate-900 px-7 text-xs hover:bg-slate-800"
        >
          {isSubmitting ? "Saving..." : "Save My Profile"}
        </Button>
      </div>
    </div>
  );
}
