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

const lots = {
  taller: {
    name: "Lubricentros",
    task: "Consultá el historial por patente.",
    url: "lubricentros.html",
    color: "#f4a27c",
    action: "Ver ficha de Lubricentros",
  },
  turnos: {
    name: "Turnos",
    task: "Elegí un horario disponible.",
    url: "#turnos",
    color: "#a9c8f5",
    action: "Ver solución de Turnos",
  },
  tienda: {
    name: "Tienda",
    task: "Pasá del catálogo al pedido.",
    url: "#tienda",
    color: "#d6f46a",
    action: "Ver solución de Tienda",
  },
};

const buttons = document.querySelectorAll("[data-lote]");
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = lots[button.dataset.lote];
    buttons.forEach((item) =>
      item.setAttribute("aria-pressed", String(item === button)),
    );
    document.querySelector("#taskLabel").textContent = selected.name;
    document.querySelector("#task").textContent = selected.task;
    const link = document.querySelector("#taskLink");
    link.href = selected.url;
    link.setAttribute("aria-label", selected.action);
    document
      .querySelector(".atlas-detail")
      .style.setProperty("--accent", selected.color);
  });
});

const dialog = document.querySelector("dialog");
document.querySelectorAll("[data-zoom]").forEach((button) => {
  button.addEventListener("click", () => dialog.showModal());
});
document
  .querySelector("[data-close]")
  ?.addEventListener("click", () => dialog.close());
