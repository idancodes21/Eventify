"use client";

import { useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import { Stepper } from "@/components/EventStepper";
import { Button } from "@/components/ui/button";

import { uploadEventBanner } from "@/lib/events/banner-actions"; 

interface BannerFormProps {
  eventId: string;
  title: string;
  location: string;
  session?: {
    startDate: Date;
  } | null;
}

export default function BannerForm({
  eventId,
  title,
  location,
  session,
}: BannerFormProps) {
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const selectedFile = event.target.files?.[0];

    setError("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    // Basic client-side validation
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setFile(null);
      setError("Please select a JPG, PNG, or GIF image.");
      return;
    }

    setFile(selectedFile);
  }

  function handleBack() {
    router.push(`/create-event/${eventId}`);
  }

  async function handleSubmit() {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    try {
      setIsUploading(true);
      setError("");

      const formData = new FormData();

      formData.append("banner", file);

      const result = await uploadEventBanner(
        eventId,
        formData,
      );

      if (!result.success) {
        setError(
          result.error ||
            "Failed to upload banner. Please try again.",
        );

        return;
      }

      console.log("Uploaded banner:", result.url);

      router.push(
        `/create-event/${eventId}/ticketing`,
      );
    } catch (error) {
      console.error("Banner upload failed:", error);

      setError(
        "Failed to upload banner. Please try again.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  const formattedDate = session
    ? new Date(session.startDate).toLocaleDateString(
        "en-US",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        },
      )
    : "";

  return (
    <div className="min-h-screen bg-white px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* Event Header */}
        <div className="mb-5 flex items-start gap-4">
          <button
            type="button"
            onClick={handleBack}
            disabled={isUploading}
            className="mt-1 text-slate-700 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {title}
            </h1>

            <p className="text-sm text-slate-800">
              {location}
            </p>

            <p className="text-sm text-slate-800">
              {formattedDate}
            </p>
          </div>
        </div>

        {/* Stepper */}
        <div className="mb-14 overflow-x-auto">
          <Stepper
            steps={[
              "Edit",
              "Banner",
              "Ticketing",
              "Review",
            ]}
            currentStep={1}
          />
        </div>

        {/* Banner Content */}
        <div className="mx-auto max-w-6xl">
          <div className="max-w-[800px]">
            <h2 className="mb-3 text-base font-medium text-slate-900">
              Upload Image
            </h2>

            {/* File Input */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.gif,.png"
                onChange={handleFileChange}
                disabled={isUploading}
                className="block w-full max-w-[275px] cursor-pointer text-xs text-slate-600
                  file:mr-2
                  file:rounded-sm
                  file:border
                  file:border-slate-300
                  file:bg-slate-100
                  file:px-2
                  file:py-1
                  file:text-xs
                  file:font-normal
                  file:text-slate-700
                  hover:file:bg-slate-200
                  disabled:cursor-not-allowed
                  disabled:opacity-50"
              />
            </div>

            {/* Selected File */}
            {file && (
              <p className="mt-2 text-[11px] text-slate-600">
                Selected:{" "}
                <span className="font-medium">
                  {file.name}
                </span>
              </p>
            )}

            {/* Requirements */}
            <p className="mt-2 text-[11px] text-slate-500">
              Feature Image must be at least 1170 pixels
              wide by 504 pixels high.
            </p>

            <p className="text-[11px] text-slate-500">
              Valid file formats: JPG, GIF, PNG.
            </p>

            {/* Error */}
            {error && (
              <p className="mt-2 text-xs text-red-500">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-16 flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={handleBack}
            disabled={isUploading}
            className="text-xs font-medium text-slate-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            Go back to Edit Event
          </button>

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!file || isUploading}
            className="rounded-sm bg-slate-900 px-7 text-xs hover:bg-slate-800"
          >
            {isUploading
              ? "Uploading..."
              : "Save & Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}