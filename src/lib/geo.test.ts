import { describe, expect, it } from "vitest";
import { distanceKm, formatDistance, nearest } from "./geo";

const tokyoStation = { lat: 35.6812, lng: 139.7671 };

describe("distanceKm", () => {
  it("is zero to itself and about right across a city", () => {
    expect(distanceKm(tokyoStation, tokyoStation)).toBe(0);
    // Tokyo Station to Shibuya Station: about 6.4 km as the crow flies.
    expect(distanceKm(tokyoStation, { lat: 35.658, lng: 139.7016 })).toBeCloseTo(6.4, 0);
  });
});

describe("formatDistance", () => {
  it("says metres up close and kilometres further out", () => {
    expect(formatDistance(0.004)).toBe("10 m");
    expect(formatDistance(0.456)).toBe("460 m");
    expect(formatDistance(1)).toBe("1 km");
    expect(formatDistance(1.24)).toBe("1.2 km");
    expect(formatDistance(14.4)).toBe("14 km");
  });
});

describe("nearest", () => {
  const near = { id: 1, lat: 35.6852, lng: 139.7671 }; // ~0.45 km
  const nearer = { id: 2, lat: 35.6822, lng: 139.7671 }; // ~0.1 km
  const far = { id: 3, lat: 35.658, lng: 139.7016 }; // ~6.4 km

  it("lists what is within the radius, nearest first", () => {
    const result = nearest([far, near, nearer], tokyoStation);
    expect(result.within).toBe(true);
    expect(result.items.map((item) => item.place.id)).toEqual([2, 1]);
  });

  it("falls back to the nearest few when nothing is close", () => {
    const result = nearest([far], tokyoStation);
    expect(result.within).toBe(false);
    expect(result.items.map((item) => item.place.id)).toEqual([3]);
  });
});
