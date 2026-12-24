import { $ } from "./dom.js";
const target = new Date("2027-01-16T18:00:00+07:00").getTime();
export function initCountdown() {
    const tick = () => {
        const s = Math.floor((target - Date.now()) / 1000);
        if (s <= 0) {
            $("count").innerHTML = "<p>Saatnya merayakan! ✨</p>";
            return;
        }
        const parts = [
            [Math.floor(s / 86400), "Hari"], [Math.floor(s / 3600) % 24, "Jam"],
            [Math.floor(s / 60) % 60, "Menit"], [s % 60, "Detik"]
        ];
        $("count").innerHTML = parts.map(([n, label]) => `<div><b>${String(n).padStart(2, "0")}</b>${label}</div>`).join("");
        setTimeout(tick, 1000);
    };
    tick();
}
