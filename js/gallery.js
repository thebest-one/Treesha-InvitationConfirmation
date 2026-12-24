import { $ } from "./dom.js";
const photos = Array.from({ length: 8 }, (_, i) => `img/foto${i + 1}.jpg`);
let current = 0;
function show(i) {
    current = (i + photos.length) % photos.length;
    $("big").src = photos[current];
    $("cap").textContent = `Foto ${current + 1} dari ${photos.length}`;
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
        // foto yang tidak ada cukup dibuang supaya galeri rapi (mis. hanya 5 foto)
        img.onerror = () => b.remove();
        img.src = src;
        b.append(img);
        b.onclick = () => { show(i); box.showModal(); };
        $("grid").append(b);
    });
    $("prev").onclick = () => show(current - 1);
    $("next").onclick = () => show(current + 1);
    $("close").onclick = () => box.close();
    // Unduh foto yang sedang dibuka di modal (same-origin, jadi attribute download berfungsi)
    $("dl").onclick = () => {
        const a = document.createElement("a");
        a.href = $("big").src;
        a.download = `treesha-foto-${current + 1}.jpg`;
        document.body.append(a);
        a.click();
        a.remove();
    };
    try {
        if (localStorage.getItem("rsvp-done"))
            unlockGallery();
    }
    catch { }
}
