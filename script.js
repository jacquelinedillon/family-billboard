"use strict";
/* Family Billboard watcher app — everything added here is device-local (localStorage). */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const KEYS = { age: "fb_age", food: "fb_food", health: "fb_health", photos: "fb_photos",
  ideas: "fb_ideas", chat: "fb_chat", plans: "fb_plans", places: "fb_places", seeded: "fb_seeded_v2",
  ui: "fb_ui", recipeFavs: "fb_recipe_favs", supabase: "fb_supabase" };

function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
  catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { alert("This device's storage is full — try a smaller photo, or clear old entries at the bottom of the page."); return false; }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const localISO = (d) => d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
const todayISO = () => localISO(new Date());
function daysAgoISO(n) { const d = new Date(); d.setDate(d.getDate() - n); return localISO(d); }
function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T12:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });
}
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

/* ---------- Recipes (kid-friendly Kitchen Grimoire summaries) ---------- */
const RECIPES = [
  { id: "margherita", icon: "🍕", name: "Margherita Plus Pizza",
    blurb: "Tomato, mozzarella and basil — simple and perfect. Pizza night hero, Mondays & Wednesdays.",
    steps: "Stretch dough, spread tomato sauce, add mozzarella, bake hot (500–550°F) 8–12 minutes, finish with basil and a drizzle of olive oil.",
    links: [["meat-sauce", "Try a meat-sauce pizza →"], ["salads", "Serve with a salad →"]] },
  { id: "shawarma", icon: "🥙", name: "Loaded Shawarma Bowl",
    blurb: "Rice, shawarma-spiced chicken, crunchy veggies, pickles and garlic yogurt sauce. A family favourite under $25 of groceries.",
    steps: "Season chicken with paprika, cumin, turmeric, garlic and cinnamon; pan-fry until edges crisp. Serve over turmeric rice with lettuce, tomato, onion, pickles and sauce.",
    links: [["tzatziki", "Make the tzatziki sauce →"], ["salads", "Add a crunchy salad →"]] },
  { id: "tzatziki", icon: "🥒", name: "Homemade Tzatziki",
    blurb: "Greek yogurt, cucumber, lemon, garlic and dill. Great with pita, bowls and salads.",
    steps: "Grate half a cucumber, salt 10 minutes, squeeze dry. Stir into 1 cup Greek yogurt with garlic, 1 tbsp lemon, 1 tbsp olive oil, dill, salt and pepper. Rest 30 minutes.",
    links: [["shawarma", "Spoon it on a shawarma bowl →"], ["salads", "Drizzle on salads →"]] },
  { id: "salads", icon: "🥗", name: "Salads of All Sorts",
    blurb: "We like salads of all sorts: chopped garden, egg & veggie, cheese-tomato-pepper bowls and more.",
    steps: "Chop what you have — lettuce, carrot ribbons, cucumber, tomato, onion, cheese or egg — toss with a simple lemon-olive oil dressing. Crunchy and colourful wins.",
    links: [["tzatziki", "Tzatziki dressing idea →"], ["margherita", "Pizza + salad night →"]] },
  { id: "meat-sauce", icon: "🍝", name: "Classic Meat Sauce",
    blurb: "A full, classic meat sauce for pasta nights — and amazing on pizza too.",
    steps: "Brown ground meat with onion and garlic, add crushed tomatoes, oregano, basil, salt and a pinch of sugar. Simmer low and slow until rich and thick.",
    links: [["margherita", "Meat-sauce pizza →"], ["salads", "Balance with a salad →"]] },
  { id: "breakfast", icon: "🍳", name: "Family Breakfast Plate",
    blurb: "Eggs, toast, fruit and something cosy to drink — weekend mornings done right.",
    steps: "Cook eggs your favourite way, toast bread, add fruit or berries, and sit down together. Omelette + toast + fruit is a classic.",
    links: [["salads", "Add a fresh side →"]] }
];
const recipeName = (id) => { const r = RECIPES.find((x) => x.id === id); return r ? r.icon + " " + r.name : ""; };

/* ---------- Seed favourites (once) ---------- */
if (!localStorage.getItem(KEYS.seeded)) {
  save(KEYS.food, [
    { id: uid(), type: "meal", name: "Pizza night favourite", who: "Family", date: daysAgoISO(1), recipe: "margherita", img: "assets/food-pizza.jpg" },
    { id: uid(), type: "meal", name: "Penne in tomato sauce", who: "Family", date: daysAgoISO(3), recipe: "meat-sauce", img: "assets/food-pasta.jpg" },
    { id: uid(), type: "meal", name: "Breakfast plate with fruit", who: "Family", date: daysAgoISO(5), recipe: "breakfast", img: "assets/food-breakfast.jpg" },
    { id: uid(), type: "meal", name: "Wooden-board pizza", who: "Family", date: daysAgoISO(9), recipe: "margherita", img: "assets/food-pizza2.jpg" },
    { id: uid(), type: "water", name: "Glass of water", who: "Family", date: todayISO(), recipe: "", img: "" }
  ]);
  save(KEYS.health, [
    { id: uid(), type: "steps", amount: 4502, who: "Jacqueline", date: daysAgoISO(2) },
    { id: uid(), type: "steps", amount: 4259, who: "Jacqueline", date: daysAgoISO(3) },
    { id: uid(), type: "walk", amount: 30, who: "Family", date: daysAgoISO(1) },
    { id: uid(), type: "play", amount: 45, who: "Family", date: todayISO() }
  ]);
  save(KEYS.ideas, [
    { id: uid(), kind: "🌲 Trip", text: "Algonquin trail + picnic day", who: "Family", hearts: 3 },
    { id: uid(), kind: "🍕 Food", text: "Invent a brand-new pizza topping combo", who: "Family", hearts: 2 },
    { id: uid(), kind: "🎨 Fun", text: "Draw the cat as a superhero", who: "Kiddo", hearts: 1 }
  ]);
  save(KEYS.chat, [
    { id: uid(), who: "Jacqueline", text: "Welcome to our Family Billboard! 💌", at: Date.now() - 86400000 },
    { id: uid(), who: "Michael", text: "Pizza night Monday — new toppings, never the same twice 🍕", at: Date.now() - 43200000 }
  ]);
  save(KEYS.places, [
    { id: uid(), name: "Algonquin Park", kind: "✨ Wish trip", note: "Trees, lakes, trails and starry skies.", lat: 45.84, lng: -78.38 },
    { id: uid(), name: "Ottawa area", kind: "💚 Favourite", note: "Home base adventures, markets and river walks.", lat: 45.42, lng: -75.70 },
    { id: uid(), name: "Carleton Place", kind: "🍽️ Yummy memory", note: "Doughnut and pizza memories.", lat: 45.13, lng: -76.15 },
    { id: uid(), name: "Germany", kind: "✨ Wish trip", note: "A someday adventure on our wish list.", lat: 52.52, lng: 13.40 },
    { id: uid(), name: "British Columbia", kind: "✨ Wish trip", note: "Mountains and ocean air, one day soon.", lat: 48.43, lng: -123.37 }
  ]);
  localStorage.setItem(KEYS.seeded, "1");
}

