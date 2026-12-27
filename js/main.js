import { $ } from "./dom.js";
import { initCountdown } from "./countdown.js";
import { butterflies, bigButterflies, initCrystalImages, initCrystalArt, starfield, sparkleOnClick } from "./effects.js";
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
    return play;
}
// Navbar bisa digulir horizontal pakai tombol tengah mouse (drag)
function initNavScroll() {
    const nav = $("nav");
    let dragging = false, startX = 0, startLeft = 0, moved = 0;
    nav.addEventListener("mousedown", e => {
        if (e.button !== 1)
            return; // hanya tombol tengah
        e.preventDefault(); // matikan auto-scroll bawaan browser
        dragging = true;
        moved = 0;
        startX = e.clientX;
        startLeft = nav.scrollLeft;
    });
    addEventListener("mousemove", e => {
        if (!dragging)
            return;
        const dx = e.clientX - startX;
        moved = Math.max(moved, Math.abs(dx));
        nav.scrollLeft = startLeft - dx;
    });
    addEventListener("mouseup", () => { dragging = false; });
    // kalau sempat menggulir, jangan ikut membuka halaman saat lepas
    nav.addEventListener("click", e => {
        if (moved > 8) {
            e.preventDefault();
            e.stopPropagation();
            moved = 0;
        }
    }, true);
}
// Slot gambar surat (Revisi 7-8): img/suratTertutup.(jpg|png) saat amplop tertutup
// dan img/suratTerbuka.(jpg|png) saat terbuka. Kalau tidak ada file yang berhasil
// dimuat, elemennya tidak dibuat sehingga tampilan ungu bawaan tetap dipakai.
function initSuratImages() {
    const env = $("break");
    const coba = (files, cls, z) => {
        const next = (i) => {
            if (i >= files.length)
                return; // tidak ada satupun file → pakai tampilan ungu bawaan
            const img = new Image();
            img.className = `surat-img ${cls}`;
            img.alt = "";
            img.setAttribute("aria-hidden", "true");
            img.style.zIndex = z;
            img.onload = () => {
                env.append(img);
                env.classList.add(`ada-${cls}`);
                requestAnimationFrame(() => img.classList.add("on"));
            };
            img.onerror = () => next(i + 1); // cek ekstensi berikutnya (jpg → png)
            img.src = files[i];
        };
        next(0);
    };
    coba(["img/suratTertutup.webp"], "tutup", "4");
    coba(["img/suratTerbuka.webp"], "buka", "0");
}
const play = initMusic();
// Amplop sendiri adalah tombol: klik, ketuk, maupun Enter/Spasi membuka undangan
$("break").addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        $("break").click();
    }
});
$("break").onclick = () => {
    play();
    bigButterflies(); // kupu crystal besar lewat sekali saat letter dipencet
    $("envelope").classList.add("opened");
    setTimeout(() => {
        $("envelope").classList.add("gone");
        setTimeout(() => { $("envelope").hidden = true; }, 900); // buang dari layar setelah memudar
        history.replaceState(null, "", "#home"); // selalu ke Home
        route();
        // putar ulang animasi halaman setelah amplop hilang
        const page = document.querySelector(".page.active");
        page.classList.remove("active");
        void page.offsetWidth;
        page.classList.add("active");
        bigButterflies(2400); // kupu besar beterbangan sekali: kanan bawah → kiri atas (setelah penerbangan pertama selesai)
    }, 2000);
};
$("open").onclick = () => {
    play();
    butterflies($("open"), 22);
    setTimeout(() => { location.hash = "about"; }, 1250);
};
starfield();
initCountdown();
sparkleOnClick();
initNavScroll();
initCrystalImages();
initCrystalArt();
initSuratImages();
initGallery();
initRsvp();
initWishes();
addEventListener("hashchange", route);
route();
// Simpan file di HP tamu supaya kunjungan berikutnya cepat dan hemat kuota
if ("serviceWorker" in navigator)
    navigator.serviceWorker.register("sw.js").catch(console.warn);
