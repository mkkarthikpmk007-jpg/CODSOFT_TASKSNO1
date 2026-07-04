/* ============================================
   MODERN CALCULATOR — script.js
   All the calculator logic lives here.
   Written to be easy to read and understand.
   ============================================ */


// =============================================
// STATE — these variables track what the
// calculator is currently doing
// =============================================

let currentExpression = "0";   // What's shown on the display
let justCalculated    = false;  // True right after pressing "="
let activeOperator    = null;   // Tracks the last operator pressed (for highlight)


// =============================================
// DISPLAY HELPER — updates what you see
// =============================================

/**
 * Updates the main display and the live result preview.
 * If the expression is very long, it shrinks the font size
 * so everything still fits on screen.
 */
function updateDisplay() {
  const expressionEl   = document.getElementById("expression");
  const resultPreviewEl = document.getElementById("resultPreview");

  // Show the current expression
  expressionEl.textContent = currentExpression;

  // Shrink font for long expressions
  if (currentExpression.length > 12) {
    expressionEl.style.fontSize = "28px";
  } else if (currentExpression.length > 8) {
    expressionEl.style.fontSize = "36px";
  } else {
    expressionEl.style.fontSize = "42px";
  }

  // Show a live preview of the result (if we can calculate it)
  const preview = getLiveResult();
  if (preview !== null && preview !== currentExpression) {
    resultPreviewEl.textContent = "= " + preview;
  } else {
    resultPreviewEl.textContent = "";
  }
}


// =============================================
// LIVE RESULT — calculates on every keystroke
// =============================================

/**
 * Tries to evaluate the current expression and returns
 * a formatted number. Returns null if it fails (e.g.
 * expression is incomplete like "5 ÷").
 */
function getLiveResult() {
  try {
    // Replace our display symbols with JS math symbols
    const jsExpression = currentExpression
      .replace(/÷/g, "/")
      .replace(/×/g, "*")
      .replace(/−/g, "-");

    // Don't evaluate if the last character is an operator
    const lastChar = jsExpression.trim().slice(-1);
    if (["+", "-", "*", "/"].includes(lastChar)) return null;

    // Evaluate and format
    // eslint-disable-next-line no-eval
    const result = eval(jsExpression);
    if (!isFinite(result)) return null;

    return formatNumber(result);
  } catch (error) {
    return null; // Expression isn't ready yet
  }
}


// =============================================
// NUMBER INPUT — when a digit is pressed
// =============================================

/**
 * Adds a digit (0–9) to the current expression.
 * If the display just shows "0", it replaces it.
 * If we just got a result from "=", it starts fresh.
 */
function inputDigit(digit) {
  // After pressing "=", start a brand new expression
  if (justCalculated) {
    currentExpression = digit;
    justCalculated = false;
    clearOperatorHighlight();
  } else if (currentExpression === "0") {
    // Replace the leading zero
    currentExpression = digit;
  } else {
    // Just append the digit
    currentExpression += digit;
  }

  updateDisplay();
}


// =============================================
// DECIMAL — adds the "." point
// =============================================

/**
 * Adds a decimal point, but only if the current
 * number doesn't already have one.
 * e.g. "3.1 +" clicking "." starts a new "0."
 */
function inputDecimal() {
  // After "=", start fresh with "0."
  if (justCalculated) {
    currentExpression = "0.";
    justCalculated = false;
    updateDisplay();
    return;
  }

  // Find the last number in the expression
  const parts = currentExpression.split(/[+\-×÷]/);
  const lastPart = parts[parts.length - 1];

  // Only add "." if the current number doesn't have one already
  if (!lastPart.includes(".")) {
    // If the expression ends with an operator, start "0."
    const lastChar = currentExpression.slice(-1);
    if (["+", "−", "×", "÷"].includes(lastChar)) {
      currentExpression += "0.";
    } else {
      currentExpression += ".";
    }
    updateDisplay();
  }
}


// =============================================
// OPERATOR — handles ÷ × − +
// =============================================

/**
 * Appends an operator to the expression.
 * If the last character is already an operator,
 * it replaces it (so you can change your mind).
 */
function inputOperator(operator) {
  justCalculated = false;

  // Highlight the active operator button
  highlightOperator(operator);

  const lastChar = currentExpression.slice(-1);

  // Replace the last operator if user changed their mind
  if (["+", "−", "×", "÷"].includes(lastChar)) {
    currentExpression = currentExpression.slice(0, -1) + operator;
  } else {
    currentExpression += operator;
  }

  updateDisplay();
}


// =============================================
// CALCULATE — the "=" button
// =============================================

/**
 * Evaluates the full expression and shows the result.
 * Shows a friendly "Error" message if something goes wrong.
 */
function calculate() {
  // Remove trailing operators before calculating
  const lastChar = currentExpression.slice(-1);
  if (["+", "−", "×", "÷"].includes(lastChar)) {
    currentExpression = currentExpression.slice(0, -1);
  }

  try {
    // Swap display operators for real JS operators
    const jsExpression = currentExpression
      .replace(/÷/g, "/")
      .replace(/×/g, "*")
      .replace(/−/g, "-");

    // eslint-disable-next-line no-eval
    const result = eval(jsExpression);

    // Handle division by zero and other math errors
    if (!isFinite(result)) {
      showError("Can't divide by zero");
      return;
    }

    // Update the expression to show the result
    currentExpression = formatNumber(result);
    justCalculated    = true;

    clearOperatorHighlight();
    updateDisplay();

  } catch (error) {
    showError("Error");
  }
}


// =============================================
// UTILITY FUNCTIONS
// =============================================

/**
 * Clears everything back to "0".
 * Also resets the operator highlight.
 */
