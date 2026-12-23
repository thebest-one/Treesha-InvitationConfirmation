import { $, calm } from "./dom.js";
// Gambar kupu-kupu dari kupu2.jpg; warna latar (sudut kiri atas) dibuat transparan
const sprite = new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 160;
        c.height = Math.round(160 * img.height / img.width);
        const x = c.getContext("2d");
        x.drawImage(img, 0, 0, c.width, c.height);
        const data = x.getImageData(0, 0, c.width, c.height), p = data.data;
        const bg = [p[0], p[1], p[2]];
        for (let i = 0; i < p.length; i += 4) {
            const diff = Math.hypot(p[i] - bg[0], p[i + 1] - bg[1], p[i + 2] - bg[2]);
            if (diff < 70)
                p[i + 3] = Math.max(0, (diff - 35) / 35 * 255);
        }
        x.putImageData(data, 0, 0);
        done(c.toDataURL());
    };
    img.onerror = () => fail(new Error("kupu2.jpg tidak ditemukan"));
    img.src = "img/kupu2.jpg";
});
export async function butterflies(from, count = 14) {
    if (calm)
        return;
    const r = from.getBoundingClientRect();
    const src = await sprite.catch(() => "");
    if (!src)
        return;
    for (let i = 0; i < count; i++) {
        const b = document.createElement("div"), img = new Image();
        b.className = "fly";
        img.src = src;
        img.style.animationDuration = `${.16 + Math.random() * .14}s`;
        b.append(img);
        b.style.left = `${r.left + r.width / 2 - 23}px`;
        b.style.top = `${r.top + r.height / 2 - 20}px`;
        document.body.append(b);
        // Jalur meliuk acak untuk tiap kupu-kupu
        const endX = (Math.random() - .5) * innerWidth * 1.3, endY = -(r.top + 80 + Math.random() * 200);
        const wave = 30 + Math.random() * 60, turns = 1 + Math.random() * 2, size = .5 + Math.random() * .8;
        const path = Array.from({ length: 31 }, (_, n) => {
            const t = n / 30, swing = t * turns * Math.PI * 2 + i;
            return {
                transform: `translate(${endX * t + Math.sin(swing) * wave}px, ${endY * t * t + Math.cos(swing * 1.7) * wave * .4}px) rotate(${Math.cos(swing) * 25}deg) scale(${size})`,
                opacity: Math.min(1, t * 8, (1 - t) * 4)
            };
        });
        b.animate(path, { duration: 3500 + Math.random() * 2500, delay: i * 90, fill: "both" }).onfinish = () => b.remove();
    }
}
export function starfield() {
    const c = $("stars"), x = c.getContext("2d");
    const stars = Array.from({ length: 80 }, () => [Math.random(), Math.random(), Math.random() * 7]);
    const draw = (t) => {
        if (c.width !== innerWidth || c.height !== innerHeight) {
            c.width = innerWidth;
            c.height = innerHeight;
        }
        x.clearRect(0, 0, c.width, c.height);
        x.fillStyle = "#fff";
        x.shadowColor = "#A5C9FF";
        stars.forEach(([sx, sy, p], i) => {
            const glow = Math.abs(Math.sin(t / 900 + p * 3));
            const px = sx * c.width, py = (((sy - t / 90000) % 1 + 1) % 1) * c.height;
            x.globalAlpha = .45 + .55 * glow;
            x.shadowBlur = 6 + 12 * glow;
            x.beginPath();
            x.arc(px, py, .8 + p / 6, 0, 7);
            x.fill();
            if (i % 7 === 0) { // bintang berkilau berbentuk silang
                const long = 4 + 9 * glow;
                x.fillRect(px - long, py - .6, long * 2, 1.2);
                x.fillRect(px - .6, py - long, 1.2, long * 2);
            }
        });
        const m = (t % 6000) / 900; // bintang jatuh tiap 6 detik
        if (!calm && m < 1) {
            const hx = c.width * (1.1 - m), hy = c.height * (.05 + m * .4);
            const tail = x.createLinearGradient(hx, hy, hx + 110, hy - 45);
            tail.addColorStop(0, "#fff");
            tail.addColorStop(1, "transparent");
            x.globalAlpha = 1 - m;
            x.strokeStyle = tail;
            x.lineWidth = 2;
            x.beginPath();
            x.moveTo(hx, hy);
            x.lineTo(hx + 110, hy - 45);
            x.stroke();
        }
        if (!calm)
            requestAnimationFrame(draw);
    };
    draw(0);
}
// Ledakan kristal + cincin cahaya di titik yang dipencet
export function sparkleOnClick() {
    if (calm)
        return;
    addEventListener("click", e => {
        const el = e.target.closest("button, .btn, nav a, .choices label");
        if (!el || e.target.tagName === "INPUT")
            return;
        const r = el.getBoundingClientRect();
        const cx = e.clientX || r.left + r.width / 2, cy = e.clientY || r.top + r.height / 2;
        const host = el.closest("dialog") ?? document.body;
        const spawn = (name, frames) => {
            const d = document.createElement("i");
            d.className = name;
            d.style.left = `${cx}px`;
            d.style.top = `${cy}px`;
            host.append(d);
            d.animate(frames, { duration: 900, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }).onfinish = () => d.remove();
        };
        spawn("ripple", [{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(4)", opacity: 0 }]);
        for (let i = 0; i < 18; i++) {
            const a = i / 18 * Math.PI * 2, far = 50 + Math.random() * 90;
            spawn("shard", [
                { transform: "none", opacity: 1 },
                { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
            ]);
        }
    });
}