const loadArr = (k) => { const v = load(k, []); return Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []; };
let food = loadArr(KEYS.food), health = loadArr(KEYS.health), photos = loadArr(KEYS.photos),
    ideas = loadArr(KEYS.ideas), chat = loadArr(KEYS.chat), plans = loadArr(KEYS.plans),
    places = loadArr(KEYS.places);
let foodRange = "week", healthRange = "week", placeFilter = "all";

/* ---------- Age modes ---------- */
const AGE_NOTES = {
  little: "🧸 Little Kids mode: big buttons, simple words. Ask a grown-up to help type!",
  growing: "🌱 Growing mode: log food, movement, photos and ideas — with a grown-up nearby for cooking.",
  teens: "🎧 Teens mode: full logs, charts and cookbook. Make it yours.",
  grown: "👑 Grown-ups mode: everything, plus device data controls in the footer."
};
function setAge(mode) {
  document.body.dataset.age = mode;
  save(KEYS.age, mode);
  $$("[data-age-mode]").forEach((b) => b.classList.toggle("is-active", b.dataset.ageMode === mode));
  $$("[data-copy-little]").forEach((n) => { const t = n.dataset["copy" + mode[0].toUpperCase() + mode.slice(1)]; if (t) n.textContent = t; });
  $("#age-note").textContent = AGE_NOTES[mode] || "";
}
$$("[data-age-mode]").forEach((b) => b.addEventListener("click", () => setAge(b.dataset.ageMode)));
setAge(load(KEYS.age, "growing"));

/* ---------- Image handling: preview + shrink for storage ---------- */
function readImage(file, maxPx, cb) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
      if (scale >= 1 && file.size < 350000) { cb(reader.result); return; }
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL("image/jpeg", 0.82));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
function wirePreview(inputId, previewId) {
  const input = $(inputId), preview = $(previewId);
  input.addEventListener("change", () => {
    if (input.files[0]) readImage(input.files[0], 900, (url) => { preview.src = url; preview.hidden = false; preview.dataset.dataUrl = url; });
  });
  return preview;
}
const photoPreview = wirePreview("#photo-file", "#photo-preview");
const foodPreview = wirePreview("#food-file", "#food-preview");

/* ---------- Lightbox ---------- */
const dialog = $("#lightbox");
function openLightbox(src, caption) {
  $("#lightbox-img").src = src; $("#lightbox-img").alt = caption || "";
  $("#lightbox-caption").textContent = caption || "";
  if (typeof dialog.showModal === "function") dialog.showModal();
}
$("#lightbox-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
function photoCard(src, caption, sub, onDelete) {
  const card = el("button", "card"); card.type = "button";
  const img = el("img"); img.src = src; img.alt = caption || "Family photo"; img.loading = "lazy";
  card.append(img, el("span", null, caption || "Family photo"));
  if (sub) card.append(el("small", null, sub));
  card.addEventListener("click", () => openLightbox(src, caption));
  if (onDelete) {
    const del = el("span", "delete-btn", "Remove");
    del.setAttribute("role", "button");
    del.addEventListener("click", (e) => { e.stopPropagation(); onDelete(); });
    card.append(del);
  }
  return card;
}
$$("#photo-gallery .card").forEach((card) => card.addEventListener("click", () => {
  const img = card.querySelector("img"); openLightbox(img.src, card.dataset.caption || img.alt);
}));

/* ---------- Photos ---------- */
function renderPhotos() {
  $$("#photo-gallery .card--added").forEach((n) => n.remove());
  photos.forEach((p) => {
    const card = photoCard(p.img, p.caption, "Added on this device", () => {
      photos = photos.filter((x) => x.id !== p.id); save(KEYS.photos, photos); renderAll();
    });
    card.classList.add("card--added");
    $("#photo-gallery").append(card);
  });
}
$("#photo-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const url = photoPreview.dataset.dataUrl;
  if (!url) { alert("Choose a picture first 📸"); return; }
  photos.unshift({ id: uid(), img: url, caption: $("#photo-caption").value.trim() || "Family photo" });
  if (save(KEYS.photos, photos)) { e.target.reset(); photoPreview.hidden = true; delete photoPreview.dataset.dataUrl; renderAll(); }
});

/* ---------- Food log ---------- */
const FOOD_ICONS = { meal: "🍽️", snack: "🍪", drink: "🧃", water: "💧" };
function inRange(iso, range) {
  if (range === "all") return true;
  const d = new Date((iso || todayISO()) + "T12:00:00"), now = new Date();
  const days = { week: 7, month: 31, year: 366 }[range] || 7;
  return (now - d) / 86400000 < days && d <= new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
}
/* General-area coordinates for known seeded places (town/park/region level only). */
const KNOWN_PLACES = { "Algonquin Park": [45.84, -78.38], "Ottawa area": [45.42, -75.70],
  "Carleton Place": [45.13, -76.15], "Germany": [52.52, 13.40], "British Columbia": [48.43, -123.37] };
let placesChanged = false;
places.forEach((p) => { if ((p.lat == null || p.lng == null) && KNOWN_PLACES[p.name]) {
  p.lat = KNOWN_PLACES[p.name][0]; p.lng = KNOWN_PLACES[p.name][1]; placesChanged = true; } });
if (placesChanged) save(KEYS.places, places);

