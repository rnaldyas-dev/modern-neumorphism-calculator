/* ============================================================
   Modern Neumorphism Calculator — script.js
   No eval(); state-machine accumulator model.
   ============================================================ */
"use strict";

/* ---------- DOM references ---------- */
const displayValue   = document.getElementById("display-value");
const displayExpr    = document.querySelector(".display-expression");
const keypad         = document.querySelector(".keypad");

/* ---------- State ---------- */
const MAX_DIGITS = 16;            // cap on input length
const state = {
  firstOperand: null,            // number stored before operator
  operator:       null,          // '+', '-', '*', '/'
  currentInput:   "0",          // string being typed
  waitingForOperand: false,     // user just picked an operator
};

/* ---------- Helpers ---------- */

// Trim floating-point noise (0.1 + 0.2 = 0.30000000000000004)
function toDisplay(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return "Error";
  if (!Number.isFinite(n)) return "Error";

  // Round to a sane precision, strip trailing zeros
  let s = String(
    Math.round(n * 1e10) / 1e10
  );

  // If it's an integer-valued float like "5.0" -> "5"
  if (s.includes(".") && /^-?\d+\.0+$/.test(s)) s = s.replace(/\.0+$/, "");

  return s;
}

// Auto-shrink display font for long numbers
function fitDisplay() {
  const text = displayValue.textContent;
  displayValue.classList.remove("small", "tiny");
  if (text.length > 12) displayValue.classList.add("tiny");
  else if (text.length > 8) displayValue.classList.add("small");
}

// Write to screen
function render() {
  displayValue.textContent = state.currentInput;

  // Small expression hint: "firstOperand operator"
  if (state.operator && !state.waitingForOperand && state.firstOperand !== null) {
    displayExpr.textContent = `${toDisplay(state.firstOperand)} ${sym(state.operator)}`;
  } else {
    displayExpr.textContent = "";
  }
  fitDisplay();
}

// Operator symbol for display
function sym(op) {
  return op === "*" ? "×" : op === "/" ? "÷" : op === "-" ? "−" : op;
}

/* ---------- Core actions ---------- */

function inputDigit(d) {
  if (state.currentInput === "Error") {
    // Start fresh after an error
    resetAll();
  }

  if (state.waitingForOperand) {
    state.currentInput = d;
    state.waitingForOperand = false;
  } else {
    // Enforce digit cap
    if (state.currentInput.length >= MAX_DIGITS) return;
    state.currentInput =
      state.currentInput === "0" ? d : state.currentInput + d;
  }
  render();
}

function inputDecimal() {
  if (state.currentInput === "Error") resetAll();
  if (state.waitingForOperand) {
    state.currentInput = "0.";
    state.waitingForOperand = false;
  } else if (!state.currentInput.includes(".")) {
    state.currentInput += ".";
  }
  render();
}

function chooseOperator(nextOp) {
  // Guard: can't stack operators on a bare result
  if (state.currentInput === "Error") return;

  const input = parseFloat(state.currentInput);

  if (state.firstOperand === null) {
    state.firstOperand = input;
  } else if (state.operator && !state.waitingForOperand) {
    // Chain: (first op input) becomes new first
    const result = compute(state.firstOperand, input, state.operator);
    if (result === "Error") { state.firstOperand = null; showError(); return; }
    state.firstOperand = result;
    state.currentInput = toDisplay(result);
  }
  // else: waitingForOperand true -> just swap operator (prevents "5 + -" style bugs)

  state.operator = nextOp;
  state.waitingForOperand = true;
  render();
}

function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/":
      if (b === 0) return "Error";
      return a / b;
    default:  return b;
  }
}

function equals() {
  if (state.currentInput === "Error") return;
  if (state.operator === null || state.firstOperand === null) {
    // No pending operation -> just refresh
    state.currentInput = toDisplay(parseFloat(state.currentInput));
    render();
    return;
  }

  const b = parseFloat(state.currentInput);
  const result = compute(state.firstOperand, b, state.operator);

  if (result === "Error") {
    state.firstOperand = null;
    state.operator = null;
    state.waitingForOperand = false;
    showError();
    return;
  }

  state.firstOperand = null;
  state.operator = null;
  state.waitingForOperand = false;
  state.currentInput = toDisplay(result);
  render();
}

