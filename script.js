const expressionElement = document.getElementById("expression");
const resultElement = document.getElementById("result");
const keys = document.querySelector(".keys");
const operatorPattern = new RegExp("[-+*/]");
const trailingOperatorPattern = new RegExp("[-+*/.]+$");
const validExpressionPattern = new RegExp("^[0-9+*/().-]+$");

let expression = "";
let justCalculated = false;

function formatExpression(value) {
  return value
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("+", " + ")
    .replaceAll("-", " − ");
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  if (Object.is(value, -0)) value = 0;
  return value.toLocaleString("en-US", { maximumFractionDigits: 10 });
}

function updateDisplay() {
  expressionElement.textContent = formatExpression(expression);
  if (!expression) {
    resultElement.textContent = "0";
  } else {
    const lastNumber = expression.split(operatorPattern).pop();
    resultElement.textContent = lastNumber || "0";
  }
}

function calculate() {
  if (!expression) return;
  if (!/[0-9)%]$/.test(expression)) expression = expression.replace(trailingOperatorPattern, "");
  try {
    const safeExpression = expression.replaceAll("%", "/100");
    if (!validExpressionPattern.test(safeExpression)) throw new Error("Invalid");
    const value = Function(`"use strict"; return (${safeExpression})`)();
    if (!Number.isFinite(value)) throw new Error("Invalid");
    expressionElement.textContent = `${formatExpression(expression)} =`;
    resultElement.textContent = formatNumber(value);
    expression = String(value);
    justCalculated = true;
  } catch {
    expressionElement.textContent = formatExpression(expression);
    resultElement.textContent = "Error";
  }
}

function appendValue(value) {
  if (justCalculated) {
    if (!operatorPattern.test(value)) expression = "";
    justCalculated = false;
  }
  if (value === ".") {
    const currentNumber = expression.split(operatorPattern).pop();
    if (currentNumber.includes(".")) return;
    if (!currentNumber) expression += "0";
  }
  if (operatorPattern.test(value)) {
    if (!expression) {
      if (value === "-") expression = "-";
      return;
    }
    if (trailingOperatorPattern.test(expression)) {
      expression = expression.replace(trailingOperatorPattern, value);
      updateDisplay();
      return;
    }
  }
  if (value === "%" && !/[0-9)]$/.test(expression)) return;
  expression += value;
  updateDisplay();
}

function clearAll() {
  expression = "";
  justCalculated = false;
  expressionElement.textContent = "";
  resultElement.textContent = "0";
}

function backspace() {
  if (justCalculated) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  updateDisplay();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.value) appendValue(button.dataset.value);
  if (button.dataset.action === "clear") clearAll();
  if (button.dataset.action === "backspace") backspace();
  if (button.dataset.action === "equals") calculate();
});

document.addEventListener("keydown", (event) => {
  let button = null;
  if (/^[0-9.]$/.test(event.key)) {
    appendValue(event.key);
    button = [...document.querySelectorAll("[data-value]")].find((item) => item.dataset.value === event.key);
  } else if ("+-*/".includes(event.key)) {
    appendValue(event.key);
    button = [...document.querySelectorAll("[data-value]")].find((item) => item.dataset.value === event.key);
  } else if (event.key === "%") appendValue("%");
  else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault(); calculate(); button = document.querySelector('[data-action="equals"]');
  } else if (event.key === "Backspace") {
    backspace(); button = document.querySelector('[data-action="backspace"]');
  } else if (event.key === "Escape" || event.key === "Delete") {
    clearAll(); button = document.querySelector('[data-action="clear"]');
  }
  if (button) {
    button.classList.add("pressed");
    window.setTimeout(() => button.classList.remove("pressed"), 90);
  }
});
