"use client";

import { useState } from "react";
import LocationSearch, {
  type LocationResult,
} from "@/components/LocationSearch";

export default function TestLocationPage() {
  const [location, setLocation] = useState<LocationResult | null>(null);

  return (
    <main className="mx-auto max-w-xl p-10">
      <h1 className="mb-6 text-2xl font-bold">
        Test Location Search
      </h1>

      <LocationSearch
        value={location}
        onChange={setLocation}
      />

      {location && (
        <pre className="mt-8 rounded-md bg-gray-100 p-4 text-sm">
          {JSON.stringify(location, null, 2)}
        </pre>
      )}
    </main>
  );
}