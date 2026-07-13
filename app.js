const items = [
  { id: "flight-bari", category: "Flights", tag: "best value", title: "Early bird to Bari", meta: "TLV → BRI · 3h 10m · nonstop", price: 242, art: "sea", symbol: "✈" },
  { id: "stay-seta", category: "Hotels", tag: "quiet favorite", title: "Casa Seta", meta: "7 nights · Polignano old town", price: 812, art: "stay", symbol: "⌂" },
  { id: "caves-coast", category: "Activities", tag: "worth the detour", title: "Caves + coastline", meta: "boat day · small group · 4h", price: 76, art: "activity", symbol: "∿" },
  { id: "lunch-antic", category: "Food", tag: "local secret", title: "Sunday at L’Antica", meta: "long lunch · Monopoli · 13:30", price: 64, art: "food", symbol: "◌" },
  { id: "esim-rail", category: "Essentials", tag: "future you", title: "The smart little kit", meta: "eSIM · rail pass · airport ride", price: 39, art: "essential", symbol: "✦" },
];

const itinerary = [
  { day: "01", date: "SAT", title: "Arrive gently", weather: "☼ 26° · sea breeze", slots: [["12:20", "Touch down in Bari", "locked", "Your only job is to get there."], ["16:00", "Check in + exhale", "open", "Casa Seta · Polignano"], ["19:30", "Aperitivo by the water", "open", "No reservation required."]] },
  { day: "02", date: "SUN", title: "A long lunch kind of day", weather: "☼ 25° · clear", slots: [["09:30", "Coffee, then wander", "open", "Let the old town pick the route."], ["13:30", "Sunday at L’Antica", "locked", "A table worth keeping."], ["17:00", "Beach until golden", "open", "Cala Paura · bring a towel."]] },
  { day: "03", date: "MON", title: "Out on the water", weather: "◒ 24° · light cloud", slots: [["10:00", "Caves + coastline", "locked", "Small boat, big blue."], ["15:30", "Granita + a book", "open", "Monopoli harbor."], ["20:00", "Find the best pasta", "open", "Ask someone local."]] },
  { day: "04", date: "TUE", title: "The inland detour", weather: "☼ 27° · warm", slots: [["09:00", "Train to Ostuni", "open", "White walls, slow steps."], ["13:00", "Lunch in the shade", "open", "The table with the lemons."], ["18:30", "Back to the sea", "open", "One more swim."]] },
  { day: "05", date: "WED", title: "Make your own weather", weather: "☼ 27° · clear", slots: [["10:30", "A completely free morning", "open", "This is the plan."], ["15:00", "Market snack mission", "open", "Choose by smell."], ["20:30", "Last-night dinner", "open", "Dress like you mean it."]] },
];

const state = { filter: "All", saved: new Set(), activeDay: 0, budget: 2400, toastTimer: null };
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function money(value) { return `$${value.toLocaleString("en-US")}`; }
function titleCaseDestination(value) { return value.split(",")[0].trim() || "Your destination"; }
function formatDate(value) {
  if (!value) return "Choose a date";
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}
function rangeLabel(start, end) {
  if (!start || !end) return "Choose your dates";
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  const nights = Math.max(0, Math.round((endDate - startDate) / 86400000));
  const sameYear = startDate.getFullYear() === endDate.getFullYear();
  const dateOptions = { day: "numeric", month: "short" };
  const first = new Intl.DateTimeFormat("en-GB", dateOptions).format(startDate);
  const last = new Intl.DateTimeFormat("en-GB", { ...dateOptions, year: "numeric" }).format(endDate);
  return `${first} — ${last} · ${nights} night${nights === 1 ? "" : "s"}`;
}
function showToast(message) {
  $("#toastMessage").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2600);
}
function currentTrip() {
  const form = new FormData($("#tripForm"));
  return { destination: form.get("destination")?.trim() || "Your destination", origin: form.get("origin")?.trim() || "Your city", start: form.get("startDate"), end: form.get("endDate"), travellers: Number(form.get("travellers")) || 1, style: form.get("style") || "slow" };
}
function styleLabel(style) { return { slow: "slow + sunny", curious: "curious + full", local: "local + low-key" }[style] || "slow + sunny"; }
function savedItems() { return items.filter((item) => state.saved.has(item.id)); }
function savedTotal() { return savedItems().reduce((sum, item) => sum + item.price, 0); }

