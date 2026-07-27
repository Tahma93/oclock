import { describe, it } from "node:test";
import { isLeapYear } from "./isLeapYear.js";
import assert from "node:assert";

// node --test "doc/sandbox/testing/**/*.test.js"
describe("isLeapYear", () => {
    it("should return true when the year is bissextile", async () => {
        const year = 2024;

        const result = isLeapYear(year);

        assert.strictEqual(result, true);
    });

    it("Should return false when the year is not bissextile", async () => {
        const year = 2023;

        const result = isLeapYear(year);

        assert.strictEqual(result, false);
    });

    it("should return true when the year is divisible by 100 and by 400", async () => {
        const year = 400;

        const result = isLeapYear(year);

        assert.strictEqual(result, true);
    });

    it("should return false when the year is divisible by 100 and not by 400", async () => {
        const year = 1900;

        const result = isLeapYear(year);

        assert.strictEqual(result, false);
    })


})