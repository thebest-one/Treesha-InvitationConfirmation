import { $ } from "./dom.js";
// Revisi 6: galeri berubah menjadi TIMELINE 12 foto (dari kecil sampai dewasa),
// tersusun dari atas ke bawah, kiri-kanan bergantian di layar besar,
// dengan grafis panah emas penunjuk alur dan animasi muncul saat discroll.
// Modal/lightbox dihapus: foto tidak lagi bisa diklik untuk diperbesar.
// foto1.jpg = saat paling kecil ... foto12.jpg = sekarang (sudah dewasa)
const photos = Array.from({ length: 12 }, (_, i) => `img/foto${i + 1}.jpg`);
// Revisi 8: kutipan cerita di beberapa foto (nomor foto 1-based).
// Di laptop kutipan melayang di sisi luar foto (kiri/kanan), di HP muncul di atas
// foto lalu menghilang saat discroll (lihat .tl-quote di style.css)
const kutipan = {
    1: "From tiny steps...",
    5: "...to chasing bigger dreams.",
    8: "Every picture holds a story.",
    10: "Still growing, still glowing.",
    12: "Chapter 17: Unwritten."
};
const panah = `<svg class="tl-arrow" viewBox="0 0 16 32" aria-hidden="true">
 <path d="M8 1v19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 4.5"/>
 <path d="M2.5 16.5 8 24.5l5.5-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
export function unlockGallery() {
    $("grid").hidden = false;
    $("locked").hidden = true;
    try {
        localStorage.setItem("rsvp-done", "1");
    }
    catch { }
}
export function initGallery() {
    const grid = $("grid");
    photos.forEach((src, i) => {
        const item = document.createElement("div");
        item.className = "tl-item";
        const card = document.createElement("div");
        card.className = "photo";
        const img = new Image();
        img.alt = "Perjalanan hidup Treesha";
        // foto yang belum diunggah cukup dibuang (beserta panah sebelumnya) supaya timeline rapi
        img.onerror = () => {
            item.previousElementSibling?.querySelector(".tl-arrow")?.remove();
            item.remove();
        };
        img.loading = "lazy"; // foto baru diunduh saat galeri dilihat
        img.decoding = "async";
        img.src = src;
        if (kutipan[i + 1]) {
            const q = document.createElement("p");
            q.className = "tl-quote";
            q.textContent = kutipan[i + 1];
            item.append(q);
        }
        card.append(img);
        item.append(card);
        if (i < photos.length - 1)
            item.insertAdjacentHTML("beforeend", panah);
        grid.append(item);
    });
    // panah paling bawah tidak menunjuk ke mana pun, dibuang
    grid.querySelector(".tl-item:last-of-type .tl-arrow")?.remove();
    // Animasi timeline: tiap foto muncul menyamping ke tengah saat discroll
    const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
            if (en.isIntersecting) {
                const it = en.target;
                it.classList.add("show");
                const card = it.querySelector(".photo");
                if (card)
                    setTimeout(() => { card.style.transitionDelay = ""; }, 1200);
                io.unobserve(it);
            }
        });
    }, { threshold: .15, rootMargin: "0px 0px -40px 0px" });
    [...grid.querySelectorAll(".tl-item")].forEach((el, i) => {
        const card = el.querySelector(".photo");
        if (card)
            card.style.transitionDelay = `${Math.min(i * .06, .4)}s`;
        io.observe(el);
    });
    try {
        if (localStorage.getItem("rsvp-done"))
            unlockGallery();
    }
    catch { }
}