/* Time buckets for range charts: week=7 days, month=4 weeks, year=12 months, all=by year. */
function timeBuckets(range) {
  const now = new Date(), buckets = [];
  if (range === "week") for (let i = 6; i >= 0; i--) { const iso = daysAgoISO(i);
    buckets.push({ label: new Date(iso + "T12:00:00").toLocaleDateString("en-CA", { weekday: "short" }),
      test: (iso2) => iso2 === iso }); }
  else if (range === "month") for (let w = 3; w >= 0; w--) { const hi = w * 7, lo = hi + 6;
    buckets.push({ label: w === 0 ? "This wk" : w + " wk ago",
      test: (iso) => { const d = (now - new Date(iso + "T12:00:00")) / 86400000; return d >= hi && d <= lo + 0.99; } }); }
  else if (range === "year") for (let m = 11; m >= 0; m--) { const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    buckets.push({ label: d.toLocaleDateString("en-CA", { month: "short" }),
      test: (iso) => { const x = new Date(iso + "T12:00:00"); return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth(); } }); }
  else { const years = [...new Set([...food, ...health].map((x) => (x.date || "").slice(0, 4)).filter(Boolean))].sort();
    (years.length ? years : [String(now.getFullYear())]).forEach((y) =>
      buckets.push({ label: y, test: (iso) => (iso || "").slice(0, 4) === y })); }
  return buckets;
}
function drawBars(container, buckets, values, format) {
  container.replaceChildren();
  const max = Math.max(1, ...values);
  buckets.forEach((b, i) => {
    const col = el("div", "chart__col");
    col.append(el("b", null, values[i] ? format(values[i]) : "·"));
    const bar = el("div", "chart__bar"); bar.style.height = Math.max(3, (values[i] / max) * 100) + "%";
    col.append(bar, el("small", null, b.label));
    container.append(col);
  });
}
function renderFood() {
  const shown = food.filter((f) => inRange(f.date, foodRange))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const counts = { meal: 0, snack: 0, drink: 0, water: 0 };
  shown.forEach((f) => { if (counts[f.type] != null) counts[f.type]++; });
  const label = { week: "This week", month: "This month", year: "This year", all: "All time" }[foodRange];
  $("#food-totals").replaceChildren(
    el("span", null, label + ": " + shown.length + " entries"),
    el("span", null, "🍽️ " + counts.meal + " meals"), el("span", null, "🍪 " + counts.snack + " snacks"),
    el("span", null, "🧃 " + counts.drink + " drinks"), el("span", null, "💧 " + counts.water + " glasses of water"));
  const buckets = timeBuckets(foodRange);
  $("#food-chart-title").textContent = "Entries over time — " + label.toLowerCase();
  drawBars($("#food-chart"), buckets,
    buckets.map((b) => food.filter((f) => b.test(f.date || todayISO())).length), (v) => String(v));
  const gallery = $("#food-gallery"); gallery.replaceChildren();
  shown.filter((f) => f.img).slice(0, 8).forEach((f) =>
    gallery.append(photoCard(f.img, f.name, fmtDate(f.date) + " · " + f.who)));
  const list = $("#food-list"); list.replaceChildren();
  if (!shown.length) list.append(el("li", null, "Nothing logged here yet — add your first yummy thing below! 🍽️"));
  shown.forEach((f) => {
    const li = el("li");
    li.append(el("span", null, FOOD_ICONS[f.type] || "🍽️"));
    const grow = el("span", "grow");
    grow.append(el("strong", null, f.name), el("small", null, "  " + f.who + " · " + fmtDate(f.date)));
    if (f.recipe) {
      const a = el("a", null, " " + recipeName(f.recipe) + " →");
      a.href = "#recipe-" + f.recipe; grow.append(a);
    }
    const del = el("button", "delete-btn", "Remove"); del.type = "button";
    del.addEventListener("click", () => { food = food.filter((x) => x.id !== f.id); save(KEYS.food, food); renderAll(); });
    li.append(grow, del); list.append(li);
  });
}
$$("[data-food-range]").forEach((b) => b.addEventListener("click", () => {
  foodRange = b.dataset.foodRange;
  $$("[data-food-range]").forEach((x) => x.classList.toggle("is-active", x === b));
  renderFood();
}));
function addFood(entry) { food.unshift(entry); save(KEYS.food, food); renderAll(); }
$("#food-form").addEventListener("submit", (e) => {
  e.preventDefault();
  addFood({ id: uid(), type: $("#food-type").value, name: $("#food-name").value.trim(),
    who: $("#food-who").value, date: $("#food-date").value || todayISO(),
    recipe: $("#food-recipe").value, img: foodPreview.dataset.dataUrl || "" });
  e.target.reset(); foodPreview.hidden = true; delete foodPreview.dataset.dataUrl;
});
$("#quick-water").addEventListener("click", () =>
  addFood({ id: uid(), type: "water", name: "Glass of water", who: $("#food-who").value, date: todayISO(), recipe: "", img: "" }));

/* ---------- Health & movement ---------- */
const HEALTH_META = { steps: ["👟", "steps"], walk: ["🚶", "walk minutes"], play: ["🏃", "play minutes"], sleep: ["😴", "sleep hours"] };
function renderHealth() {
  const shown = health.filter((h) => inRange(h.date, healthRange));
  const sum = (t, list) => list.filter((h) => h.type === t).reduce((s, h) => s + Number(h.amount || 0), 0);
  const label = { week: "this week", month: "this month", year: "this year", all: "all time" }[healthRange];
  const sleepEntries = shown.filter((h) => h.type === "sleep");
  $("#health-totals").replaceChildren(
    el("span", null, "👟 " + sum("steps", shown).toLocaleString("en-CA") + " steps " + label),
    el("span", null, "🚶 " + sum("walk", shown) + " walk minutes"),
    el("span", null, "🏃 " + sum("play", shown) + " play minutes"),
    el("span", null, "😴 " + sum("sleep", shown) + " sleep hours" +
      (sleepEntries.length ? " (avg " + (sum("sleep", shown) / sleepEntries.length).toFixed(1) + "/night)" : "")));
  $("#health-chart-title").textContent = "Steps — " + label;
  const buckets = timeBuckets(healthRange);
  drawBars($("#steps-chart"), buckets,
    buckets.map((b) => sum("steps", health.filter((h) => b.test(h.date || todayISO())))),
    (v) => v >= 10000 ? Math.round(v / 1000) + "k" : v.toLocaleString("en-CA"));
  const totalSteps = sum("steps", health);
  $("#health-cheer").textContent = totalSteps >= 10000
    ? "🎉 Over 10,000 steps logged all together — stronger together!"
    : "🌱 Every step, stroll and dance break counts. Keep going, family!";
  const list = $("#health-list"); list.replaceChildren();
  [...health].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 10).forEach((h) => {
    const li = el("li"), meta = HEALTH_META[h.type] || ["⭐", h.type];
    li.append(el("span", null, meta[0]));
    const grow = el("span", "grow");
    grow.append(el("strong", null, Number(h.amount).toLocaleString("en-CA") + " " + meta[1]),
      el("small", null, "  " + h.who + " · " + fmtDate(h.date)));
    const del = el("button", "delete-btn", "Remove"); del.type = "button";
    del.addEventListener("click", () => { health = health.filter((x) => x.id !== h.id); save(KEYS.health, health); renderAll(); });
    li.append(grow, del); list.append(li);
  });
}
$$("[data-health-range]").forEach((b) => b.addEventListener("click", () => {
  healthRange = b.dataset.healthRange;
  $$("[data-health-range]").forEach((x) => x.classList.toggle("is-active", x === b));
  renderHealth();
}));
$("#health-form").addEventListener("submit", (e) => {
  e.preventDefault();
  health.unshift({ id: uid(), type: $("#health-type").value, amount: Number($("#health-amount").value),
    who: $("#health-who").value, date: $("#health-date").value || todayISO() });
  save(KEYS.health, health); e.target.reset(); renderAll();
});

