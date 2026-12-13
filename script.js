"use strict";
/* Family Billboard watcher app — everything added here is device-local (localStorage). */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const KEYS = { age: "fb_age", food: "fb_food", health: "fb_health", photos: "fb_photos",
  ideas: "fb_ideas", chat: "fb_chat", plans: "fb_plans", places: "fb_places", seeded: "fb_seeded_v2" };

function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
  catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { alert("This device's storage is full — try a smaller photo, or clear old entries at the bottom of the page."); return false; }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const todayISO = () => { const d = new Date(); return d.toISOString().slice(0, 10); };
function daysAgoISO(n) { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }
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
    { id: uid(), name: "Algonquin Park", kind: "✨ Wish trip", note: "Trees, lakes, trails and starry skies." },
    { id: uid(), name: "Ottawa area", kind: "💚 Favourite", note: "Home base adventures, markets and river walks." },
    { id: uid(), name: "Carleton Place", kind: "🍽️ Yummy memory", note: "Doughnut and pizza memories." },
    { id: uid(), name: "Germany", kind: "✨ Wish trip", note: "A someday adventure on our wish list." },
    { id: uid(), name: "British Columbia", kind: "✨ Wish trip", note: "Mountains and ocean air, one day soon." }
  ]);
  localStorage.setItem(KEYS.seeded, "1");
}

let food = load(KEYS.food, []), health = load(KEYS.health, []), photos = load(KEYS.photos, []),
    ideas = load(KEYS.ideas, []), chat = load(KEYS.chat, []), plans = load(KEYS.plans, []),
    places = load(KEYS.places, []);
let foodRange = "week";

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
  const week = health.filter((h) => inRange(h.date, "week"));
  const sum = (t, list) => list.filter((h) => h.type === t).reduce((s, h) => s + Number(h.amount || 0), 0);
  $("#health-totals").replaceChildren(
    el("span", null, "👟 " + sum("steps", week).toLocaleString("en-CA") + " steps this week"),
    el("span", null, "🚶 " + sum("walk", week) + " walk minutes"),
    el("span", null, "🏃 " + sum("play", week) + " play minutes"),
    el("span", null, "😴 " + sum("sleep", week) + " sleep hours logged"));
  const chart = $("#steps-chart"); chart.replaceChildren();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const iso = daysAgoISO(i);
    days.push({ iso, steps: sum("steps", health.filter((h) => h.date === iso)) });
  }
  const max = Math.max(1, ...days.map((d) => d.steps));
  days.forEach((d) => {
    const col = el("div", "chart__col");
    col.append(el("b", null, d.steps ? d.steps.toLocaleString("en-CA") : "·"));
    const bar = el("div", "chart__bar"); bar.style.height = Math.max(3, (d.steps / max) * 100) + "%";
    col.append(bar, el("small", null, new Date(d.iso + "T12:00:00").toLocaleDateString("en-CA", { weekday: "short" })));
    chart.append(col);
  });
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
$("#health-form").addEventListener("submit", (e) => {
  e.preventDefault();
  health.unshift({ id: uid(), type: $("#health-type").value, amount: Number($("#health-amount").value),
    who: $("#health-who").value, date: $("#health-date").value || todayISO() });
  save(KEYS.health, health); e.target.reset(); renderAll();
});

/* ---------- Cookbook ---------- */
function renderRecipes() {
  const grid = $("#recipe-grid"); grid.replaceChildren();
  const select = $("#food-recipe");
  RECIPES.forEach((r) => {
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
    tile.append(logBtn); grid.append(tile);
    const opt = el("option", null, r.icon + " " + r.name); opt.value = r.id; select.append(opt);
  });
}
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

/* ---------- Chat / notes wall (device-local) ---------- */
function renderChat() {
  const box = $("#chat-box"); box.replaceChildren();
  if (!chat.length) box.append(el("p", "hint", "No messages yet — say hello! 👋"));
  [...chat].sort((a, b) => a.at - b.at).forEach((m) => {
    const div = el("div", "chat-msg");
    div.append(el("b", null, m.who), el("span", null, m.text),
      el("small", null, " · " + new Date(m.at).toLocaleString("en-CA", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })));
    box.append(div);
  });
  box.scrollTop = box.scrollHeight;
}
$("#chat-form").addEventListener("submit", (e) => {
  e.preventDefault();
  chat.push({ id: uid(), who: $("#chat-who").value, text: $("#chat-text").value.trim(), at: Date.now() });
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
  places.forEach((p) => {
    const tile = el("article", "tile");
    tile.append(el("h3", null, "📍 " + p.name), el("p", null, p.kind + (p.note ? " — " + p.note : "")));
    const del = el("button", "delete-btn", "Remove"); del.type = "button";
    del.addEventListener("click", () => { places = places.filter((x) => x.id !== p.id); save(KEYS.places, places); renderAll(); });
    tile.append(del); grid.append(tile);
  });
}
$("#place-form").addEventListener("submit", (e) => {
  e.preventDefault();
  places.push({ id: uid(), name: $("#place-name").value.trim(), kind: $("#place-kind").value, note: $("#place-note").value.trim() });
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
  $("#dash-chat").textContent = String(chat.length);
  const last = [...chat].sort((a, b) => b.at - a.at)[0];
  $("#dash-last-chat").textContent = last ? last.who + ": " + last.text.slice(0, 42) : "Say hello →";
  const next = plans.filter((p) => p.date && p.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (next) $("#dash-plan").textContent = next.text;
}
function renderAll() { renderPhotos(); renderFood(); renderHealth(); renderIdeas(); renderChat(); renderPlans(); renderPlaces(); renderDashboard(); }

$("#clear-data").addEventListener("click", () => {
  if (!confirm("Clear all entries added on this device? The seeded favourites will come back fresh.")) return;
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  location.reload();
});

renderRecipes();
renderAll();