function clearAll() {
  currentExpression = "0";
  justCalculated    = false;
  clearOperatorHighlight();
  updateDisplay();
}


/**
 * Flips the sign of the current number.
 * "5" becomes "-5", and "-5" becomes "5".
 */
function toggleSign() {
  // Don't flip if display is "0" or "Error"
  if (currentExpression === "0" || currentExpression === "Error") return;

  if (currentExpression.startsWith("-")) {
    // Remove the negative sign
    currentExpression = currentExpression.slice(1);
  } else {
    // Add a negative sign
    currentExpression = "-" + currentExpression;
  }

  updateDisplay();
}


/**
 * Converts the current number to a percentage.
 * "50" becomes "0.5".
 */
function applyPercent() {
  try {
    const jsExpression = currentExpression
      .replace(/÷/g, "/")
      .replace(/×/g, "*")
      .replace(/−/g, "-");

    // eslint-disable-next-line no-eval
    const result = eval(jsExpression) / 100;
    currentExpression = formatNumber(result);
    updateDisplay();
  } catch (error) {
    // If expression is incomplete, just show nothing
  }
}


/**
 * Formats a number so it doesn't show too many decimal places.
 * Also converts scientific notation back to a regular number
 * when possible.
 *
 * Examples:
 *   1.0000000001  → "1"
 *   3.14159265    → "3.14159265"
 *   1000000       → "1000000"
 */
function formatNumber(number) {
  // Limit to 10 significant digits to avoid floating point weirdness
  const formatted = parseFloat(number.toPrecision(10));

  // Convert to string and remove trailing zeros after decimal
  return String(formatted);
}


// =============================================
// ERROR DISPLAY
// =============================================

/**
 * Shows an error message and plays a shake animation.
 */
function showError(message) {
  currentExpression = message;
  justCalculated    = true;
  updateDisplay();

  // Shake the display to signal the error
  const displayEl = document.getElementById("display");
  displayEl.classList.add("shake");

  // Remove the class so it can trigger again next time
  setTimeout(() => {
    displayEl.classList.remove("shake");
  }, 500);
}


// =============================================
// OPERATOR BUTTON HIGHLIGHT
// =============================================

/**
 * Highlights the button of the currently active operator.
 * Helps the user know which operation is queued.
 */
function highlightOperator(operator) {
  clearOperatorHighlight();
  activeOperator = operator;

  // Map operator symbol → button ID
  const operatorButtonIds = {
    "÷": "btn-divide",
    "×": "btn-multiply",
    "−": "btn-subtract",
    "+": "btn-add"
  };

  const buttonId = operatorButtonIds[operator];
  if (buttonId) {
    document.getElementById(buttonId).classList.add("active-op");
  }
}


/**
 * Removes the highlight from all operator buttons.
 */
function clearOperatorHighlight() {
  activeOperator = null;
  const operatorButtons = document.querySelectorAll(".btn-operator");
  operatorButtons.forEach(btn => btn.classList.remove("active-op"));
}


// =============================================
// RIPPLE EFFECT — visual tap feedback
// =============================================

/**
 * Creates a spreading ripple circle on any button click.
 * This makes the calculator feel satisfying to use.
 */
document.querySelectorAll(".btn").forEach(button => {
  button.addEventListener("click", function (event) {
    // Create a small circle element
    const ripple = document.createElement("span");
    ripple.classList.add("ripple");

    // Position it where the user clicked
    const rect    = button.getBoundingClientRect();
    const size    = Math.max(rect.width, rect.height);
    ripple.style.width  = ripple.style.height = size + "px";
    ripple.style.left   = (event.clientX - rect.left  - size / 2) + "px";
    ripple.style.top    = (event.clientY - rect.top   - size / 2) + "px";

    button.appendChild(ripple);

    // Remove the ripple element after the animation finishes
    setTimeout(() => ripple.remove(), 500);
  });
});


// =============================================
// KEYBOARD SUPPORT
// =============================================

/**
 * Lets users type on their keyboard instead of clicking.
 * Supports: 0–9, . + - * / Enter Escape Backspace %
 */
document.addEventListener("keydown", function (event) {
  const key = event.key;

  if (key >= "0" && key <= "9") {
    inputDigit(key);
  } else if (key === ".") {
    inputDecimal();
  } else if (key === "+") {
    inputOperator("+");
  } else if (key === "-") {
    inputOperator("−");
  } else if (key === "*") {
    inputOperator("×");
  } else if (key === "/") {
    event.preventDefault(); // Prevent browser "find" shortcut
    inputOperator("÷");
  } else if (key === "Enter" || key === "=") {
    calculate();
  } else if (key === "Escape") {
    clearAll();
  } else if (key === "Backspace") {
    handleBackspace();
  } else if (key === "%") {
    applyPercent();
  }
});

/**
 * Removes the last character from the expression.
 * If only one character remains, resets to "0".
 */
function handleBackspace() {
  if (justCalculated) {
    clearAll();
    return;
  }

  if (currentExpression.length <= 1) {
    currentExpression = "0";
  } else {
    currentExpression = currentExpression.slice(0, -1);
  }

  updateDisplay();
}


// =============================================
// LIVE CLOCK — shown in the header
// =============================================

/**
 * Updates the clock in the top-right corner every second.
 * Shows the current time in HH:MM format.
 */
function updateClock() {
  const now     = new Date();
  const hours   = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  document.getElementById("clock").textContent = hours + ":" + minutes;
}

// Run immediately so there's no 1-second delay on load
updateClock();
// Then update every second
setInterval(updateClock, 1000);


// =============================================
// INITIAL SETUP
// =============================================

// Render the starting state ("0") when the page loads
updateDisplay();
