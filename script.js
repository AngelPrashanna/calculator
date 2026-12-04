
const resultDisplay = document.getElementById("result");
const previousDisplay = document.getElementById("previous");
const buttons = document.querySelector(".buttons");

let expression = "";
let finished = false;

function updateDisplay() {
    resultDisplay.value = expression || "0";
}

function appendValue(value) {
    if (finished) {
        expression = "";
        finished = false;
    }

    if (expression === "Error") expression = "";

    if (/[0-9]/.test(value) && expression === "0") {
        expression = value;
    } else {
        expression += value;
    }

    updateDisplay();
}

function clearAll() {
    expression = "";
    finished = false;
    previousDisplay.textContent = "";
    updateDisplay();
}

function deleteLast() {
    if (finished || expression === "Error") {
        clearAll();
        return;
    }

    expression = expression.slice(0, -1);
    updateDisplay();
}

function calculate() {
    try {
        if (!expression || !/^[0-9+\-*/().%\s]+$/.test(expression)) {
            throw new Error("Invalid");
        }

        let safeExpression = expression.replace(
            /(\d+(?:\.\d+)?)%/g,
            "($1/100)"
        );

        if (!/^[0-9+\-*/().\s]+$/.test(safeExpression)) {
            throw new Error("Invalid");
        }

        const answer = Function(
            '"use strict"; return (' + safeExpression + ')'
        )();

        if (!Number.isFinite(answer)) {
            throw new Error("Invalid");
        }

        previousDisplay.textContent = expression + " =";
        expression = String(Number(answer.toPrecision(12)));
        finished = true;
        updateDisplay();

    } catch {
        expression = "Error";
        finished = true;
        updateDisplay();
    }
}

function percentage() {
    if (!expression || finished) return;

    expression += "%";
    updateDisplay();
}

function changeSign() {
    if (!expression || finished) {
        if (finished && expression !== "Error") {
            expression = String(-Number(expression));
            finished = false;
            updateDisplay();
        }
        return;
    }

    const match = expression.match(/(\d*\.?\d+)$/);

    if (match) {
        const number = match[0];
        const start = match.index;

        if (start > 0 && expression[start - 1] === "-") {
            expression =
                expression.slice(0, start - 1) +
                number;
        } else {
            expression =
                expression.slice(0, start) +
                "(-" + number + ")";
        }

        updateDisplay();
    }
}

buttons.addEventListener("click", function(event) {
    const button = event.target.closest("button");
    if (!button) return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) appendValue(value);

    switch (action) {
        case "clear":
            clearAll();
            break;
        case "delete":
            deleteLast();
            break;
        case "calculate":
            calculate();
            break;
        case "percent":
            percentage();
            break;
        case "sign":
            changeSign();
            break;
    }
});

document.addEventListener("keydown", function(event) {
    if (/^[0-9.]$/.test(event.key)) {
        appendValue(event.key);
    } else if (["+", "-", "*", "/", "(", ")"].includes(event.key)) {
        appendValue(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        calculate();
    } else if (event.key === "Backspace") {
        deleteLast();
    } else if (event.key === "Escape") {
        clearAll();
    } else if (event.key === "%") {
        percentage();
    }
});
