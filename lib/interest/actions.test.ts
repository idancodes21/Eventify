import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  findFirst: vi.fn(),
  upsert: vi.fn(),
  deleteMany: vi.fn(),
  count: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    event: { findFirst: mocks.findFirst },
    savedEvent: {
      upsert: mocks.upsert,
      deleteMany: mocks.deleteMany,
      count: mocks.count,
    },
  },
}));

import { setInterest } from "./actions";

const EVENT_ID = "d3f1a2b4-1111-4a2b-8c3d-000000000001";

describe("setInterest", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset());
    mocks.auth.mockResolvedValue({ user: { id: "user-1" } });
    mocks.findFirst.mockResolvedValue({ id: EVENT_ID });
    mocks.count.mockResolvedValue(3);
  });

  it("requires a logged-in user", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await setInterest(EVENT_ID, true);

    expect(result).toEqual({ success: false, error: "UNAUTHENTICATED" });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it("adds interest and returns the new count", async () => {
    const result = await setInterest(EVENT_ID, true);

    expect(result).toEqual({ success: true, interested: true, count: 3 });
    expect(mocks.upsert).toHaveBeenCalledWith({
      where: { userId_eventId: { userId: "user-1", eventId: EVENT_ID } },
      create: { userId: "user-1", eventId: EVENT_ID },
      update: {},
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/interested");
  });

  it("removes interest", async () => {
    const result = await setInterest(EVENT_ID, false);

    expect(result.success).toBe(true);
    expect(mocks.deleteMany).toHaveBeenCalledWith({
      where: { userId: "user-1", eventId: EVENT_ID },
    });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it("only touches the logged-in user's own rows", async () => {
    await setInterest(EVENT_ID, false);

    const where = mocks.deleteMany.mock.calls[0][0].where;
    expect(where.userId).toBe("user-1");
  });

  it("rejects an id that is not a UUID without hitting the database", async () => {
    const result = await setInterest("not-an-id", true);

    expect(result.success).toBe(false);
    expect(mocks.findFirst).not.toHaveBeenCalled();
  });

  it("rejects an event that is missing, unpublished or private", async () => {
    mocks.findFirst.mockResolvedValue(null);

    const result = await setInterest(EVENT_ID, true);

    expect(result).toEqual({ success: false, error: "Event not found." });
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(mocks.findFirst).toHaveBeenCalledWith({
      where: { id: EVENT_ID, status: "PUBLISHED", isPublic: true },
      select: { id: true },
    });
  });

  it("returns a friendly error when the database fails", async () => {
    mocks.upsert.mockRejectedValue(new Error("db down"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await setInterest(EVENT_ID, true);

    expect(result.success).toBe(false);
  });
});
