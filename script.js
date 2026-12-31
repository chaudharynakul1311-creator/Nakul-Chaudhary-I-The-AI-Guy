const header = document.querySelector(".site-header");
const menuButton = document.querySelector("#menuButton");
const mainNav = document.querySelector("#mainNav");
const subscribeForm = document.querySelector("#subscribeForm");
const toast = document.querySelector("#toast");

window.addEventListener("scroll", () => {
  header?.classList.toggle("scrolled", window.scrollY > 20);
}, { passive: true });

menuButton?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

mainNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll(".faq-list details").forEach((detail) => {
  detail.addEventListener("toggle", () => {
    const symbol = detail.querySelector("summary span");
    if (symbol) symbol.textContent = detail.open ? "−" : "+";
  });
});

subscribeForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  toast.classList.add("show");
  subscribeForm.reset();
  window.clearTimeout(window.__toastTimer);
  window.__toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3500);
});
