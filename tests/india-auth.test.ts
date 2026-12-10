import { describe, expect, it } from "vitest";
import {
  INDIAN_CITIES,
  calculateDistanceKm,
  findCityByName,
  findCityByPincode,
} from "@/lib/india-data";
import { hashPassword, signSessionToken, verifyPassword, verifySessionToken } from "@/lib/auth";
import { TRANSLATIONS, formatINR, formatIndianDate } from "@/lib/i18n";

describe("India Localization & Authentication", () => {
  it("supports all 16 required Indian cities", () => {
    const required = [
      "Hyderabad", "Bengaluru", "Chennai", "Mumbai", "Delhi",
      "Vijayawada", "Visakhapatnam", "Kurnool", "Anantapur", "Tirupati",
      "Kochi", "Pune", "Kolkata", "Jaipur", "Ahmedabad", "Lucknow",
    ];
    for (const city of required) {
      expect(findCityByName(city)).toBeDefined();
    }
    expect(INDIAN_CITIES.length).toBeGreaterThanOrEqual(16);
  });

  it("resolves city by 6-digit Indian PIN code and calculates Haversine distance", () => {
    const hyd = findCityByPincode("500081");
    expect(hyd?.name).toBe("Hyderabad");

    const dist = calculateDistanceKm(17.4435, 78.3772, 17.4483, 78.3915);
    expect(dist).toBeGreaterThan(1);
    expect(dist).toBeLessThan(3);
  });

  it("hashes and verifies passwords securely", async () => {
    const hash = await hashPassword("Demo@1234");
    expect(hash).not.toBe("Demo@1234");
    expect(await verifyPassword("Demo@1234", hash)).toBe(true);
    expect(await verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens", async () => {
    const token = await signSessionToken({
      userId: "u123",
      email: "rahul.reddy@demo.in",
      name: "Rahul Reddy",
      role: "USER",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded?.userId).toBe("u123");
    expect(decoded?.role).toBe("USER");
    expect(await verifySessionToken("invalid.token.here")).toBeNull();
  });

  it("formats INR currency, DD/MM/YYYY date, and provides en/hi/te translations", () => {
    expect(formatINR(1500)).toContain("1,500");
    expect(formatIndianDate("2026-12-10T10:00:00Z")).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(TRANSLATIONS.en.heroTitleLine1).toBe("Lost Something?");
    expect(TRANSLATIONS.hi.heroTitleLine1).toBeTruthy();
    expect(TRANSLATIONS.te.heroTitleLine1).toBeTruthy();
  });
});
