"use client";

import { useFieldArray, useForm, Controller } from "react-hook-form";
import {
  ArrowLeft,
  Plus,
  Ticket as TicketIcon,
  CircleDollarSign,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { Stepper } from "@/components/EventStepper";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { saveEventTickets } from "@/lib/events/ticket-action";
import { zodResolver } from "@hookform/resolvers/zod";
import { ticketingSchema } from "@/lib/ticketingSchema";

type TicketingFormValues = {
  eventType: "ticketed" | "free";
  tickets: {
    name: string;
    price: string;
    quantity: string;
  }[];
};

interface TicketingFormProps {
  eventId: string;
  title: string;
  location: string;
  time: string;
}

export default function TicketingForm({
  eventId,
  title,
  location,
  time,
}: TicketingFormProps) {
  const router = useRouter();

  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<TicketingFormValues>({
    resolver: zodResolver(ticketingSchema),

    defaultValues: {
      eventType: "ticketed",
      tickets: [
        {
          name: "",
          price: "",
          quantity: "",
        },
      ],
    },
  });

  const { fields, append } = useFieldArray({
    control,
    name: "tickets",
  });

  const eventType = watch("eventType");

  function handleBack() {
    router.push(`/create-event/${eventId}/banner`);
  }

  async function handleFormSubmit(values: TicketingFormValues) {
    const result = await saveEventTickets(eventId, values);

    if (!result.success) {
      console.error("Failed to save tickets:", result.error);
      return;
    }

    if (values.eventType === "free") {
      router.push(`/create-event/${eventId}/review`);
      return;
    }

    router.push(`/create-event/${eventId}/payment`);
  }

  return (
    <div className="min-h-screen bg-white px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Event Header */}
        <div className="mb-5 flex items-start gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="mt-1 text-slate-700 hover:text-slate-950"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-900">{title}</h1>

            <p className="text-sm text-slate-800">{location}</p>

            <p className="text-sm text-slate-800">{time}</p>
          </div>
        </div>

        {/* Stepper */}
        <div className="mb-14 overflow-x-auto">
          <Stepper
            steps={["Edit", "Banner", "Ticketing", "Payment", "Review"]}
            currentStep={2}
          />
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="max-w-4xl">
          {/* EVENT TYPE */}
          <section className="mb-10">
            <h2 className="mb-4 text-lg font-medium text-slate-900 sm:text-xl">
              What type of event are you running?
            </h2>

            <Controller
              name="eventType"
              control={control}
              render={({ field }) => (
                <div className="grid max-w-[520px] grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Ticketed Event */}
                  <button
                    type="button"
                    onClick={() => field.onChange("ticketed")}
                    className={`flex h-[98px] flex-col items-center justify-center rounded-md border text-center transition ${
                      field.value === "ticketed"
                        ? "border-slate-900 bg-slate-50"
                        : "border-slate-300 hover:border-slate-500"
                    }`}
                  >
                    <TicketIcon className="mb-2 h-8 w-8 text-slate-800" />

                    <span className="text-xs font-medium text-slate-900">
                      Ticketed Event
                    </span>

                    <span className="mt-1 text-[10px] text-slate-500">
                      My event requires tickets for entry
                    </span>
                  </button>

                  {/* Free Event */}
                  <button
                    type="button"
                    onClick={() => field.onChange("free")}
                    className={`flex h-[98px] flex-col items-center justify-center rounded-md border text-center transition ${
                      field.value === "free"
                        ? "border-slate-900 bg-slate-50"
                        : "border-slate-300 hover:border-slate-500"
                    }`}
                  >
                    <CircleDollarSign className="mb-2 h-8 w-8 text-slate-800" />

                    <span className="text-xs font-medium text-slate-900">
                      Free Event
                    </span>

                    <span className="mt-1 text-[10px] text-slate-500">
                      I'm running a free event
                    </span>
                  </button>
                </div>
              )}
            />
          </section>

          {/* TICKETS */}
          <section className="mb-16">
            <h2 className="mb-5 text-lg font-medium text-slate-900 sm:text-xl">
              What tickets are you selling?
            </h2>

            <div className="space-y-5">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex flex-col gap-4 sm:flex-row sm:items-end"
                >
                  {/* Ticket Name */}
                  <div className="w-full sm:max-w-[265px]">
                    <Label className="mb-2 block text-xs font-medium text-slate-800">
                      Ticket Name
                    </Label>

                    <Input
                      {...register(`tickets.${index}.name`)}
                      placeholder="Ticket Name e.g. General Admission"
                      className="h-7 text-xs"
                    />

                    {errors.tickets?.[index]?.name && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.tickets[index]?.name?.message}
                      </p>
                    )}
                  </div>

                  {/* Ticket Price */}
                  <div className="w-full sm:max-w-[145px]">
                    <Label className="mb-2 block text-xs font-medium text-slate-800">
                      Ticket Price
                    </Label>

                    <div className="flex">
                      <div className="flex h-7 w-7 items-center justify-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 text-xs text-slate-600">
                        ₦
                      </div>

                      <Input
                        {...register(`tickets.${index}.price`)}
                        type="number"
                        min="0"
                        step="0.01"
                        disabled={eventType === "free"}
                        placeholder="0.00"
                        className="h-7 rounded-l-none text-xs"
                      />
                    </div>

                    {errors.tickets?.[index]?.price && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.tickets[index]?.price?.message}
                      </p>
                    )}
                  </div>

                  {/* Ticket Quantity */}
                  <div className="w-full sm:max-w-[120px]">
                    <Label className="mb-2 block text-xs font-medium text-slate-800">
                      Quantity
                    </Label>

                    <Input
                      {...register(`tickets.${index}.quantity`)}
                      type="number"
                      min="1"
                      step="1"
                      disabled={eventType === "free"}
                      placeholder="100"
                      className="h-7 text-xs"
                    />

                    {errors.tickets?.[index]?.quantity && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.tickets[index]?.quantity?.message}
                      </p>
                    )}
                  </div>

                  {/* Add Ticket */}
                  {index === fields.length - 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        append({
                          name: "",
                          price: "",
                          quantity: "",
                        })
                      }
                      className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-700 hover:bg-slate-100"
                      aria-label="Add ticket"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* ACTIONS */}
          <div className="flex items-center justify-end gap-5 pb-8">
            <button
              type="button"
              onClick={handleBack}
              className="text-xs font-medium text-slate-900 hover:underline"
            >
              Go back
            </button>

            <Button
              type="submit"
              className="rounded-sm bg-slate-900 px-7 text-xs hover:bg-slate-800"
            >
              Save & Continue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
