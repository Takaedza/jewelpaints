import "../shell.js";
import { state } from "../state/store.js";
import {
  showQuoteStep,
  renderRooms,
  renderOpenings,
  populateProductSelect,
  generateQuote,
  saveProject,
  renderQuoteSummary,
} from "../modules/quote.js";
import { recalcQuote } from "../modules/calculator.js";
import { checkWeatherAdvisory, suggestColors } from "../modules/api.js";
import { proceedPayment } from "../modules/orders.js";

const params = new URLSearchParams(window.location.search);

// 1. Handle category/finish deep-link from home tiles
const cat = params.get("category");
const finish = params.get("finish");
if (cat === "interior" || cat === "exterior") {
  document.getElementById("qCategory").value = cat;
  state.quoteData.category = cat;
}
if (finish) {
  document.getElementById("qFinish").value = finish;
  state.quoteData.finish = finish;
}

// 2. Handle "loaded project" / "loaded quote" carried from dashboard
const pendingProject = sessionStorage.getItem("jp_load_project");
if (pendingProject) {
  sessionStorage.removeItem("jp_load_project");
  try {
    const project = JSON.parse(pendingProject);
    if (Array.isArray(project.rooms)) state.quoteData.rooms = project.rooms;
    if (Array.isArray(project.openings))
      state.quoteData.openings = project.openings;
    document.getElementById("qCustomerName").value = project.name || "";
  } catch {
    sessionStorage.removeItem("jp_load_project");
  }
}

const pendingQuote = sessionStorage.getItem("jp_view_quote");
if (pendingQuote) {
  sessionStorage.removeItem("jp_view_quote");
  try {
    state.calculatedQuote = JSON.parse(pendingQuote);
  } catch {
    state.calculatedQuote = null;
  }
}

// 3. Initialize the wizard
renderRooms();
renderOpenings();
populateProductSelect();
recalcQuote();
checkWeatherAdvisory(document.getElementById("weatherCity").value);

if (state.calculatedQuote) {
  renderQuoteSummary(state.calculatedQuote);
  showQuoteStep(4);
} else if (params.get("step") === "4") {
  showQuoteStep(3);
} else {
  showQuoteStep(1);
}

// 4. Wizard events
document.getElementById("addRoomBtn").addEventListener("click", () => {
  state.quoteData.rooms.push({ length: "", width: "", height: "", count: 1 });
  renderRooms();
});
document.getElementById("addOpeningBtn").addEventListener("click", () => {
  state.quoteData.openings.push({ type: "door", area: "" });
  renderOpenings();
});
document
  .getElementById("saveProjectBtn")
  .addEventListener("click", saveProject);

document.getElementById("toStep2").addEventListener("click", () => {
  const valid = state.quoteData.rooms.some(
    (r) => r.length > 0 && r.width > 0 && r.height > 0,
  );
  if (!valid) return alert("Please enter at least one room with dimensions.");
  showQuoteStep(2);
});
document
  .getElementById("backToStep1")
  .addEventListener("click", () => showQuoteStep(1));
document.getElementById("toStep3").addEventListener("click", () => {
  populateProductSelect();
  showQuoteStep(3);
});
document
  .getElementById("backToStep2")
  .addEventListener("click", () => showQuoteStep(2));
document
  .getElementById("backToStep3")
  .addEventListener("click", () => showQuoteStep(3));
document
  .getElementById("generateQuoteBtn")
  .addEventListener("click", generateQuote);
document
  .getElementById("proceedPaymentBtn")
  .addEventListener("click", proceedPayment);

// 5. Paint selection
document.getElementById("qCategory").addEventListener("change", () => {
  state.quoteData.category = document.getElementById("qCategory").value;
  populateProductSelect();
});
document.getElementById("qFinish").addEventListener("change", () => {
  state.quoteData.finish = document.getElementById("qFinish").value;
  populateProductSelect();
});
document.getElementById("qProduct").addEventListener("change", () => {
  state.quoteData.productId = document.getElementById("qProduct").value;
  recalcQuote();
});
document.getElementById("qCoats").addEventListener("input", recalcQuote);
document
  .getElementById("suggestColorsBtn")
  .addEventListener("click", suggestColors);
document.getElementById("checkWeatherBtn").addEventListener("click", () => {
  checkWeatherAdvisory(document.getElementById("weatherCity").value);
});
