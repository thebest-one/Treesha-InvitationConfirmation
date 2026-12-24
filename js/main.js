import { $ } from "./dom.js";
import { initCountdown } from "./countdown.js";
import { butterflies, starfield, sparkleOnClick } from "./effects.js";
import { initGallery } from "./gallery.js";
import { initRsvp } from "./rsvp.js";
import { initWishes } from "./wishes.js";
// Router tab: halaman tidak dimuat ulang, jadi musik tidak terputus
function route() {
    const wanted = location.hash.slice(1);
    const pages = [...document.querySelectorAll(".page")];
    const id = pages.some(p => p.id === wanted) ? wanted : "home";
    pages.forEach(p => p.classList.toggle("active", p.id === id));
    document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === `#${id}`));
    scrollTo(0, 0);
    if (id === "home" && $("envelope").classList.contains("gone"))
        setTimeout(() => butterflies($("open"), 8), 700);
}
function initMusic() {
    const song = $("song"), button = $("music");
    const play = () => { song.play().catch(() => { }); };
    song.onplay = () => { button.textContent = "❚❚"; };
    song.onpause = () => { button.textContent = "▶"; };
    button.onclick = () => (song.paused ? play() : song.pause());
    play();
    return play;
}
const play = initMusic();
$("break").onclick = () => {
    play();
    $("envelope").classList.add("opened");
    setTimeout(() => {
        $("envelope").classList.add("gone");
        history.replaceState(null, "", "#home"); // selalu ke Home
        route();
        // putar ulang animasi halaman setelah amplop hilang
        const page = document.querySelector(".page.active");
        page.classList.remove("active");
        void page.offsetWidth;
        page.classList.add("active");
        butterflies($("break"), 20);
    }, 2000);
};
$("open").onclick = () => {
    play();
    butterflies($("open"), 22);
    setTimeout(() => { location.hash = "about"; }, 1700);
};
starfield();
initCountdown();
sparkleOnClick();
initGallery();
initRsvp();
initWishes();
addEventListener("hashchange", route);
route();