function renderCards() {
  const filtered = state.filter === "All" ? items : items.filter((item) => item.category === state.filter);
  $("#resultGrid").innerHTML = filtered.map((item, index) => `
    <article class="result-card" style="animation-delay:${index * 55}ms">
      <div class="card-art ${item.art}"><span class="card-tag">${item.tag}</span><span class="art-symbol" aria-hidden="true">${item.symbol}</span><button class="save-card ${state.saved.has(item.id) ? "saved" : ""}" type="button" data-save="${item.id}" aria-label="${state.saved.has(item.id) ? "Remove" : "Save"} ${item.title}">${state.saved.has(item.id) ? "✓" : "+"}</button></div>
      <div class="card-content"><span class="mono">${item.category.toUpperCase()}</span><h3>${item.title}</h3><p>${item.meta}</p><div class="card-bottom"><span class="card-price">${money(item.price)} <small>/ person</small></span><button class="add-button ${state.saved.has(item.id) ? "added" : ""}" type="button" data-save="${item.id}">${state.saved.has(item.id) ? "Added ✓" : "Add to trip"}</button></div></div>
    </article>`).join("");
}
function renderSummary() {
  const trip = currentTrip();
  const name = titleCaseDestination(trip.destination);
  const total = savedTotal();
  $("#previewDestination").textContent = trip.destination;
  $("#previewDates").textContent = `${rangeLabel(trip.start, trip.end)} · ${trip.travellers} traveler${trip.travellers === 1 ? "" : "s"}`;
  $("#snapshotDestination").textContent = name;
  const nights = trip.start && trip.end ? Math.max(0, Math.round((new Date(`${trip.end}T12:00:00`) - new Date(`${trip.start}T12:00:00`)) / 86400000)) : 0;
  $("#snapshotStyle").textContent = `${styleLabel(trip.style)} · ${nights || 7} nights`;
  $("#snapshotBudget").textContent = money(state.budget + total);
  $("#budgetBar").style.width = `${Math.min(94, 26 + total / 35)}%`;
  $("#snapshotFlights").textContent = savedItems().filter((item) => item.category === "Flights").length;
  $("#snapshotStays").textContent = savedItems().filter((item) => item.category === "Hotels").length;
  $("#snapshotIdeas").textContent = savedItems().filter((item) => !["Flights", "Hotels"].includes(item.category)).length;
  $("#snapshotMessage").textContent = total ? `${savedItems().length} find${savedItems().length === 1 ? "" : "s"} saved · keep exploring.` : "Your first finds are waiting.";
  $("#savedCount").textContent = state.saved.size;
  $("#savedTotal").textContent = money(total);
  const dot = $("#formStatusDot");
  const indicator = $(".save-indicator");
  dot.classList.toggle("saved", Boolean(total));
  indicator.classList.toggle("saved", Boolean(total));
  $("#formStatus").textContent = total ? "saved finds" : "draft";
}
function renderSaved() {
  const selected = savedItems();
  $("#savedList").innerHTML = selected.length ? selected.map((item) => `<div class="saved-entry"><div><span class="mono">${item.category.toUpperCase()}</span><strong>${item.title}</strong><small>${item.meta}</small></div><div><strong>${money(item.price)}</strong><button class="saved-remove" type="button" data-save="${item.id}">remove</button></div></div>`).join("") : `<div class="saved-empty"><div><div class="empty-mark">+</div><strong>Your shortlist is still open.</strong><p>Add a few anchors and let the rest unfold.</p></div></div>`;
  $("#savedTotal").textContent = money(savedTotal());
}
function renderItinerary() {
  const selected = itinerary[state.activeDay];
  $("#dayTabs").innerHTML = itinerary.map((day, index) => `<button class="day-tab ${index === state.activeDay ? "active" : ""}" type="button" role="tab" aria-selected="${index === state.activeDay}" data-day="${index}"><span>${day.day}</span><strong>${day.date}</strong></button>`).join("");
  $("#itineraryKicker").textContent = `DAY ${selected.day} / ${selected.date === "SAT" ? "SATURDAY" : selected.date}`;
  $("#itineraryHeading").textContent = selected.title;
  $(".weather-chip").textContent = selected.weather;
  $("#itineraryList").innerHTML = selected.slots.map(([time, title, status, detail]) => `<article class="itinerary-item"><span class="item-status ${status === "locked" ? "locked" : ""}"></span><span class="mono">${time} · ${status === "locked" ? "LOCKED IN" : "ROOM TO ROAM"}</span><h4>${title}</h4><p>${detail}</p></article>`).join("");
}
function updateChecklist() {
  const checked = $$("#checklist input:checked").length;
  $("#checklistProgress").textContent = `${checked} / 5 done`;
}
function openSaved() { renderSaved(); $("#savedDrawer").classList.add("open"); $("#savedDrawer").setAttribute("aria-hidden", "false"); $("#drawerOverlay").hidden = false; document.body.classList.add("drawer-open"); }
function closeSaved() { $("#savedDrawer").classList.remove("open"); $("#savedDrawer").setAttribute("aria-hidden", "true"); $("#drawerOverlay").hidden = true; document.body.classList.remove("drawer-open"); }
function openHelp() { $("#modalBackdrop").hidden = false; $(".help-modal .button").focus(); }
function closeHelp() { $("#modalBackdrop").hidden = true; }
function selectStep(step) { $$(".rail-step").forEach((button) => button.classList.toggle("active", Number(button.dataset.step) === step)); $("#progressText").textContent = `0${step} / 04`; const targets = { 1: "destination", 2: "startDate", 3: "style", 4: "journey" }; const target = document.getElementById(targets[step]); if (target) { target.scrollIntoView({ behavior: "smooth", block: "center" }); if (target.focus) target.focus({ preventScroll: true }); } }
function setFilter(filter) { state.filter = filter; $$(".filter-button").forEach((button) => button.classList.toggle("active", button.dataset.filter === filter)); renderCards(); }
function toggleSaved(id) { if (state.saved.has(id)) { state.saved.delete(id); showToast("Removed from your ledger."); } else { state.saved.add(id); showToast("Added to your ledger."); } renderCards(); renderSummary(); renderSaved(); }

