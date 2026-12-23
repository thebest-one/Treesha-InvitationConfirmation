import { $ } from "./dom.js";
import { butterflies, starfield, sparkleOnClick } from "./effects.js";
import { initGallery } from "./gallery.js";
import { initRsvp } from "./rsvp.js";
import { initWishes } from "./wishes.js";

// Router tab: halaman tidak dimuat ulang, jadi musik tidak terputus
function route(): void {
  const wanted = location.hash.slice(1);
  const pages = [...document.querySelectorAll<HTMLElement>(".page")];
  const id = pages.some(p => p.id === wanted) ? wanted : "home";
  pages.forEach(p => p.classList.toggle("active", p.id === id));
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === `#${id}`));
  scrollTo(0, 0);
  if (id === "home") setTimeout(() => butterflies($("open"), 8), 700);
}

function initMusic(): () => void {
  const song = $<HTMLAudioElement>("song"), button = $("music");
  const play = () => { song.play().catch(() => {}); };
  song.onplay = () => { button.textContent = "❚❚"; };
  song.onpause = () => { button.textContent = "▶"; };
  button.onclick = () => (song.paused ? play() : song.pause());
  play();
  return play;
}

const play = initMusic();
$("open").onclick = () => {
  play();
  butterflies($("open"), 22);
  setTimeout(() => { location.hash = "about"; }, 1700);
};

starfield();
sparkleOnClick();
initGallery();
initRsvp();
initWishes();
addEventListener("hashchange", route);
route();
