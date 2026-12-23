import { $ } from "./dom.js";
const photos = Array.from({ length: 8 }, (_, i) => `img/foto${i + 1}.jpg`);
let current = 0;
function show(i) {
    current = (i + photos.length) % photos.length;
    $("big").src = photos[current];
}
export function unlockGallery() {
    $("grid").hidden = false;
    $("locked").hidden = true;
    try {
        localStorage.setItem("rsvp-done", "1");
    }
    catch { }
}
export function initGallery() {
    const box = $("lightbox");
    photos.forEach((src, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "photo show";
        b.style.animationDelay = `${i * .08}s`;
        const img = new Image();
        img.alt = `Foto ${i + 1}`;
        img.onerror = () => { img.remove(); b.textContent = src; b.disabled = true; };
        img.src = src;
        b.append(img);
        b.onclick = () => { show(i); box.showModal(); };
        $("grid").append(b);
    });
    $("prev").onclick = () => show(current - 1);
    $("next").onclick = () => show(current + 1);
    $("close").onclick = () => box.close();
    try {
        if (localStorage.getItem("rsvp-done"))
            unlockGallery();
    }
    catch { }
}