/* ---------- Cookbook ---------- */
let recipeFavs = load(KEYS.recipeFavs, []);
function renderRecipes() {
  const grid = $("#recipe-grid"); grid.replaceChildren();
  const select = $("#food-recipe");
  if (select.options.length <= 1) RECIPES.forEach((r) => {
    const opt = el("option", null, r.icon + " " + r.name); opt.value = r.id; select.append(opt);
  });
  const q = ($("#recipe-search").value || "").trim().toLowerCase();
  const shown = RECIPES.filter((r) => !q || (r.name + " " + r.blurb + " " + r.steps).toLowerCase().includes(q))
    .sort((a, b) => (recipeFavs.includes(b.id) ? 1 : 0) - (recipeFavs.includes(a.id) ? 1 : 0));
  if (!shown.length) grid.append(el("article", "tile", "No recipe matches that search yet — try “pizza” or “salad”."));
  shown.forEach((r) => {
    const tile = el("article", "tile recipe"); tile.id = "recipe-" + r.id;
    tile.append(el("h3", null, r.icon + " " + r.name), el("p", null, r.blurb));
    const details = el("details");
    details.append(el("summary", null, "How to make it"), el("p", null, r.steps));
    tile.append(details);
    const links = el("div", "links");
    r.links.forEach(([id, label]) => { const a = el("a", null, label); a.href = "#recipe-" + id; links.append(a); });
    tile.append(links);
    const logBtn = el("button", "btn btn--ghost", "🍽️ We made this — log it!");
    logBtn.type = "button"; logBtn.style.marginTop = ".8rem";
    logBtn.addEventListener("click", () => {
      $("#food-name").value = r.name; $("#food-type").value = "meal"; $("#food-recipe").value = r.id;
      document.getElementById("food").scrollIntoView({ behavior: "smooth" });
      $("#food-name").focus();
    });
    const favBtn = el("button", "heart-btn recipe-fav", recipeFavs.includes(r.id) ? "❤️ Favourite" : "🤍 Favourite");
    favBtn.type = "button";
    favBtn.addEventListener("click", () => {
      recipeFavs = recipeFavs.includes(r.id) ? recipeFavs.filter((x) => x !== r.id) : [...recipeFavs, r.id];
      save(KEYS.recipeFavs, recipeFavs); renderRecipes();
    });
    tile.append(logBtn, favBtn); grid.append(tile);
  });
}
$("#recipe-search").addEventListener("input", renderRecipes);
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#recipe-"]');
  if (!a) return;
  const target = document.querySelector(a.getAttribute("href"));
  if (target) setTimeout(() => { target.classList.add("is-highlight"); setTimeout(() => target.classList.remove("is-highlight"), 1800); }, 350);
});

/* ---------- Ideas ---------- */
function renderIdeas() {
  const grid = $("#ideas-grid"); grid.replaceChildren();
  [...ideas].sort((a, b) => (b.hearts || 0) - (a.hearts || 0)).forEach((idea) => {
    const tile = el("article", "tile");
    tile.append(el("h3", null, idea.kind), el("p", null, idea.text), el("p", "hint", "From " + idea.who));
    const heart = el("button", "heart-btn", "❤️ " + (idea.hearts || 0)); heart.type = "button";
    heart.addEventListener("click", () => { idea.hearts = (idea.hearts || 0) + 1; save(KEYS.ideas, ideas); renderAll(); });
    const del = el("button", "delete-btn", "Remove"); del.type = "button"; del.style.marginLeft = ".5rem";
    del.addEventListener("click", () => { ideas = ideas.filter((x) => x.id !== idea.id); save(KEYS.ideas, ideas); renderAll(); });
    tile.append(heart, del); grid.append(tile);
  });
  if (!ideas.length) grid.append(el("article", "tile", "No ideas yet — pin the first one! 💡"));
}
$("#idea-form").addEventListener("submit", (e) => {
  e.preventDefault();
  ideas.unshift({ id: uid(), kind: $("#idea-kind").value, text: $("#idea-text").value.trim(), who: $("#idea-who").value, hearts: 0 });
  save(KEYS.ideas, ideas); e.target.reset(); renderAll();
});

/* ---------- Chat: device-local fallback + optional Supabase live chat ---------- */
let sbClient = null, sbUser = null, sbChannel = null, liveMessages = [], liveReady = false;
const DEFAULT_SB_CONFIG = {
  url: "https://zgmovjcqojmincaimlqs.supabase.co",
  anonKey: "sb_publishable_pKQWd4K-CecYeoghzAh9qw_AAA5ILKI", // publishable key: public by design, RLS enforces access
  allowlist: ["jdillon2098@gmail.com", "mdngls@gmail.com"]
};
let sbConfig = load(KEYS.supabase, null);
if (!sbConfig || typeof sbConfig !== "object") sbConfig = { ...DEFAULT_SB_CONFIG };
if (!Array.isArray(sbConfig.allowlist)) sbConfig.allowlist = [...DEFAULT_SB_CONFIG.allowlist];
const parseAllowlist = (text) => [...new Set(String(text || "").split(/[\s,;]+/)
  .map((e) => e.trim().toLowerCase()).filter((e) => e.includes("@")))];
