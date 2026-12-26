import { $, calm } from "./dom.js";
// Muat gambar JPG lalu buat warna latar (piksel kiri atas) jadi transparan,
// sehingga foto kupu-kupu/kristal dari user bisa dipakai sebagai hiasan
function chromaKey(src, width = 160) {
    return new Promise((done, fail) => {
        const img = new Image();
        img.onload = () => {
            const c = document.createElement("canvas");
            c.width = width;
            c.height = Math.round(width * img.height / img.width);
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
        img.onerror = () => fail(new Error(`${src} tidak ditemukan`));
        img.src = src;
    });
}
// Kupu kecil (kupu2.jpg) & kupu besar (kupuBesar.jpg, resolusi lebih tinggi)
const sprite = chromaKey("img/kupu2.jpg");
const spriteBesar = chromaKey("img/kupuBesar.jpg", 320);
// Kristal hiasan latar dari foto user: img/crystal1.jpg s/d crystal3.jpg
const crystalSprites = Promise.all([1, 2, 3].map(n => chromaKey(`img/crystal${n}.jpg`, 220).catch(() => "")));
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
    // Sinar bintang berbentuk kelopak melengkung (quadratic curve) dengan denyut halus,
    // sedikit miring & berayun perlahan agar terlihat hidup, bukan silang yang kaku
    const drawSparkle = (px, py, len, glow, t, seed) => {
        const sway = Math.sin(t / 1600 + seed * 9) * .22;
        const halo = x.createRadialGradient(px, py, 0, px, py, len * .8);
        halo.addColorStop(0, `rgba(255,255,255,${.5 + .4 * glow})`);
        halo.addColorStop(.45, `rgba(214,232,255,${.18 + .18 * glow})`);
        halo.addColorStop(1, "rgba(214,232,255,0)");
        x.save();
        x.globalAlpha = 1;
        x.shadowBlur = 0;
        x.fillStyle = halo;
        x.beginPath();
        x.arc(px, py, len * .8, 0, 7);
        x.fill();
        x.translate(px, py);
        x.fillStyle = `rgba(255,255,255,${.5 + .5 * glow})`;
        for (let k = 0; k < 4; k++) {
            const w = len * .17, tilt = k * Math.PI / 2 + sway * (k % 2 ? -1 : 1);
            x.save();
            x.rotate(tilt);
            x.beginPath();
            x.moveTo(0, -len);
            x.quadraticCurveTo(w, -len * .32, 0, 0);
            x.quadraticCurveTo(-w, -len * .32, 0, -len);
            x.fill();
            x.restore();
        }
        x.restore();
    };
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
            if (i % 7 === 0) { // bintang berkilau: silang lembut & organik, bukan garis kaku
                drawSparkle(px, py, 4 + 10 * glow, glow, t, p);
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
// Kupu-kupu crystal BESAR: HANYA SATU, lewat sekali saja dari kanan bawah
// ke atas kiri. Jalurnya satu lengkungan lembut (kurva bezier), tanpa rotasi,
// lalu hilang. delay dipakai supaya penerbangan berurutan (tidak dua kupu sekaligus).
// Kalau img/kupuBesar.jpg tidak ada, animasi dilewati diam-diam
let kupuBesarTerbang = false;
export async function bigButterflies(delay = 0) {
    if (calm)
        return;
    const src = await spriteBesar.catch(() => "");
    if (!src)
        return;
    if (kupuBesarTerbang)
        return; // maksimal satu kupu besar di layar
    kupuBesarTerbang = true;
    const b = document.createElement("div"), img = new Image();
    b.className = "fly besar";
    img.alt = "";
    img.src = src;
    img.style.animationDuration = ".9s"; // kepakan lambat & luwes
    b.append(img);
    const w = innerWidth, h = innerHeight;
    const size = Math.max(130, Math.min(200, w * .17)); // lebih besar agar jelas
    b.style.width = `${size}px`;
    b.style.left = "0px";
    b.style.top = "0px";
    document.body.append(b);
    // Kurva bezier + ayunan lateral halus: mulai kanan bawah, melengkung lewat
    // tengah-atas, berakhir kiri atas. Kupu sedikit miring mengikuti arah gerak
    // dan "bernapas" (scale naik-turun lembut) supaya terlihat hidup, bukan kaku.
    const sx = w * .94, sy = h * .90;
    const ex = -size, ey = -size * .6;
    const cx = w * .48, cy = h * .22; // titik kontrol: lengkungan ke arah atas tengah
    const path = Array.from({ length: 81 }, (_, n) => {
        const t = n / 80, u = 1 - t;
        const sway = Math.sin(t * Math.PI * 3) * w * .012; // goyangan samping lembut
        const lift = Math.sin(t * Math.PI * 2) * h * .012; // naik-turun halus
        const px = u * u * sx + 2 * u * t * cx + t * t * ex + sway;
        const py = u * u * sy + 2 * u * t * cy + t * t * ey - lift;
        const rot = Math.sin(t * Math.PI * 3 - .9) * 8; // miring mengikuti arah
        const breath = 1 + Math.sin(t * Math.PI * 2.6) * .05; // efek bernapas
        return {
            transform: `translate(${px - size / 2}px, ${py - size / 2}px) rotate(${rot}deg) scale(${breath})`,
            opacity: Math.min(1, t * 10, (1 - t) * 3.5) // cepat tampak, memudar hanya di ujung
        };
    });
    // percepatan luwes: lambat di awal, melaju di tengah, melambat di akhir
    b.animate(path, { duration: 5200, easing: "ease-in-out", fill: "both" }).onfinish = () => {
        b.remove();
        kupuBesarTerbang = false;
    };
}
// Pasang foto crystal1-3.jpg sebagai kristal hiasan latar.
// Kalau foto gagal dimuat, kristal CSS bawaan tetap dipakai
export async function initCrystalImages() {
    const sprites = (await crystalSprites).filter(Boolean);
    if (!sprites.length)
        return;
    document.querySelectorAll(".crystals i").forEach((el, i) => {
        const img = new Image();
        img.alt = "";
        img.src = sprites[i % sprites.length];
        img.onload = () => {
            el.classList.add("img");
            el.style.clipPath = "none";
            el.style.background = "none";
            el.append(img);
        };
    });
}
// Hiasan kristal FOTO besar di sudut layar, tata letaknya seperti poster (gambar 2):
// menjuntai di kiri/kanan atas, gugus kristal di kiri/kanan bawah, dan aksen kecil di tengah.
// Semua memakai img/crystal1.jpg s/d crystal3.jpg; slot tanpa foto otomatis dibuang
export async function initCrystalArt() {
    const sprites = await crystalSprites;
    const slots = [...document.querySelectorAll(".crystal-art i")];
    if (!sprites.filter(Boolean).length)
        return;
    slots.forEach((el, i) => {
        const src = sprites[i % sprites.length];
        if (!src) {
            el.remove();
            return;
        }
        const img = new Image();
        img.alt = "";
        img.onload = () => { el.classList.add("ok"); el.append(img); };
        img.onerror = () => el.remove();
        img.src = src;
    });
}
