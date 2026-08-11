import { Stepper } from "@/components/EventStepper";

interface BannerPageProps {
  params: Promise<{
    eventId: string;
  }>;
}

export default async function BannerPage({
  params,
}: BannerPageProps) {
  const { eventId } = await params;

  return (
    <div className="min-h-screen bg-white px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Create a New Event
          </h1>
        </div>

        <div className="mb-10 overflow-x-auto sm:mb-16">
          <Stepper
            steps={["Edit", "Banner", "Ticketing", "Review"]}
            currentStep={1}
          />
        </div>

        <div className="mx-auto max-w-4xl">
          <h2 className="mb-6 text-xl font-semibold text-slate-900">
            Event Banner
          </h2>

          <p className="text-slate-600">
            Event ID: {eventId}
          </p>
        </div>
      </div>
    </div>
  );
}