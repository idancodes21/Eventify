import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  const categories = [
    {
      name: "Entertainment",
      slug: "entertainment",
    },
    {
      name: "Educational & Business",
      slug: "educational-business",
    },
    {
      name: "Culture & Arts",
      slug: "culture-arts",
    },
    {
      name: "Sports & Fitness",
      slug: "sports-fitness",
    },
    {
      name: "Technology & Innovation",
      slug: "technology-innovation",
    },
    {
      name: "Travel & Adventure",
      slug: "travel-adventure",
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {},
      create: category,
    });
  }

  console.log(`✅ Seeded ${categories.length} categories`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });