import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  findUnique: vi.fn(),
  update: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: mocks.findUnique, update: mocks.update } },
}));

import { changeEmail } from "./email-actions";

const PASSWORD = "correct-password";
const HASH = bcrypt.hashSync(PASSWORD, 4); // low cost keeps the test fast

const me = { id: "user-1", email: "old@example.com", password: HASH };

function mockUsers(other: { id: string } | null = null) {
  mocks.findUnique.mockImplementation(async ({ where }: any) => {
    if (where.id) return me;
    if (where.email) return other;
    return null;
  });
}

describe("changeEmail", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset());
    mocks.auth.mockResolvedValue({ user: { id: "user-1" } });
    mockUsers();
    mocks.update.mockResolvedValue({});
  });

  it("changes the email when the password is right and the email is free", async () => {
    const result = await changeEmail({ newEmail: "new@example.com", password: PASSWORD });

    expect(result).toEqual({ success: true, email: "new@example.com" });
    expect(mocks.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { email: "new@example.com" },
    });
  });

  it("stores the email trimmed and lowercase", async () => {
    await changeEmail({ newEmail: "  New@Example.COM ", password: PASSWORD });

    expect(mocks.update.mock.calls[0][0].data.email).toBe("new@example.com");
  });

  it("requires a logged-in user", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await changeEmail({ newEmail: "new@example.com", password: PASSWORD });

    expect(result.success).toBe(false);
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("rejects a wrong password and changes nothing", async () => {
    const result = await changeEmail({ newEmail: "new@example.com", password: "wrong" });

    expect(result).toEqual({ success: false, error: "Incorrect password." });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("checks the password before revealing whether an email is taken", async () => {
    mockUsers({ id: "someone-else" });

    const result = await changeEmail({ newEmail: "taken@example.com", password: "wrong" });

    expect(result.success === false && result.error).toBe("Incorrect password.");
  });

  it("rejects an email that belongs to another account", async () => {
    mockUsers({ id: "someone-else" });

    const result = await changeEmail({ newEmail: "taken@example.com", password: PASSWORD });

    expect(result).toEqual({
      success: false,
      error: "An account with this email already exists.",
    });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("rejects the email the user already has, even with different casing", async () => {
    const result = await changeEmail({ newEmail: "OLD@example.com", password: PASSWORD });

    expect(result).toEqual({
      success: false,
      error: "This is already your email address.",
    });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const result = await changeEmail({ newEmail: "nope", password: PASSWORD });

    expect(result.success).toBe(false);
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("handles the race where the email is taken just before the update", async () => {
    mocks.update.mockRejectedValue({ code: "P2002" });

    const result = await changeEmail({ newEmail: "new@example.com", password: PASSWORD });

    expect(result).toEqual({
      success: false,
      error: "An account with this email already exists.",
    });
  });

  it("returns a friendly error on unexpected failures", async () => {
    mocks.update.mockRejectedValue(new Error("db down"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await changeEmail({ newEmail: "new@example.com", password: PASSWORD });

    expect(result.success).toBe(false);
  });

  it("only ever updates the logged-in user's own row", async () => {
    await changeEmail({ newEmail: "new@example.com", password: PASSWORD, userId: "victim" });

    expect(mocks.update.mock.calls[0][0].where).toEqual({ id: "user-1" });
  });
});