document.addEventListener("click", (event) => {
  const saveTarget = event.target.closest("[data-save]");
  if (saveTarget) return toggleSaved(saveTarget.dataset.save);
  const scrollTarget = event.target.closest("[data-scroll]");
  if (scrollTarget) { const target = $(`#${scrollTarget.dataset.scroll}`); target?.scrollIntoView({ behavior: "smooth" }); return; }
  const filterTarget = event.target.closest("[data-filter]");
  if (filterTarget) return setFilter(filterTarget.dataset.filter);
  const dayTarget = event.target.closest("[data-day]");
  if (dayTarget) { state.activeDay = Number(dayTarget.dataset.day); return renderItinerary(); }
  const stepTarget = event.target.closest("[data-step]");
  if (stepTarget) return selectStep(Number(stepTarget.dataset.step));
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "saved") return openSaved();
  if (action === "close-saved") return closeSaved();
  if (action === "help") return openHelp();
  if (action === "profile") { showToast("Your travel profile is ready for the next trip."); return; }
  if (action === "close-modal") return closeHelp();
  if (action === "demo") { openHelp(); return; }
  if (action === "refresh") { showToast("Snapshot refreshed — you’re on a good path."); return; }
  if (action === "add-slot") { showToast("A blank space is the most useful part of the plan."); return; }
  if (action === "toast") { navigator.clipboard?.writeText(location.href); showToast("Share link copied to your clipboard."); return; }
});

$("#tripForm").addEventListener("submit", (event) => { event.preventDefault(); const trip = currentTrip(); if (trip.end && trip.start && trip.end < trip.start) return showToast("Your return date needs to come after departure."); $("#snapshotMessage").textContent = "Your trip is taking shape."; showToast(`${trip.destination} is now on the map.`); renderSummary(); });
$("#tripForm").addEventListener("change", (event) => { if (event.target.name === "style") { $$(".style-option").forEach((label) => label.classList.toggle("selected", label.querySelector("input").checked)); } renderSummary(); });
$("#tripForm").addEventListener("input", renderSummary);
$("#checklist").addEventListener("change", updateChecklist);
$("#drawerOverlay").addEventListener("click", closeSaved);
$("#modalBackdrop").addEventListener("click", (event) => { if (event.target === $("#modalBackdrop")) closeHelp(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") { closeSaved(); closeHelp(); } });

renderCards();
renderSummary();
renderItinerary();
updateChecklist();
