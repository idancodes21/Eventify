"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { setInterest } from "@/lib/interest/actions";

interface InterestButtonProps {
  eventId: string;
  initialInterested: boolean;
  className?: string;
}

export default function InterestButton({
  eventId,
  initialInterested,
  className = "h-9 w-9",
}: InterestButtonProps) {
  const router = useRouter();
  const [interested, setInterested] = useState(initialInterested);
  const [isPending, startTransition] = useTransition();

  function handleClick(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

    const next = !interested;

    setInterested(next);

    startTransition(async () => {
      const result = await setInterest(eventId, next);

      if (!result.success) {
        setInterested(!next);

        if (result.error === "UNAUTHENTICATED") {
          toast.info("Log in to save events you are interested in.");
          router.push("/login");
        } else {
          toast.error(result.error);
        }

        return;
      }

      // Refresh server data so counts and the Interested page stay correct.
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={interested}
      aria-label={interested ? "Remove from interested" : "I'm interested"}
      className={`flex items-center justify-center rounded-full border border-slate-200 bg-white/90 transition hover:bg-white disabled:opacity-70 ${className}`}
    >
      <Star
        className={`h-4 w-4 ${
          interested ? "fill-yellow-400 text-yellow-500" : "text-slate-700"
        }`}
      />
    </button>
  );
}
