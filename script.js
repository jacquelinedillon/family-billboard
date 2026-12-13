"use strict";
const summaries = {
  week: "This week: pizza night, salad party and breakfast plates.",
  month: "This month: homemade pizzas, penne pasta, turkey dinner and salads of all sorts.",
  year: "This year: a whole year of pizza nights, stews, breakfasts and treats.",
  all: "All time: our favourite family meals, from focaccia to pizza night."
};
document.querySelectorAll(".range button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".range button").forEach((b) => b.classList.remove("is-active"));
    button.classList.add("is-active");
    document.getElementById("food-summary").textContent = summaries[button.dataset.range];
  });
});
const dialog = document.getElementById("lightbox");
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("click", () => {
    const img = card.querySelector("img");
    document.getElementById("lightbox-img").src = img.src;
    document.getElementById("lightbox-img").alt = img.alt;
    document.getElementById("lightbox-caption").textContent = card.dataset.caption || img.alt;
    dialog.showModal();
  });
});
document.getElementById("lightbox-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
