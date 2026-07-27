/**
 * ============================================
 * TESTS UNITAIRES — Operator
 * ============================================
 * Test unitaire = on teste UNE classe / des méthodes isolées,
 * sans serveur HTTP ni BDD.
 *
 * Outils Node natifs :
 *   describe → regroupe une suite de tests
 *   it       → décrit un cas de test (ce que la fonction "est censée" faire)
 *   assert   → vérifie le résultat (sinon le test échoue)
 *
 * Lancer : node --test "doc/sandbox/testing/**/*.test.js"
 */
import { describe, it } from "node:test";
import assert from "node:assert";
import { Operator } from "./Operator.js";

describe("Operator", () => {
    // Une seule instance réutilisée pour tous les cas
    const operator = new Operator();

    // ---------- add ----------
    describe("add", () => {
        it("should add two positives numbers", () => {
            // 3 + 4 = 7
            assert.strictEqual(operator.add(3, 4), 7);
        });

        it("should add one positive and one negative number", () => {
            // 10 + (-5) = 5
            assert.strictEqual(operator.add(10, -5), 5);
        });

        it("should add two negatives numbers", () => {
            // -5 + (-2) = -7
            assert.strictEqual(operator.add(-5, -2), -7);
        });

        it("should throw NaN when i add null to string", () => {
            // parseFloat("coucou") et parseFloat(null) → NaN ; NaN + NaN = NaN
            const result = operator.add("coucou", null);
            assert.strictEqual(result, NaN);
        });
    });

    // ---------- substract ----------
    describe("substract", () => {
        it("should substract 2 numbers", () => {
            // 5 - 9 = -4
            assert.strictEqual(operator.substract(5, 9), -4);
        });

        it("should return NaN when i substract not a number", () => {
            // parseFloat(null) → NaN
            const result = operator.substract(50, null);

            assert.strictEqual(result, NaN);
        });
    });

    // ---------- multiply ----------
    describe("multiply", () => {
        it("should mulitply 2 numbers", () => {
            // 5 * 9 = 45
            assert.strictEqual(operator.multiply(5, 9), 45);
        });

        it("should return NaN when i multiply not a number", () => {
            const result = operator.multiply(50, null);

            assert.strictEqual(result, NaN);
        });
    });

    // ---------- divide ----------
    describe("divide", () => {
        it("should divide 2 numbers", () => {
            // 45 / 9 = 5
            assert.strictEqual(operator.divide(45, 9), 5);
        });

        it("should return NaN when i divide not a number", () => {
            const result = operator.divide(50, null);

            assert.strictEqual(result, NaN);
        });

        it("should throw an error when i divide by 0", () => {
            // assert.throws : pour tester qu'une fonction lève bien une erreur
            // On passe une fonction (pas le résultat) pour que Node puisse capturer le throw
            // Le 2e argument est une regex qui doit matcher le message d'erreur
            assert.throws(
                () => operator.divide(10, 0),
                /Division by 0 is forbidden/,
            );
        });
    });

    // ---------- power ----------
    describe("power", () => {
        it("should raise the first number to the second number power", () => {
            // 4^3 = 64 ; 4^0 = 1 (toute puissance 0 = 1)
            assert.strictEqual(operator.power(4, 3), 64);
            assert.strictEqual(operator.power(4, 0), 1);
        });
    });
});
