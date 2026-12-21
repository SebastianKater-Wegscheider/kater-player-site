"use strict";

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const tour = $("#tour");
const info = $("#info");
const menu = $(".menu");

const slides = [
  ["iphone-home.jpg", "iPhone", "Your next episode is waiting.", "On Home, tap Resume to pick up North Lake at 18:42."],
  ["apple-tv-home.jpg", "Apple TV", "Move to the big screen.", "Open the same Jellyfin library on Apple TV and continue the episode from the sofa."],
  ["mac-guide.png", "Mac", "See what’s on tonight.", "Compare the evening schedule across your channels without jumping between apps."],
  ["iphone-library.jpg", "iPhone", "Take a film with you.", "For a film you may copy, open More and select Download Original if your Jellyfin server allows it."],
  ["iphone-live.jpg", "iPhone", "Your channels in your pocket.", "Check what’s playing before you tune in. Switch back to the previous channel with a tap."],
  ["ipad-live.png", "iPad", "Look beyond your favorites.", "Browse groups beside the channel list and switch between channels on iPad."],
  ["mac-home.png", "Mac", "A window into your library.", "Use the sidebar to switch between your library, files and live TV."],
  ["apple-tv-live.jpg", "Apple TV", "Find your channel.", "Use the remote to find your favorite channel and check what’s coming up next."]
];

function setMenu(open) {
  $("header").classList.toggle("expanded", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation" : "Show navigation");
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
$("header").addEventListener("focusout", e => {
  if (!$("header").contains(e.relatedTarget)) setMenu(false);
});

const features = all("[data-feature]");
const shots = all(".feature-shot");
function showFeature(index) {
  features.forEach((button, i) => {
    const active = i === index;
    button.setAttribute("aria-expanded", String(active));
    button.setAttribute("aria-disabled", String(active));
    button.closest(".choice").classList.toggle("selected", active);
    $("#feature-" + i).hidden = shots[i].hidden = !active;
  });
  $("#showcase").dataset.mode = index;
}
features.forEach((button, index) => button.addEventListener("click", () => showFeature(index)));
showFeature(0);

const devices = all("[data-device]");
const device = $("#device-zoom");
const picture = $("#device-picture");
function showDevice(button) {
  const index = Number(button.dataset.device);
  const [file, name, title, caption] = slides[index];
  device.dataset.tour = index;
  device.className = ["phone","pad","mac","tv"][index - 4];
  device.setAttribute("aria-label", "Enlarge the " + name + " screen");
  picture.alt = name + " — " + title;
  picture.src = "assets/" + file;
  $("#device-text").textContent = caption;
  devices.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
}
devices.forEach((button, i) => {
  button.addEventListener("click", () => showDevice(button));
  button.addEventListener("keydown", e => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const target = devices[(i + dir + devices.length) % devices.length];
    target.focus();
    showDevice(target);
  });
});

let current = 0;
const dots = slides.map((slide, i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", "Show " + slide[1] + " — " + slide[2]);
  b.addEventListener("click", () => display(i));
  $(".dots").append(b);
  return b;
});
function display(i) {
  current = (i + slides.length) % slides.length;
  const [file, name, title, description] = slides[current];
  $("#slide-image").src = "assets/" + file;
  $("#slide-image").alt = "Kater on " + name + " — " + title;
  $("#slide-title").textContent = title;
  $("#slide-description").textContent = description;
  $("#counter").textContent = name + " · " + (current + 1) + " of " + slides.length;
  dots.forEach((dot, i) => {
    if (i === current) dot.setAttribute("aria-current","true");
    else dot.removeAttribute("aria-current");
  });
  $("#next").textContent = current === slides.length - 1 ? "Done" : "Next";
  $("#prev").disabled = current === 0;
  if (current === 0 && document.activeElement === $("#prev")) $("#next").focus();
}
all("[data-tour]").forEach(b => b.addEventListener("click", () => {
  if (info.open) info.close();
  display(Number(b.dataset.tour));
  tour.showModal();
  tour.scrollTop = 0;
}));
$("#next").addEventListener("click", () => current === slides.length - 1 ? tour.close() : display(current + 1));
$("#prev").addEventListener("click", () => display(current - 1));
tour.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    display(current + (e.key === "ArrowRight" ? 1 : -1));
  }
});
let start;
const art = $(".tour-art");
art.addEventListener("touchstart", e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
art.addEventListener("touchend", e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) display(current + (dx < 0 ? 1 : -1));
  start = null;
}, {passive:true});

const notes = {
  release: ["Kater on TestFlight", "We’ve submitted Kater 0.1.0 (44) for beta review on iPhone, iPad, Mac and Apple TV. Public testing isn’t open yet. We’ll post the invitation here after beta review. You can install Apple’s TestFlight app in the meantime."]
};
all("[data-info]").forEach(b => b.addEventListener("click", () => {
  const [title, body] = notes[b.dataset.info];
  $("#info-title").textContent = title;
  $("#info-body").textContent = body;
  info.showModal();
}));
for (const modal of [tour,info]) {
  modal.querySelector(".close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => {
    if (e.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close();
  });
}