function applyPercent() {
  if (state.currentInput === "Error") return;
  const cur = parseFloat(state.currentInput);

  let result;
  if (state.firstOperand !== null && state.operator && state.operator !== "/") {
    // + or - : percent is relative to firstOperand (200 + 10% → 20, then 200+20=220)
    // *       : percent is just cur/100          (200 × 10% → 0.1, then 200*0.1=20)
    result = state.operator === "*" ? cur / 100 : state.firstOperand * (cur / 100);
  } else {
    // No pending operator or division : just divide by 100
    result = cur / 100;
  }

  state.currentInput = toDisplay(result);
  state.waitingForOperand = false;
  render();
}

function deleteLast() {
  if (state.currentInput === "Error" || state.waitingForOperand) {
    clearAll();
    return;
  }
  if (state.currentInput.length <= 1 || state.currentInput === "-0") {
    state.currentInput = "0";
  } else {
    state.currentInput = state.currentInput.slice(0, -1);
    // keep "-" as a lone value, not empty
    if (state.currentInput === "-") state.currentInput = "0";
  }
  render();
}

function clearAll() {
  resetAll();
  render();
}

function resetAll() {
  state.firstOperand = null;
  state.operator = null;
  state.currentInput = "0";
  state.waitingForOperand = false;
}

function showError() {
  state.currentInput = "Error";
  displayValue.textContent = "Error";
  displayExpr.textContent = "";
  displayValue.classList.remove("small", "tiny");
}

/* ---------- Wiring: mouse / tap ---------- */
keypad.addEventListener("click", (e) => {
  const key = e.target.closest(".key");
  if (!key) return;

  const value   = key.dataset.value;
  const action  = key.dataset.action;

  // Visual "pressed" feedback for the clicked key
  key.classList.add("is-pressed");
  setTimeout(() => key.classList.remove("is-pressed"), 120);

  if (value !== undefined) {
    inputDigit(value);
  } else {
    switch (action) {
      case "clear":    clearAll();     break;
      case "delete":   deleteLast();   break;
      case "decimal":  inputDecimal(); break;
      case "percent":  applyPercent(); break;
      case "add":      chooseOperator("+"); break;
      case "subtract": chooseOperator("-"); break;
      case "multiply": chooseOperator("*"); break;
      case "divide":   chooseOperator("/"); break;
      case "equals":   equals();       break;
    }
  }
});

/* ---------- Keyboard support ---------- */
const DIGITS = /^[0-9]$/;

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const k = e.key;

  // Digits
  if (DIGITS.test(k)) {
    e.preventDefault();
    inputDigit(k);
    flash(`.key[data-value="${k}"]`);
    return;
  }

  switch (k) {
    case "+":
      e.preventDefault(); chooseOperator("+"); flash('[data-action="add"]'); break;
    case "-":
      e.preventDefault(); chooseOperator("-"); flash('[data-action="subtract"]'); break;
    case "*":
      e.preventDefault(); chooseOperator("*"); flash('[data-action="multiply"]'); break;
    case "/":
      e.preventDefault(); chooseOperator("/"); flash('[data-action="divide"]'); break;
    case "%":
      e.preventDefault(); applyPercent(); flash('[data-action="percent"]'); break;
    case ".":
      e.preventDefault(); inputDecimal(); flash('[data-action="decimal"]'); break;
    case "Enter":
    case "=":
      e.preventDefault(); equals(); flash('[data-action="equals"]'); break;
    case "Backspace":
      e.preventDefault(); deleteLast(); flash('[data-action="delete"]'); break;
    case "Escape":
      e.preventDefault(); clearAll(); flash('[data-action="clear"]'); break;
  }
});

// Highlight the matching on-screen key for a moment
function flash(selector) {
  const el = keypad.querySelector(selector);
  if (!el) return;
  el.classList.add("is-pressed");
  setTimeout(() => el.classList.remove("is-pressed"), 120);
}

/* ---------- Init ---------- */
render();
