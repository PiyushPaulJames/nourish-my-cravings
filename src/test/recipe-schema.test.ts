import { describe, expect, it } from "vitest";
import { findAllergens, youtubeUrl } from "@/lib/recipe-schema";

const r = (names: string[]) => ({ ingredients: names.map((name) => ({ name, quantity: "1" })), shopping_list: [] });

describe("allergen check", () => {
  it("flags dairy ingredients for a dairy allergy", () => {
    expect(findAllergens(r(["Paneer cubes", "Spinach"]), ["Dairy"], null)).toContain("paneer");
  });
  it("allows coconut milk for a dairy allergy", () => {
    expect(findAllergens(r(["Coconut milk"]), ["Dairy"], null)).toEqual([]);
  });
  it("flags almond milk for a nut allergy", () => {
    expect(findAllergens(r(["Almond milk"]), ["Nuts"], null)).toContain("almond");
  });
  it("flags free-text allergies", () => {
    expect(findAllergens(r(["Fresh mango slices"]), [], "mango, kiwi")).toContain("mango");
  });
  it("passes a safe recipe", () => {
    expect(findAllergens(r(["Chickpeas", "Spinach", "Olive oil"]), ["Dairy", "Gluten", "Eggs"], null)).toEqual([]);
  });
});

describe("youtube link", () => {
  it("encodes the search query", () => {
    expect(youtubeUrl("palak chana & rice")).toBe("https://www.youtube.com/results?search_query=palak%20chana%20%26%20rice");
  });
});
