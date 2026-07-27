// Describe : 
// Permet de décrire une suite de test
// it () :
// Permet de décrire ce qu'est censé faire un test
// assert: 
// Permet de verifier le résultat du test
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Operator } from './Operator.js';

describe("Operator", () => {
    const operator = new Operator();

    describe("add", () => {
        it("should add two positives numbers", () => {
            assert.strictEqual(operator.add(3, 4), 7);
        });

        it("should add one positive and one negative number", () => {
            assert.strictEqual(operator.add(10, -5), 5);
        });

        it("should add two negatives numbers", () => {
            assert.strictEqual(operator.add(-5, -2), -7);
        });

        it("should throw NaN when i add null to string", () => {
            const result = operator.add("coucou", null);
            // Grace au parseFloat, le résultat est NotaNumber (NaN)
            assert.strictEqual(result, NaN);
        })
    });

    describe('substract', () => {
        it("should substract 2 numbers", () => {
            assert.strictEqual(operator.substract(5, 9), -4);
        });

        it("should return NaN when i substract not a number", () => {
            const result = operator.substract(50, null);

            assert.strictEqual(result, NaN);
        });
    });

    describe("multiply", () => {
        it("should mulitply 2 numbers", () => {
            assert.strictEqual(operator.multiply(5, 9), 45);
        });

        it("should return NaN when i multiply not a number", () => {
            const result = operator.multiply(50, null);

            assert.strictEqual(result, NaN);
        });
    });

    describe('divide', () => {
        it("should divide 2 numbers", () => {
            assert.strictEqual(operator.divide(45, 9), 5);
        });

        it("should return NaN when i divide not a number", () => {
            const result = operator.divide(50, null);

            assert.strictEqual(result, NaN);
        });

        it("should throw an error when i divide by 0", () => {
            // Permet de tester une fonction qui peux peter une erreur
            // Capte l'erreur et regarde le message
            // Permet de verifier le message d'erreur

            assert.throws(() => operator.divide(10, 0),
                /Division by 0 is forbidden/
            )
        });
    });

    describe('power', () => {
        it("should raise the first number to the second number power", () => {
            assert.strictEqual(operator.power(4, 3), 64);
            assert.strictEqual(operator.power(4, 0), 1);
        })
    });
});