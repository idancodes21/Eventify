import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  findUnique: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: mocks.findUnique, update: mocks.update } },
}));

import { changePassword } from "./password-actions";
import { changePasswordSchema } from "../validations/change-password"; 

const CURRENT = "current-password";
const HASH = bcrypt.hashSync(CURRENT, 4); // low cost keeps the test fast

const valid = {
  currentPassword: CURRENT,
  newPassword: "brand-new-password",
  confirmPassword: "brand-new-password",
};

describe("changePassword", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset());
    mocks.auth.mockResolvedValue({ user: { id: "user-1" } });
    mocks.findUnique.mockResolvedValue({ id: "user-1", password: HASH });
    mocks.update.mockResolvedValue({});
  });

  it("saves a hashed new password, never the plain text", async () => {
    const result = await changePassword(valid);

    expect(result).toEqual({ success: true });

    const saved = mocks.update.mock.calls[0][0];
    expect(saved.where).toEqual({ id: "user-1" });
    expect(saved.data.password).not.toBe(valid.newPassword);
    expect(await bcrypt.compare(valid.newPassword, saved.data.password)).toBe(true);
  });

  it("requires a logged-in user", async () => {
    mocks.auth.mockResolvedValue(null);

    const result = await changePassword(valid);

    expect(result.success).toBe(false);
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("rejects a wrong current password and changes nothing", async () => {
    const result = await changePassword({ ...valid, currentPassword: "wrong" });

    expect(result).toEqual({ success: false, error: "Incorrect password." });
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("only updates the logged-in user's own row", async () => {
    await changePassword({ ...valid, userId: "victim" });

    expect(mocks.update.mock.calls[0][0].where).toEqual({ id: "user-1" });
  });

  it("returns a friendly error on unexpected failures", async () => {
    mocks.update.mockRejectedValue(new Error("db down"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await changePassword(valid);

    expect(result.success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  const messages = (input: object) => {
    const result = changePasswordSchema.safeParse(input);
    return result.success ? [] : result.error.issues.map((issue) => issue.message);
  };

  it("accepts valid input", () => {
    expect(messages(valid)).toEqual([]);
  });

  it("requires at least 8 characters", () => {
    expect(messages({ ...valid, newPassword: "short", confirmPassword: "short" })).toContain(
      "Password must be at least 8 characters",
    );
  });

  it("rejects passwords over 72 characters", () => {
    const long = "x".repeat(73);
    expect(messages({ ...valid, newPassword: long, confirmPassword: long })).toContain(
      "Password is too long (72 characters max)",
    );
  });

  it("requires the confirmation to match", () => {
    expect(messages({ ...valid, confirmPassword: "something-else" })).toContain(
      "Passwords do not match",
    );
  });

  it("requires the new password to differ from the current one", () => {
    expect(
      messages({ currentPassword: CURRENT, newPassword: CURRENT, confirmPassword: CURRENT }),
    ).toContain("Your new password must be different from the current one");
  });
});