const allowlisted = (email) => !!email && sbConfig.allowlist.includes(String(email).toLowerCase());
const activeChat = () => liveReady ? liveMessages : chat;

function supabaseSQL() {
  const emails = sbConfig.allowlist.length ? sbConfig.allowlist : ["parent1@example.com", "parent2@example.com"];
  const values = emails.map((e) => "  ('" + e.replace(/'/g, "''") + "')").join(",\n");
  return `-- Family Billboard live chat — run once in Supabase SQL Editor.
-- 1) Family allowlist: ONLY these emails can read or post.
create table if not exists public.family_allowlist (
  email text primary key
);
insert into public.family_allowlist (email) values
${values}
on conflict (email) do nothing;

-- 2) Messages table.
create table if not exists public.family_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default 'Family',
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

-- 3) Row-level security: allowlisted, signed-in family only.
alter table public.family_allowlist enable row level security;
alter table public.family_messages enable row level security;

drop policy if exists "family can read messages" on public.family_messages;
create policy "family can read messages"
  on public.family_messages for select
  to authenticated
  using (exists (
    select 1 from public.family_allowlist
    where lower(email) = lower(auth.jwt() ->> 'email')
  ));

drop policy if exists "family can post own messages" on public.family_messages;
create policy "family can post own messages"
  on public.family_messages for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and lower(email) = lower(auth.jwt() ->> 'email')
    and exists (
      select 1 from public.family_allowlist
      where lower(email) = lower(auth.jwt() ->> 'email')
    )
  );
-- No update/delete policies: messages can't be edited or removed via the app.

-- 4) Realtime updates.
alter publication supabase_realtime add table public.family_messages;`;
}
function renderSQL() { $("#supabase-sql").textContent = supabaseSQL(); }
$("#copy-sql").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(supabaseSQL()); $("#sb-config-status").textContent = "📋 SQL copied — paste it into Supabase → SQL Editor and run it once."; }
  catch (e) { $("#sb-config-status").textContent = "Select the SQL text and copy it manually."; }
});
$("#sb-allowlist").addEventListener("input", () => {
  sbConfig.allowlist = parseAllowlist($("#sb-allowlist").value); renderSQL();
});

function setChatMode() {
  const mode = $("#chat-mode"), status = $("#auth-status");
  $("#auth-signout").hidden = !sbUser;
  if (liveReady && sbUser) {
    mode.innerHTML = "🟢 <strong>Live family chat is on</strong> — messages sync in realtime through your family's Supabase project, allowlisted emails only.";
    status.textContent = "✅ Signed in as " + sbUser.email + " — you're on the family allowlist.";
  } else if (sbClient && sbUser && !allowlisted(sbUser.email)) {
    mode.innerHTML = "⛔ <strong>Live chat blocked:</strong> this email isn't on the family allowlist, so showing device-local notes instead.";
    status.textContent = "⛔ Signed in as " + sbUser.email + ", but that email isn't allowlisted. A grown-up must add it above and in Supabase.";
  } else if (sbClient) {
    mode.innerHTML = "🔐 <strong>Live chat is connected</strong> — sign in with an allowlisted family email to join. Until then, notes stay on this device.";
    status.textContent = "Connected to Supabase. Sign in, create an account, or get a magic link.";
  } else {
    mode.innerHTML = "📱 <strong>Device-local notes wall</strong> — messages stay in this browser and aren't sent anywhere. A grown-up can connect free Supabase live chat below.";
    status.textContent = "Live chat isn't connected yet — local notes below work without an account.";
  }
}
function renderChat() {
  const box = $("#chat-box"); box.replaceChildren();
  const messages = activeChat();
  if (!messages.length) box.append(el("p", "hint", liveReady ? "No live messages yet — say hello, family! 👋" : "No messages yet — say hello! 👋"));
  [...messages].sort((a, b) => a.at - b.at).forEach((m) => {
    const div = el("div", "chat-msg" + (liveReady ? " chat-msg--live" : ""));
    div.append(el("b", null, m.who), el("span", null, m.text));
    if (liveReady && m.email) div.append(el("span", "chat-email", " · " + m.email));
    div.append(el("small", null, " · " + new Date(m.at).toLocaleString("en-CA",
      { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })));
    box.append(div);
  });
  box.scrollTop = box.scrollHeight;
  setChatMode();
}
const mapLive = (row) => ({ id: row.id, who: row.display_name || "Family", email: row.email,
  text: row.body, at: new Date(row.created_at).getTime() });
