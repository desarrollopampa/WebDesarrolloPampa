const menu = document.querySelector(".menu");
const nav = document.querySelector("#nav");

function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute(
    "aria-label",
    open ? "Cerrar navegación" : "Abrir navegación",
  );
}

menu.addEventListener("click", () =>
  toggleMenu(!nav.classList.contains("open")),
);
nav.addEventListener("click", () => toggleMenu(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

// A product link also opens its matching entry when returning via browser history.
function openLinkedProduct() {
  const entry = document.getElementById(location.hash.slice(1));
  if (entry instanceof HTMLDetailsElement) entry.open = true;
}

window.addEventListener("hashchange", openLinkedProduct);
openLinkedProduct();
document.querySelectorAll(".plot").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(link.hash).open = true;
  });
});

const dialog = document.querySelector("dialog");
document.querySelectorAll("[data-zoom]").forEach((button) => {
  button.addEventListener("click", () => dialog.showModal());
});
document
  .querySelector("[data-close]")
  ?.addEventListener("click", () => dialog.close());
