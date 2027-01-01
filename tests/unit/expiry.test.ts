import { describe, it, expect } from "vitest";
import { isExpired } from "@/lib/expiry";

describe("isExpired", () => {
  it("never expires when there is no expiry", () => {
    expect(isExpired(undefined, new Date("2099-01-01T00:00:00Z"))).toBe(false);
  });

  it("is valid well before the expiry month", () => {
    expect(isExpired("2026-04", new Date("2026-01-15T12:00:00Z"))).toBe(false);
  });

  it("is valid on the first and last instants of the expiry month", () => {
    expect(isExpired("2026-04", new Date("2026-04-01T00:00:00Z"))).toBe(false);
    expect(isExpired("2026-04", new Date("2026-04-30T23:59:59.999Z"))).toBe(false);
  });

  it("is expired from the first instant of the following month", () => {
    expect(isExpired("2026-04", new Date("2026-05-01T00:00:00Z"))).toBe(true);
  });

  it("is expired long after the expiry month", () => {
    expect(isExpired("2026-04", new Date("2027-01-01T00:00:00Z"))).toBe(true);
  });

  it("rolls a December expiry over into January of the next year", () => {
    expect(isExpired("2026-12", new Date("2026-12-31T23:59:59.999Z"))).toBe(false);
    expect(isExpired("2026-12", new Date("2027-01-01T00:00:00Z"))).toBe(true);
  });

  it("handles February in a leap year", () => {
    expect(isExpired("2028-02", new Date("2028-02-29T23:59:59.999Z"))).toBe(false);
    expect(isExpired("2028-02", new Date("2028-03-01T00:00:00Z"))).toBe(true);
  });

  it.each(["", "2026", "2026-4", "2026-13", "2026-00", "2026-04-15", "April 2026"])(
    "rejects the malformed expiry %j",
    (value) => {
      expect(() => isExpired(value, new Date("2026-01-01T00:00:00Z"))).toThrow(RangeError);
    },
  );
});