async function loadLiveMessages() {
  if (!sbClient || !sbUser || !allowlisted(sbUser.email)) { liveReady = false; renderChat(); renderDashboard(); return; }
  const { data, error } = await sbClient.from("family_messages")
    .select("id,email,display_name,body,created_at").order("created_at", { ascending: true }).limit(200);
  if (error) { liveReady = false; $("#auth-status").textContent = "⚠️ Couldn't load live messages: " + error.message + " (did the SQL run?)"; renderChat(); return; }
  liveMessages = data.map(mapLive); liveReady = true;
  if (sbChannel) sbClient.removeChannel(sbChannel);
  sbChannel = sbClient.channel("family-messages")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "family_messages" }, (payload) => {
      if (!liveMessages.some((m) => m.id === payload.new.id)) {
        liveMessages.push(mapLive(payload.new)); renderChat(); renderDashboard();
      }
    }).subscribe();
  renderChat(); renderDashboard();
}
function looksLikeSecretKey(key) {
  if (/sb_secret_|service_role/i.test(key)) return true;
  const parts = key.split(".");
  if (parts.length === 3) {
    try { return JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role"; }
    catch (e) { return false; }
  }
  return false;
}
async function initSupabase() {
  renderSQL();
  $("#sb-url").value = sbConfig.url || "";
  $("#sb-anon-key").value = sbConfig.anonKey || "";
  $("#sb-allowlist").value = (sbConfig.allowlist || []).join("\n");
  liveReady = false; sbUser = null;
  if (!sbConfig.url || !sbConfig.anonKey) { sbClient = null; setChatMode(); return; }
  if (!window.supabase || !window.supabase.createClient) {
    $("#sb-config-status").textContent = "⚠️ Supabase library couldn't load (offline?) — device-local notes still work.";
    sbClient = null; setChatMode(); return;
  }
  sbClient = window.supabase.createClient(sbConfig.url, sbConfig.anonKey);
  let data;
  try { ({ data } = await sbClient.auth.getSession()); }
  catch (e) { $("#sb-config-status").textContent = "⚠️ Couldn't reach Supabase — check the URL/key, or you're offline. Local notes still work."; sbClient = null; setChatMode(); return; }
  sbUser = data.session ? data.session.user : null;
  sbClient.auth.onAuthStateChange((_event, session) => {
    sbUser = session ? session.user : null;
    if (sbUser) loadLiveMessages(); else { liveReady = false; liveMessages = []; renderChat(); renderDashboard(); }
  });
  if (sbUser) await loadLiveMessages(); else setChatMode();
}
$("#supabase-config-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const url = $("#sb-url").value.trim().replace(/\/$/, ""), anonKey = $("#sb-anon-key").value.trim();
  const allowlist = parseAllowlist($("#sb-allowlist").value);
  const fail = (msg) => { $("#sb-config-status").textContent = "⚠️ " + msg; };
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) return fail("Project URL should look like https://your-project.supabase.co");
  if (anonKey.length < 20) return fail("Paste the anon / publishable public key from Project Settings → API.");
  if (looksLikeSecretKey(anonKey)) return fail("That's a service_role / secret key — never paste it here. Use the anon public key.");
  if (!allowlist.length) return fail("Add at least one family email to the allowlist (kids-safety requirement).");
  sbConfig = { url, anonKey, allowlist }; save(KEYS.supabase, sbConfig);
  $("#sb-config-status").textContent = "✅ Saved on this device. Run the SQL in Supabase once, then sign in above.";
  await initSupabase(); renderAll();
});
$("#sb-disconnect").addEventListener("click", async () => {
  if (sbClient) { try { await sbClient.auth.signOut(); } catch (e) {} }
  sbConfig = { url: "", anonKey: "", allowlist: [] }; save(KEYS.supabase, sbConfig);
  sbClient = null; sbUser = null; liveReady = false; liveMessages = [];
  $("#sb-url").value = ""; $("#sb-anon-key").value = ""; $("#sb-allowlist").value = "";
  $("#sb-config-status").textContent = "Disconnected — back to device-local notes. Your Supabase project and messages are untouched.";
  renderSQL(); renderAll();
});
const authRedirect = () => location.origin + location.pathname;
function requireClient() {
  if (sbClient) return true;
  $("#auth-status").textContent = "⚠️ A grown-up needs to connect Supabase first (config below) — local notes work meanwhile.";
  document.getElementById("supabase-config-panel").open = true;
  return false;
}
$("#auth-form").addEventListener("submit", async (e) => {
  e.preventDefault(); if (!requireClient()) return;
  const email = $("#auth-email").value.trim(), password = $("#auth-password").value;
  if (!allowlisted(email)) { $("#auth-status").textContent = "⛔ That email isn't on the family allowlist."; return; }
  const { error } = await sbClient.auth.signInWithPassword({ email, password });
  $("#auth-status").textContent = error ? "⚠️ Sign-in failed: " + error.message : "✅ Signed in — loading live chat…";
});
$("#auth-signup").addEventListener("click", async () => {
  if (!requireClient()) return;
  const email = $("#auth-email").value.trim(), password = $("#auth-password").value;
  if (!allowlisted(email)) { $("#auth-status").textContent = "⛔ That email isn't on the family allowlist — a grown-up must add it first."; return; }
  if (password.length < 8) { $("#auth-status").textContent = "⚠️ Choose a password of at least 8 characters (or use a magic link)."; return; }
  const { data, error } = await sbClient.auth.signUp({ email, password,
    options: { emailRedirectTo: authRedirect(), data: { display_name: $("#chat-who").value } } });
  $("#auth-status").textContent = error ? "⚠️ Sign-up failed: " + error.message
    : data.session ? "✅ Account created and signed in — welcome to live chat!"
    : "✉️ Account created — check your email to confirm, then sign in.";
});
$("#auth-magic").addEventListener("click", async () => {
  if (!requireClient()) return;
  const email = $("#auth-email").value.trim();
  if (!allowlisted(email)) { $("#auth-status").textContent = "⛔ That email isn't on the family allowlist — a grown-up must add it first."; return; }
  const { error } = await sbClient.auth.signInWithOtp({ email, options: { emailRedirectTo: authRedirect() } });
  $("#auth-status").textContent = error ? "⚠️ Magic link failed: " + error.message
    : "✉️ Magic link sent to " + email + " — open it on this device to sign in. Don't share the link.";
});
$("#auth-signout").addEventListener("click", async () => {
  if (sbClient) await sbClient.auth.signOut();
  sbUser = null; liveReady = false; liveMessages = []; renderAll();
});
$("#chat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("#chat-text").value.trim(); if (!text) return;
  if (liveReady && sbClient && sbUser) {
    const { data, error } = await sbClient.from("family_messages")
      .insert({ user_id: sbUser.id, email: sbUser.email, display_name: $("#chat-who").value, body: text })
      .select("id,email,display_name,body,created_at").single();
    if (error) { $("#auth-status").textContent = "⚠️ Message didn't send: " + error.message; return; }
    if (!liveMessages.some((m) => m.id === data.id)) liveMessages.push(mapLive(data));
    $("#chat-text").value = ""; renderChat(); renderDashboard(); return;
  }
  if (sbClient && !sbUser) $("#auth-status").textContent = "🔐 Sign in for live chat — this note was saved on this device only.";
  chat.push({ id: uid(), who: $("#chat-who").value, text, at: Date.now() });
  save(KEYS.chat, chat); $("#chat-text").value = ""; renderAll();
});

