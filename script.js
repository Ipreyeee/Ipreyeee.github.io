const display = document.getElementById("display");
const historyText = document.getElementById("history");
const themeToggle = document.getElementById("themeToggle");
const scientificButtons = document.getElementById("scientificButtons");
const basicMode = document.getElementById("basicMode");
const scientificMode = document.getElementById("scientificMode");

let currentExpression = "";
let memory = 0;

function updateDisplay(value) {
  display.value = value || "0";
}

function appendValue(value) {
  const lastChar = currentExpression.slice(-1);
  const operators = ["+", "-", "*", "/", "%"];

  if (operators.includes(value) && operators.includes(lastChar)) {
    currentExpression = currentExpression.slice(0, -1) + value;
  } else {
    currentExpression += value;
  }

  updateDisplay(currentExpression);
}

function clearCalculator() {
  currentExpression = "";
  historyText.textContent = "";
  updateDisplay("0");
}

function backspace() {
  currentExpression = currentExpression.slice(0, -1);
  updateDisplay(currentExpression);
}

function safeCalculate(expression) {
  if (!expression) return 0;

  const cleanExpression = expression.replace(/[^0-9+\-*/%.()]/g, "");

  if (!cleanExpression) return 0;

  return Function(`"use strict"; return (${cleanExpression})`)();
}

function calculate() {
  try {
    const result = safeCalculate(currentExpression);
    historyText.textContent = currentExpression + " =";
    currentExpression = String(Number.isInteger(result) ? result : Number(result.toFixed(8)));
    updateDisplay(currentExpression);
  } catch (error) {
    updateDisplay("Error");
    currentExpression = "";
  }
}

function getCurrentNumber() {
  const number = parseFloat(display.value);
  return isNaN(number) ? 0 : number;
}

function memoryAction(action) {
  const number = getCurrentNumber();

  if (action === "memory-clear") {
    memory = 0;
    historyText.textContent = "Memory cleared";
  }

  if (action === "memory-recall") {
    currentExpression = String(memory);
    updateDisplay(currentExpression);
    historyText.textContent = "Memory recalled";
  }

  if (action === "memory-add") {
    memory += number;
    historyText.textContent = `Added ${number} to memory`;
  }

  if (action === "memory-subtract") {
    memory -= number;
    historyText.textContent = `Subtracted ${number} from memory`;
  }
}

function scientificAction(action) {
  const number = getCurrentNumber();
  let result = number;

  if (action === "sin") result = Math.sin(number * Math.PI / 180);
  if (action === "cos") result = Math.cos(number * Math.PI / 180);
  if (action === "log") result = Math.log10(number);
  if (action === "sqrt") result = Math.sqrt(number);

  if (!Number.isFinite(result)) {
    updateDisplay("Error");
    currentExpression = "";
    return;
  }

  historyText.textContent = `${action}(${number})`;
  currentExpression = String(Number(result.toFixed(8)));
  updateDisplay(currentExpression);
}

document.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value) appendValue(value);
    if (action === "clear") clearCalculator();
    if (action === "backspace") backspace();
    if (action === "calculate") calculate();
    if (action && action.startsWith("memory")) memoryAction(action);
    if (["sin", "cos", "log", "sqrt"].includes(action)) scientificAction(action);
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if ("0123456789+-*/.%".includes(key)) {
    appendValue(key);
  } else if (key === "Enter") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape") {
    clearCalculator();
  }
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "Light Mode" : "Dark Mode";
});

basicMode.addEventListener("click", () => {
  scientificButtons.classList.add("hidden");
  basicMode.classList.add("active");
  scientificMode.classList.remove("active");
});

scientificMode.addEventListener("click", () => {
  scientificButtons.classList.remove("hidden");
  scientificMode.classList.add("active");
  basicMode.classList.remove("active");
});

clearCalculator();
