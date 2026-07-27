/**
 * ============================================
 * TESTS UNITAIRES — isLeapYear
 * ============================================
 * Test unitaire = on teste UNE fonction isolée, sans serveur HTTP ni BDD.
 * Ici on utilise le runner natif de Node : `node --test`
 *
 * Lancer : node --test "doc/sandbox/testing/**/*.test.js"
 *
 * Pattern Arrange / Act / Assert :
 *   1. Arrange : préparer les données d'entrée
 *   2. Act     : appeler la fonction testée
 *   3. Assert  : vérifier le résultat avec assert
 */
import { describe, it } from "node:test";
import { isLeapYear } from "./isLeapYear.js";
import assert from "node:assert";

// describe : regroupe les cas de test autour de la fonction isLeapYear
describe("isLeapYear", () => {

    // Année divisible par 4 et PAS par 100 → bissextile
    it("should return true when the year is bissextile", async () => {
        // Arrange
        const year = 2024;

        // Act
        const result = isLeapYear(year);

        // Assert : strictEqual compare valeur ET type
        assert.strictEqual(result, true);
    });

    // Année non divisible par 4 → pas bissextile
    it("Should return false when the year is not bissextile", async () => {
        const year = 2023;

        const result = isLeapYear(year);

        assert.strictEqual(result, false);
    });

    // Cas particulier : divisible par 100 ET par 400 → bissextile (ex: 400, 2000)
    it("should return true when the year is divisible by 100 and by 400", async () => {
        const year = 400;

        const result = isLeapYear(year);

        assert.strictEqual(result, true);
    });

    // Cas particulier : divisible par 100 mais PAS par 400 → pas bissextile (ex: 1900)
    it("should return false when the year is divisible by 100 and not by 400", async () => {
        const year = 1900;

        const result = isLeapYear(year);

        assert.strictEqual(result, false);
    });
});
