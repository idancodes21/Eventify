import { prisma } from "@/lib/prisma";
import EventEditForm from "@/components/EventEditForm";

export default async function CreateEventPage() {
  const [categories] = await Promise.all([
    prisma.category.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  return (
    <EventEditForm
      categories={categories}
    />
  );
}