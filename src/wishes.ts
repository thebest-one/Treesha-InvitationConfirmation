import { $ } from "./dom.js";
import { watchWishes, Wish } from "./firebase.js";

let all: Wish[] = [];
let next = 0;

function fill(el: HTMLElement, w: Wish): void {
  const who = document.createElement("b"), text = document.createElement("span");
  who.textContent = w.nama;
  text.textContent = w.ucapan;
  el.replaceChildren(who, text);
}

export function initWishes(): void {
  const slots = Array.from({ length: 4 }, () => {
    const d = document.createElement("div");
    d.className = "off";
    $("float").append(d);
    return d;
  });
  const swap = (slot: HTMLElement): void => {
    if (!all.length) return;
    slot.classList.add("off");
    setTimeout(() => { fill(slot, all[next++ % all.length]); slot.classList.remove("off"); }, 900);
  };
  let turn = 0;
  setInterval(() => swap(slots[turn++ % slots.length]), 2200);

  watchWishes(wishes => {
    const first = !all.length;
    all = wishes;
    if (!all.length) {
      slots.forEach(s => s.classList.add("off"));
      $("bubbles").innerHTML = "<p>Belum ada ucapan.</p>";
      return;
    }
    if (first) slots.slice(0, all.length).forEach(swap);
    $("bubbles").replaceChildren(...all.map((w, i) => {
      const el = document.createElement("div");
      el.className = "bubble";
      el.style.animationDelay = `${(i % 10) * .1}s, ${(i % 5) * .6}s`;
      fill(el, w);
      return el;
    }));
  }).catch(console.warn);
}