/* ---------- Plans & places ---------- */
function renderPlans() {
  $$("#plans-grid .tile--added").forEach((n) => n.remove());
  plans.forEach((p) => {
    const tile = el("article", "tile tile--added");
    tile.append(el("h3", null, "⭐ " + p.text));
    if (p.date) tile.append(el("p", null, fmtDate(p.date)));
    const del = el("button", "delete-btn", "Remove"); del.type = "button";
    del.addEventListener("click", () => { plans = plans.filter((x) => x.id !== p.id); save(KEYS.plans, plans); renderAll(); });
    tile.append(del); $("#plans-grid").append(tile);
  });
}
$("#plan-form").addEventListener("submit", (e) => {
  e.preventDefault();
  plans.push({ id: uid(), text: $("#plan-text").value.trim(), date: $("#plan-date").value });
  save(KEYS.plans, plans); e.target.reset(); renderAll();
});
function renderPlaces() {
  const grid = $("#places-grid"); grid.replaceChildren();
  const shown = places.filter((p) => placeFilter === "all" || (p.kind || "").includes(placeFilter));
  shown.forEach((p) => {
    const tile = el("article", "tile"); tile.id = "place-" + p.id;
    tile.append(el("h3", null, "📍 " + p.name), el("p", null, p.kind + (p.note ? " — " + p.note : "")));
    if (p.lat != null && p.lng != null) {
      const a = el("a", null, "Open general area in maps →");
      a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.name);
      a.target = "_blank"; a.rel = "noopener";
      tile.append(el("p", "hint", "General area pin: " + Number(p.lat).toFixed(2) + ", " + Number(p.lng).toFixed(2) + " "), a);
    }
    const del = el("button", "delete-btn", "Remove"); del.type = "button";
    del.addEventListener("click", () => { places = places.filter((x) => x.id !== p.id); save(KEYS.places, places); renderAll(); });
    tile.append(del); grid.append(tile);
  });
  if (!shown.length) grid.append(el("article", "tile", "No places in this group yet — pin one below! 📍"));
  /* Stylised offline map: pins positioned from general-area lat/lng. */
  const map = $("#places-map"); map.replaceChildren();
  const pinned = shown.filter((p) => p.lat != null && p.lng != null);
  if (!pinned.length) {
    map.append(el("p", "places-map__empty", "No map pins in this group yet — add a place with a general-area latitude/longitude to pin it."));
    return;
  }
  let minLat = Math.min(...pinned.map((p) => p.lat)), maxLat = Math.max(...pinned.map((p) => p.lat));
  let minLng = Math.min(...pinned.map((p) => p.lng)), maxLng = Math.max(...pinned.map((p) => p.lng));
  if (maxLat - minLat < 2) { minLat -= 1; maxLat += 1; }
  if (maxLng - minLng < 2) { minLng -= 1; maxLng += 1; }
  const padLat = (maxLat - minLat) * 0.12, padLng = (maxLng - minLng) * 0.12;
  pinned.forEach((p) => {
    const x = ((p.lng - (minLng - padLng)) / ((maxLng + padLng) - (minLng - padLng))) * 100;
    const y = (1 - (p.lat - (minLat - padLat)) / ((maxLat + padLat) - (minLat - padLat))) * 100;
    const pin = el("button", "place-pin"); pin.type = "button";
    pin.style.left = Math.min(94, Math.max(6, x)) + "%";
    pin.style.top = Math.min(92, Math.max(14, y)) + "%";
    pin.setAttribute("aria-label", p.name + " — jump to its card");
    pin.append(el("span", "pin-label", p.name), el("span", "pin", "📍"));
    pin.addEventListener("click", () => {
      const tile = document.getElementById("place-" + p.id);
      if (tile) { tile.scrollIntoView({ behavior: "smooth", block: "center" });
        tile.classList.add("is-highlight"); setTimeout(() => tile.classList.remove("is-highlight"), 1800); }
    });
    map.append(pin);
  });
}
$$("[data-place-filter]").forEach((b) => b.addEventListener("click", () => {
  placeFilter = b.dataset.placeFilter;
  $$("[data-place-filter]").forEach((x) => x.classList.toggle("is-active", x === b));
  renderPlaces();
}));
$("#place-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const lat = parseFloat($("#place-lat").value), lng = parseFloat($("#place-lng").value);
  places.push({ id: uid(), name: $("#place-name").value.trim(), kind: $("#place-kind").value,
    note: $("#place-note").value.trim(),
    lat: isFinite(lat) && lat >= -90 && lat <= 90 ? Math.round(lat * 100) / 100 : null,
    lng: isFinite(lng) && lng >= -180 && lng <= 180 ? Math.round(lng * 100) / 100 : null });
  save(KEYS.places, places); e.target.reset(); renderAll();
});

