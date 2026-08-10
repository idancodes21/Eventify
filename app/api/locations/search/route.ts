import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  if (!query || query.trim().length < 3) {
    return NextResponse.json([]);
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
        new URLSearchParams({
          q: query,
          format: "json",
          addressdetails: "1",
          limit: "5",
        }),
      {
        headers: {
          "User-Agent": "Eventify/1.0 (eventify-app)",
        },
      },
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Location search failed" },
        { status: response.status },
      );
    }

    const data = await response.json();

    const locations = data.map((location: any) => ({
      id: location.place_id,
      name: location.name || location.display_name.split(",")[0],
      address: location.display_name,
      city:
        location.address?.city ||
        location.address?.town ||
        location.address?.village ||
        "",
      state: location.address?.state || "",
      country: location.address?.country || "",
      latitude: Number(location.lat),
      longitude: Number(location.lon),
    }));

    return NextResponse.json(locations);
  } catch (error) {
    console.error("Location search error:", error);

    return NextResponse.json(
      { error: "Something went wrong while searching for locations" },
      { status: 500 },
    );
  }
}