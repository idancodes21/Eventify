"use client";

import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Calendar, Clock, Plus } from "lucide-react";

import { Stepper } from "@/components/EventStepper";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

import {
  eventEditSchema,
  type EventEditFormValues,
} from "@/lib/eventEditSchema";
import LocationSearch from "./LocationSearch";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createEventDraft } from "@/lib/events/actions"; 

interface EventEditFormProps {
  categories: {
    id: string;
    name: string;
  }[];

  onBack?: () => void;
}

export default function EventEditForm({
  categories,
  onBack,
}: EventEditFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<EventEditFormValues>({
    resolver: zodResolver(eventEditSchema),
    defaultValues: {
      title: "",
      categoryId: "",
      eventType: "single",
      location: undefined,
      description: "",
      sessions: [
        {
          startDate: "",
          startTime: "",
          endTime: "",
        },
      ],
    },
  });

  const { fields, append } = useFieldArray({
    control,
    name: "sessions",
  });

  const eventType = watch("eventType");
  const router = useRouter();

async function handleFormSubmit(values: EventEditFormValues) {
  const result = await createEventDraft(values);

  if (!result.success) {
    toast.error(result.error);
    return;
  }

  router.push(`/create-event/${result.eventId}/banner`);
}

  return (
    <div className="min-h-screen bg-white px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4 sm:mb-8 sm:gap-6">
          <button
            type="button"
            onClick={onBack}
            className="shrink-0 text-slate-700 hover:text-slate-950"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Create a New Event
          </h1>
        </div>

        {/* Stepper */}
        <div className="mb-10 overflow-x-auto sm:mb-16">
          <Stepper
            steps={["Edit", "Banner", "Ticketing", "Review"]}
            currentStep={0}
          />
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="mx-auto max-w-4xl"
        >
          {/* EVENT DETAILS */}
          <section className="mb-10">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 sm:mb-5 sm:text-xl">
              Event Details
            </h2>

            <div className="space-y-5">
              <FormRow
                label="Event Title"
                required
                error={errors.title?.message}
              >
                <Input
                  {...register("title")}
                  placeholder="Enter the name of your event"
                />
              </FormRow>

              <FormRow
                label="Event Category"
                required
                error={errors.categoryId?.message}
              >
                <Controller
                  name="categoryId"
                  control={control}
                  render={({ field }) => {
                    const selectedCategory = categories.find(
                      (category) => category.id === field.value,
                    );

                    return (
                      <Select
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Please select one">
                            {selectedCategory?.name}
                          </SelectValue>
                        </SelectTrigger>

                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
              </FormRow>
            </div>
          </section>

          {/* DATE & TIME */}
          <section className="mb-10">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 sm:mb-5 sm:text-xl">
              Date & Time
            </h2>

            <div className="space-y-6">
              <FormRow label="Event Type" required>
                <Controller
                  name="eventType"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                      className="flex flex-wrap gap-6 sm:gap-8"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="single" id="single" />
                        <Label htmlFor="single">Single Event</Label>
                      </div>

                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="recurring" id="recurring" />
                        <Label htmlFor="recurring">Recurring Event</Label>
                      </div>
                    </RadioGroup>
                  )}
                />
              </FormRow>

              {/* Sessions */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[180px_1fr]">
                <div className="text-sm font-medium text-slate-800 sm:pt-2 sm:text-right">
                  Session(s)
                  <span className="ml-1 text-red-500">*</span>
                </div>

                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end lg:flex-nowrap"
                    >
                      {/* Start Date */}
                      <div className="flex-1 min-w-[160px]">
                        <label className="mb-2 block text-sm text-slate-700">
                          Start Date
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <div className="absolute left-0 top-0 flex h-full w-9 items-center justify-center rounded-l-md border-r border-slate-300 bg-slate-50">
                            <Calendar className="h-4 w-4 text-slate-500" />
                          </div>

                          <Input
                            type="date"
                            {...register(`sessions.${index}.startDate`)}
                            className="pl-11"
                          />
                        </div>

                        {errors.sessions?.[index]?.startDate && (
                          <p className="mt-1 text-xs text-red-500">
                            {errors.sessions[index]?.startDate?.message}
                          </p>
                        )}
                      </div>

                      {/* Start Time */}
                      <div className="flex-1 min-w-[160px]">
                        <label className="mb-2 block text-sm text-slate-700">
                          Start Time
                          <span className="ml-1 text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <div className="absolute left-0 top-0 flex h-full w-9 items-center justify-center rounded-l-md border-r border-slate-300 bg-slate-50">
                            <Clock className="h-4 w-4 text-slate-500" />
                          </div>

                          <Input
                            type="time"
                            className="pl-11"
                            {...register(`sessions.${index}.startTime`)}
                          />
                        </div>

                        {errors.sessions?.[index]?.startTime && (
                          <p className="mt-1 text-xs text-red-500">
                            {errors.sessions[index]?.startTime?.message}
                          </p>
                        )}
                      </div>

                      {/* End Time */}
                      <div className="flex-1 min-w-[160px]">
                        <label className="mb-2 block text-sm text-slate-700">
                          End Time
                        </label>

                        <div className="relative">
                          <div className="absolute left-0 top-0 flex h-full w-9 items-center justify-center rounded-l-md border-r border-slate-300 bg-slate-50">
                            <Clock className="h-4 w-4 text-slate-500" />
                          </div>

                          <Input
                            type="time"
                            className="pl-11"
                            {...register(`sessions.${index}.endTime`)}
                          />
                        </div>
                      </div>

                      {/* Add Session */}
                      {index === fields.length - 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            append({
                              startDate: "",
                              startTime: "",
                              endTime: "",
                            })
                          }
                          className="flex h-9 w-9 shrink-0 items-center justify-center self-start rounded-full border border-slate-700 hover:bg-slate-100 sm:self-end sm:mb-0"
                          aria-label="Add session"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* LOCATION */}
          <section className="mb-10">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 sm:mb-5 sm:text-xl">
              Location
            </h2>

            <FormRow label="Where will your event take place?" required>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <LocationSearch
                    value={field.value ?? null}
                    onChange={field.onChange}
                  />
                )}
              />
            </FormRow>
          </section>

          {/* ADDITIONAL INFORMATION */}
          <section className="mb-12">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 sm:mb-5 sm:text-xl">
              Additional Information
            </h2>

            <FormRow
              label="Event Description"
              required
              error={errors.description?.message}
            >
              <Textarea
                {...register("description")}
                rows={7}
                placeholder="Describe what's special about your event & other important details."
              />
            </FormRow>
          </section>

          {/* SUBMIT */}
          <div className="flex justify-center pb-8 sm:justify-end">
            <Button
              type="submit"
              className="w-full min-w-[155px] bg-slate-900 hover:bg-slate-800 sm:w-auto"
            >
              Save & Continue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormRow({
  label,
  required,
  error,
  children,
}: {
  label: React.ReactNode;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[180px_1fr] sm:gap-4">
      <label className="text-sm text-slate-800 sm:pt-2 sm:text-right">
        {label}

        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div>
        {children}

        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      </div>
    </div>
  );
}
