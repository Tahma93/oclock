export class Operator {
    add(a, b) {
        return parseFloat(a) + parseFloat(b);
    }

    substract(a, b) {
        return parseFloat(a) - parseFloat(b);
    }

    multiply(a, b) {
        return parseFloat(a) * parseFloat(b);
    }

    divide(a, b) {

        if (parseFloat(b) === 0) {
            throw new Error("Division by 0 is forbidden");
        }

        return parseFloat(a) / parseFloat(b);
    }

    power(x, n) {
        return Math.pow(parseFloat(x), parseFloat(n));
    }
}