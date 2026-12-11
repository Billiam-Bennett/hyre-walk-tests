(function () {
  "use strict";

  // Fake demo numbers. Nothing here is real and nothing leaves the page.
  var SCALE_MAX = 1.00;          // the meter bar runs up to the fake hard cap
  var RANGE_LOW = 0.27;          // normal month range, low end (fake dollars)
  var RANGE_HIGH = 0.57;         // normal month range, high end; the heavy-use warning starts above this
  var CAP = 1.00;                // Part 3: the named fake hard cap — once the total reaches this, Send is refused dead
  var RATE_PER_TOKEN = 0.00006;  // fake dollars per fake token (simple monthly door only)
  var TOKENS_OUT = 800;          // fixed fake size of the canned answer

  var total = 0;          // fake month-to-date total; lives only in this tab's memory, reload resets it to $0.00
  var mode = "monthly";   // "monthly" = simple monthly door; "byok" = bring your own key, $0 model cost

  var meterBox = document.getElementById("meterBox");
  var meterCap = document.getElementById("meterCap");
  var question = document.getElementById("question");
  var ex1 = document.getElementById("ex1");
  var ex2 = document.getElementById("ex2");
  var sendBtn = document.getElementById("sendBtn");
  var sendMsg = document.getElementById("sendMsg");
  var fill = document.getElementById("meterFill");
  var numbers = document.getElementById("meterNumbers");
  var status = document.getElementById("meterStatus");
  var meterWarn = document.getElementById("meterWarn");
  var modeLine = document.getElementById("modeLine");
  var modeMonthly = document.getElementById("modeMonthly");
  var modeByok = document.getElementById("modeByok");
  var receipt = document.getElementById("receipt");
  var receiptRoute = document.getElementById("receiptRoute");
  var receiptAnswer = document.getElementById("receiptAnswer");
  var receiptCost = document.getElementById("receiptCost");

  function fmt(n) { return "$" + n.toFixed(2); }

  // Verdicts are made in cents, the same precision the meter shows, so the
  // page's plain words always match the number on screen.
  function cents(n) { return Math.round(n * 100); }

  function tokensIn(text) {
    var t = text.trim();
    if (!t) return 0;
    return Math.max(25, Math.ceil(t.length / 4)); // rough fake token estimate
  }

  // Part 2: heavy use means the shown fake total is above the top of the normal range.
  function isHeavy() { return cents(total) > cents(RANGE_HIGH); }

  // Part 3: capped means the shown fake total has reached the $1.00 fake cap.
  function isCapped() { return cents(total) >= cents(CAP); }

  function doorName() {
    if (mode === "byok") {
      return "bring your own key — “Your key — we charge $0 for models”, so each Send adds $0.00";
    }
    return "simple monthly — we run the model, so each Send adds its fake cost";
  }

  function updateMeter() {
    var pct = Math.min(100, (total / SCALE_MAX) * 100);
    fill.style.width = pct + "%";
    var heavy = isHeavy();
    var capped = isCapped();
    var c = cents(total);
    // Part 2: the bar turns amber as soon as the total is above $0.57.
    fill.classList.toggle("heavy", heavy && !capped);
    // Part 3: the bar turns red once the total has reached the $1.00 cap.
    fill.classList.toggle("capped", capped);
    meterBox.classList.toggle("heavy", heavy && !capped);
    meterBox.classList.toggle("capped", capped);
    numbers.textContent = "Fake month total: " + fmt(total) +
      " — normal range for a month: $0.27 to $0.57 — fake hard cap: $1.00 (Send is refused dead at the cap).";
    var verdict;
    if (capped) {
      verdict = "at or past the fake $1.00 hard cap — the code just compared " + fmt(total) +
        " against $1.00 and " + fmt(total) + " is at or above $1.00, so Send is refused dead and the fake total is frozen at " + fmt(total);
    } else if (c < cents(RANGE_LOW)) {
      verdict = "below the normal range ($0.27 to $0.57) — a quiet fake month so far";
    } else if (c <= cents(RANGE_HIGH)) {
      verdict = "inside the normal range ($0.27 to $0.57)";
    } else {
      verdict = "above the normal range ($0.27 to $0.57) — the code just compared " + fmt(total) +
        " against $0.57 and " + fmt(total) + " is higher, so the amber heavy-use warning in this box is showing";
    }
    status.textContent = "Where the fake total stands: " + fmt(total) + " — " + verdict + ".";
    if (heavy) {
      meterWarn.hidden = false;
      meterWarn.textContent =
        "Heavy-use warning (fake): the fake month total is now " + fmt(total) +
        ". The code just checked it against $0.57, the top of the normal range for a month, and " +
        fmt(total) + " is above $0.57 — so this warning is showing. Plain words: this fake month is running heavy. " +
        "This warning does not stop Send; it only tells you plainly that use is heavy." +
        (capped ? " The red $1.00 cap line is the stronger stop that is now also showing." : "");
    } else {
      meterWarn.hidden = true;
    }
    if (capped) {
      meterCap.hidden = false;
      meterCap.textContent =
        "Hard cap reached (fake): the fake month total is " + fmt(total) +
        ". The code just checked it against the $1.00 fake cap and " + fmt(total) +
        " is at or above $1.00 — so Send is now refused dead. Plain words: this fake month hit its $1.00 cap. " +
        "Pressing Send now gets a plain refusal, the total does not move, and no receipt is written. " +
        "This refusal applies in both doors while the total sits at the cap. Reload this page to reset the fake meter to $0.00.";
    } else {
      meterCap.hidden = true;
    }
    modeLine.textContent = "Door open right now: " + doorName() +
      ". The meter keeps running underneath either door; only the simple monthly door can move the total.";
    sendBtn.classList.toggle("capped", capped);
  }

  function setMode(m) {
    mode = m;
    modeMonthly.classList.toggle("active", mode === "monthly");
    modeByok.classList.toggle("active", mode === "byok");
    modeMonthly.setAttribute("aria-pressed", mode === "monthly" ? "true" : "false");
    modeByok.setAttribute("aria-pressed", mode === "byok" ? "true" : "false");
    sendMsg.textContent = "";
    updateMeter();
  }

  modeMonthly.addEventListener("click", function () { setMode("monthly"); });
  modeByok.addEventListener("click", function () { setMode("byok"); });

  ex1.addEventListener("click", function () {
    question.value = "Plan my Saturday: I have a free morning, two kids, and it may rain in the afternoon.";
    sendMsg.textContent = "";
  });
  ex2.addEventListener("click", function () {
    // One big paste, built here so nobody has to type or paste a wall of text.
    // Sized so a single Send counts the fake total past $0.57, which is what
    // makes the amber heavy-use warning on the meter appear; sent twice, the
    // second Send carries the total past the $1.00 cap (the overshoot edge).
    var unit = "One long pasted note, repeated to make this single Send big: the quick brown fox jumps over the lazy dog. ";
    var bigText = "";
    while (bigText.length < 40000) { bigText += unit; }
    question.value = bigText;
    sendMsg.textContent = "";
  });

  sendBtn.addEventListener("click", function () {
    // Part 3 first: at the $1.00 fake cap, Send is refused dead — checked before
    // anything else, so the refusal applies no matter what is in the box.
    if (isCapped()) {
      sendMsg.textContent = "Send refused — the fake month total has reached the $1.00 fake cap (it is " +
        fmt(total) + "; the code compared that against $1.00 and it is at or above it). " +
        "Nothing was sent, nothing was counted, the total did not move, and no receipt was written. " +
        "This refusal applies in both doors while the fake total sits at the cap. " +
        "Reload this page to reset the fake meter to $0.00.";
      updateMeter();
      return;
    }
    var text = question.value;
    if (!text.trim()) {
      sendMsg.textContent = "The box is empty — type a question or tap an example first. Nothing was sent and nothing was counted.";
      return;
    }
    var tin = tokensIn(text);
    var tokens = tin + TOKENS_OUT;
    // The your-key door charges $0 for models, ever; the monthly door charges the fake rate.
    var cost = (mode === "byok") ? 0 : tokens * RATE_PER_TOKEN;
    total += cost;

    var shown = text.length > 90 ? text.slice(0, 90) + "…" : text;
    receiptRoute.textContent = "Where it went: the canned demo answer on this page — because this demo has no real models wired, nothing leaves the page.";
    receiptAnswer.textContent = "Demo answer (fake): you asked “" + shown + "”. In the real build a model would answer here; in this demo nothing is sent anywhere.";
    if (mode === "byok") {
      receiptCost.textContent = "This Send used " + tokens + " fake tokens (" + tin +
        " from your question + " + TOKENS_OUT + " for the fake answer), but the open door is bring your own key — “Your key — we charge $0 for models.” " +
        "So this Send added $0.00 and the fake month total stays at " + fmt(total) + ". The meter above still shows this total.";
    } else {
      receiptCost.textContent = "This Send used " + tokens + " fake tokens (" + tin +
        " from your question + " + TOKENS_OUT + " for the fake answer) = " + fmt(cost) +
        " fake, added to the meter. Fake month total is now " + fmt(total) + ".";
      if (isHeavy()) {
        receiptCost.textContent += " That is above the top of the normal range ($0.57), so the amber heavy-use warning on the meter is now showing.";
      }
    }
    // Part 3, overshoot edge stated plainly: the crossing Send still counts; a
    // single big paste can jump the total past $1.00 in one step, and from then
    // on every Send is refused dead with the total frozen.
    if (isCapped()) {
      receiptCost.textContent += " This single Send carried the fake month total to " + fmt(total) +
        ", at or past the $1.00 fake cap — one big paste can jump past the cap in a single step (that is the huge-paste overshoot edge). " +
        "From now on Send is refused dead: the total is frozen at " + fmt(total) + " and no further Send is counted.";
      sendMsg.textContent = "This Send went through and counted, and it landed the fake total at or past the $1.00 cap (" +
        fmt(total) + "). From now on Send is refused dead — press it again to see the plain refusal.";
    } else {
      sendMsg.textContent = "";
    }
    receipt.hidden = false;
    updateMeter();
  });

  updateMeter();
})();
