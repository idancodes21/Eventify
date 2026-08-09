interface EventCardData {
  id: string;
  slug: string;
  title: string;
  description: string;
  bannerUrl: string;
  capacity: number;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";

  category: {
    name: string;
    icon: string | null;
  };

  venue: {
    name: string;
    city: string;
  };

  nextSession: {
    startDate: string;
    endDate: string;
  } | null;

  startingPrice: number | null;
  interestedCount: number;
}

export const mockEvents: EventCardData[] = [
  {
    id: "d3f1a2b4-1111-4a2b-8c3d-000000000001",
    slug: "tech-innovation-summit-2026",
    title: "Tech Innovation Summit 2026",
    description: "A gathering of industry leaders discussing the future of AI and sustainable tech solutions.",
    bannerUrl: "/events/event1.jpg",
    capacity: 300,
    status: "PUBLISHED",
    category: { name: "Technology", icon: "cpu" },
    venue: { name: "Sofitel Mumbai BKC", city: "Mumbai" },
    nextSession: {
      startDate: "2026-09-16T00:00:00.000Z",
      endDate: "2026-09-16T05:00:00.000Z"
    },
    startingPrice: 1400,
    interestedCount: 24
  },
  {
    id: "d3f1a2b4-1111-4a2b-8c3d-000000000002",
    slug: "sunset-jazz-food-festival",
    title: "Sunset Jazz & Food Festival",
    description: "An evening of live jazz performances accompanied by gourmet food trucks and craft beverages.",
    bannerUrl: "/events/event2.jpg",
    capacity: 500,
    status: "PUBLISHED",
    category: { name: "Music & Dining", icon: "music" },
    venue: { name: "Marine Drive Grounds", city: "Mumbai" },
    nextSession: {
      startDate: "2026-10-04T00:00:00.000Z",
      endDate: "2026-10-04T04:00:00.000Z"
    },
    startingPrice: 100,
    interestedCount: 16
  },
  {
    id: "d3f1a2b4-1111-4a2b-8c3d-000000000003",
    slug: "urban-photography-walk",
    title: "Urban Photography Walk",
    description: "Explore hidden architectural gems in the city center while learning composition techniques from pros.",
    bannerUrl: "/events/event3.jpg",
    capacity: 40,
    status: "PUBLISHED",
    category: { name: "Arts & Culture", icon: "camera" },
    venue: { name: "Kala Ghoda Arts Precinct", city: "Mumbai" },
    nextSession: {
      startDate: "2026-10-22T12:00:00.000Z",
      endDate: "2026-10-22T16:00:00.000Z"
    },
    startingPrice: 500,
    interestedCount: 48
  },
  {
    id: "d3f1a2b4-1111-4a2b-8c3d-000000000004",
    slug: "mindfulness-yoga-workshop",
    title: "Mindfulness & Yoga Workshop",
    description: "A guided half-day retreat focused on stress relief, breathwork, and restorative yoga poses.",
    bannerUrl: "/events/event4.jpg",
    capacity: 60,
    status: "PUBLISHED",
    category: { name: "Health & Wellness", icon: "heart" },
    venue: { name: "Online", city: "Online" },
    nextSession: {
      startDate: "2026-11-05T08:00:00.000Z",
      endDate: "2026-11-05T12:00:00.000Z"
    },
    startingPrice: 0,
    interestedCount: 10
  },
  {
    id: "d3f1a2b4-1111-4a2b-8c3d-000000000005",
    slug: "indie-game-developers-expo",
    title: "Indie Game Developers Expo",
    description: "Play upcoming titles from independent developers and join panels on game design and storytelling.",
    bannerUrl: "/events/event1.jpg",
    capacity: 200,
    status: "PUBLISHED",
    category: { name: "Gaming", icon: "gamepad-2" },
    venue: { name: "Play The Turf", city: "Malad, Mumbai" },
    nextSession: {
      startDate: "2026-12-12T13:00:00.000Z",
      endDate: "2026-12-12T17:00:00.000Z"
    },
    startingPrice: 1500,
    interestedCount: 12
  },
  {
    // deliberately includes edge cases your component must handle
    id: "d3f1a2b4-1111-4a2b-8c3d-000000000006",
    slug: "upcoming-hackathon-tba",
    title: "Upcoming Hackathon (Details TBA)",
    description: "Details being finalized. Check back soon for the schedule and ticket info.",
    bannerUrl: "/events/event2.jpg",
    capacity: 150,
    status: "DRAFT",
    category: { name: "Technology", icon: "cpu" },
    venue: { name: "TBA", city: "Mumbai" },
    nextSession: null,
    startingPrice: null,
    interestedCount: 0
  }
];