/* ---------- Watcher dashboard (interconnected totals) ---------- */
function renderDashboard() {
  const weekFood = food.filter((f) => inRange(f.date, "week"));
  $("#dash-food").textContent = weekFood.length + (weekFood.length === 1 ? " entry" : " entries");
  $("#dash-water").textContent = "💧 " + weekFood.filter((f) => f.type === "water").length + " glasses of water";
  const weekHealth = health.filter((h) => inRange(h.date, "week"));
  const steps = weekHealth.filter((h) => h.type === "steps").reduce((s, h) => s + Number(h.amount || 0), 0);
  const sleep = weekHealth.filter((h) => h.type === "sleep").reduce((s, h) => s + Number(h.amount || 0), 0);
  $("#dash-steps").textContent = steps.toLocaleString("en-CA");
  $("#dash-sleep").textContent = sleep ? "😴 " + sleep + " sleep hours logged" : "🚶 walks, play & sleep inside →";
  $("#dash-photos").textContent = String(3 + photos.length);
  $("#dash-ideas").textContent = String(ideas.length);
  const top = [...ideas].sort((a, b) => (b.hearts || 0) - (a.hearts || 0))[0];
  $("#dash-top-idea").textContent = top ? "❤️ " + top.text : "Pin the first idea →";
  $("#dash-chat").textContent = String(activeChat().length);
  const last = [...activeChat()].sort((a, b) => b.at - a.at)[0];
  $("#dash-last-chat").textContent = last ? last.who + ": " + last.text.slice(0, 42) : "Say hello →";
  const next = plans.filter((p) => p.date && p.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (next) $("#dash-plan").textContent = next.text;
}
function renderAll() { renderPhotos(); renderFood(); renderHealth(); renderIdeas(); renderChat(); renderPlans(); renderPlaces(); renderDashboard(); }

$("#clear-data").addEventListener("click", () => {
  if (!confirm("Clear all entries added on this device? The seeded favourites will come back fresh.")) return;
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  Object.keys(localStorage).filter((k) => k.startsWith("sb-")).forEach((k) => localStorage.removeItem(k));
  location.reload();
});

/* ---------- Lotus Studio: theme / density / accent (persisted) ---------- */
const THEMES = ["cozy", "energetic", "minimal", "witch", "spider", "ocean", "sunset", "dark"];
const THEME_LABELS = { cozy: "🧸 Cozy", energetic: "⚡ Energetic", minimal: "🤍 Minimal",
  witch: "🔮 Witch Grimoire", spider: "🕷️ Spider", ocean: "🌊 Ocean", sunset: "🌇 Sunset", dark: "🌙 Dark" };
let ui = Object.assign({ theme: "cozy", density: "cozy", accent: "", radius: "20" }, load(KEYS.ui, {}));
function applyUI() {
  if (!THEMES.includes(ui.theme)) ui.theme = "cozy";
  document.body.dataset.theme = ui.theme;
  document.body.dataset.density = ui.density;
  document.body.style.setProperty("--radius", ui.radius + "px");
  if (ui.accent) document.body.style.setProperty("--accent", ui.accent);
  else document.body.style.removeProperty("--accent");
  $$("[data-theme-choice]").forEach((b) => b.classList.toggle("is-active", b.dataset.themeChoice === ui.theme));
  $("#ui-density").value = ui.density; $("#ui-radius").value = ui.radius;
  if (ui.accent) $("#ui-accent").value = ui.accent;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = ui.accent || getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#ff6b6b";
  save(KEYS.ui, ui);
}
$$("[data-theme-choice]").forEach((b) => b.addEventListener("click", () => { ui.theme = b.dataset.themeChoice; applyUI(); }));
$$("[data-accent]").forEach((b) => b.addEventListener("click", () => { ui.accent = b.dataset.accent; applyUI(); }));
$("#ui-density").addEventListener("change", (e) => { ui.density = e.target.value; applyUI(); });
$("#ui-radius").addEventListener("change", (e) => { ui.radius = e.target.value; applyUI(); });
$("#ui-accent").addEventListener("input", (e) => { ui.accent = e.target.value; applyUI(); });
$("#ui-shuffle").addEventListener("click", () => {
  ui.theme = THEMES[Math.floor(Math.random() * THEMES.length)];
  ui.density = ["compact", "cozy", "comfy"][Math.floor(Math.random() * 3)];
  applyUI(); $("#lotus-reply").textContent = "🎲 Lotus chose " + THEME_LABELS[ui.theme] + " with " + ui.density + " density!";
});
$("#ui-reset").addEventListener("click", () => {
  ui = { theme: "cozy", density: "cozy", accent: "", radius: "20" }; applyUI();
  $("#lotus-reply").textContent = "🪷 Back to the classic cozy look.";
});
$("#lotus-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const cmd = $("#lotus-command").value.toLowerCase(); const done = [];
  const pick = (words, fn, label) => { if (words.some((w) => cmd.includes(w))) { fn(); done.push(label); } };
  pick(["witch", "grimoire", "spell"], () => ui.theme = "witch", "witch grimoire theme");
  pick(["spider"], () => ui.theme = "spider", "spider theme");
  pick(["ocean", "sea", "blue"], () => ui.theme = "ocean", "ocean theme");
  pick(["sunset"], () => ui.theme = "sunset", "sunset theme");
  pick(["minimal", "apple", "clean", "simple"], () => ui.theme = "minimal", "minimal theme");
  pick(["energetic", "workout", "run", "bright", "party"], () => ui.theme = "energetic", "energetic theme");
  pick(["dark", "night"], () => { if (!["witch", "spider"].includes(ui.theme)) ui.theme = "dark"; }, "dark mode");
  pick(["cozy", "cosy", "warm"], () => { if (!cmd.includes("dark")) ui.theme = "cozy"; }, "cozy feel");
  pick(["compact", "tight", "small"], () => ui.density = "compact", "compact density");
  pick(["comfy", "big", "large", "roomy"], () => ui.density = "comfy", "comfy density");
  pick(["bubbly", "round"], () => ui.radius = "30", "bubbly corners");
  pick(["square"], () => ui.radius = "12", "softly square corners");
  pick(["pink"], () => ui.accent = "#ec4899", "pink accent");
  pick(["purple"], () => ui.accent = "#7c5cff", "purple accent");
  pick(["teal", "green"], () => ui.accent = "#2aa79b", "teal accent");
  pick(["coral", "red"], () => ui.accent = "#ff6b6b", "coral accent");
  applyUI();
  $("#lotus-reply").textContent = done.length
    ? "🪷 Done! Lotus applied: " + [...new Set(done)].join(", ") + "."
    : "🪷 Try words like cozy, dark, energetic, ocean, witch, compact, bubbly or pink.";
});
applyUI();

/* ---------- PWA: install prompt + offline ---------- */
let deferredInstall = null;
const installBtn = $("#install-btn"), installStatus = $("#install-status");
function setInstallStatus(msg) { if (installStatus) installStatus.textContent = msg; }
if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
  setInstallStatus("✅ You're using the installed Family Billboard app. Welcome home!");
} else {
  setInstallStatus("Tap Install if the button appears — or follow the iPhone/Android steps below. Either way it becomes a home-screen app.");
}
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); deferredInstall = e; installBtn.hidden = false;
  setInstallStatus("🎉 This device can install the Family Billboard as an app:");
});
installBtn.addEventListener("click", async () => {
  if (!deferredInstall) { setInstallStatus("Use the iPhone/Android steps below to add it to your home screen."); return; }
  deferredInstall.prompt();
  const choice = await deferredInstall.userChoice.catch(() => null);
  deferredInstall = null; installBtn.hidden = true;
  setInstallStatus(choice && choice.outcome === "accepted"
    ? "🎉 Installing… look for Family Billboard on your home screen!"
    : "No problem — you can install it any time from the steps below.");
});
window.addEventListener("appinstalled", () => {
  installBtn.hidden = true;
  setInstallStatus("✅ Installed! Open Family Billboard from your home screen — it works offline too.");
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("service-worker.js").then(() => {
    $("#offline-status").textContent = "✅ Offline mode is on: after this visit, the billboard opens without a connection.";
  }).catch(() => {
    $("#offline-status").textContent = "Offline mode couldn't start in this browser, but everything else still works online.";
  });
} else if (location.protocol === "file:") {
  $("#offline-status").textContent = "You're viewing a downloaded copy — it works as-is; install/offline features need the hosted (https) version.";
}

renderRecipes();
renderAll();
initSupabase();
