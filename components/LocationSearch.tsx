"use client";

import { useState } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export interface LocationResult {
  id?: number | string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface LocationSearchProps {
  value?: LocationResult | null;
  onChange: (location: LocationResult | null) => void;
}

export default function LocationSearch({
  value,
  onChange,
}: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSearch() {
    if (query.trim().length < 3) return;

    setIsLoading(true);

    try {
      const response = await fetch(
        `/api/locations/search?q=${encodeURIComponent(query)}`,
      );

      if (!response.ok) {
        throw new Error("Failed to search locations");
      }

      const data = await response.json();

      setResults(data);
    } catch (error) {
      console.error(error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSelect(location: LocationResult) {
    onChange(location);
    setQuery(location.name);
    setResults([]);
  }

  return (
    <div className="relative w-full">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <Input
            value={value ? value.name : query}
            onChange={(event) => {
              setQuery(event.target.value);

              if (value) {
                onChange(null);
              }
            }}
            placeholder="Search for a location"
            className="pl-9"
          />
        </div>

        <button
          type="button"
          onClick={handleSearch}
          disabled={isLoading}
          className="flex h-10 w-10 items-center justify-center rounded-md border bg-white hover:bg-gray-50 disabled:opacity-50"
          aria-label="Search location"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
        </button>
      </div>

      {results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border bg-white shadow-lg">
          {results.map((location) => (
            <button
              key={location.id}
              type="button"
              onClick={() => handleSelect(location)}
              className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-gray-50"
            >
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-gray-500" />

              <div>
                <p className="text-sm font-medium">{location.name}</p>

                <p className="text-xs text-gray-500">
                  {location.address}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {value && (
        <p className="mt-2 text-xs text-gray-500">
          {value.address}
        </p>
      )}
    </div>
  );
}