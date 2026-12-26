import { $ } from "./dom.js";
import { saveRsvp } from "./firebase.js";
import { butterflies } from "./effects.js";
import { unlockGallery } from "./gallery.js";
export function initRsvp() {
    const form = $("form"), send = $("send");
    const thanks = $("thanks");
    const choice = () => new FormData(form).get("hadir");
    form.addEventListener("change", () => {
        const yes = choice() === "Hadir", no = choice() === "Tidak Hadir";
        $("noBox").classList.toggle("open", no);
        const box = form.querySelector(".choices");
        box.classList.toggle("yes", yes);
        box.classList.toggle("no", no);
    });
    thanks.addEventListener("close", () => { location.hash = "gallery"; });
    // Popup "Thank You For Your Confirmation!" muncul SEKALI PER KUNJUNGAN
    // (tanpa localStorage). Tidak berulang/looping selama halaman terbuka,
    // tapi kalau halaman di-refresh boleh muncul lagi
    let popupDitampilkan = false;
    form.onsubmit = async (e) => {
        e.preventDefault();
        const nama = $("nama").value.trim();
        const kehadiran = choice();
        if (!nama) {
            $("status").textContent = "Isi nama lengkapmu dulu.";
            return;
        }
        send.disabled = true;
        $("status").textContent = "Mengirim…";
        try {
            await saveRsvp({ nama, kehadiran, ucapan: $("ucapan").value.trim() });
            $("status").textContent = "Konfirmasi terkirim. Terima kasih!";
            send.textContent = "Terkirim";
            // Muncul sekali saja selama kunjungan ini; pengiriman berikutnya tidak berulang
            unlockGallery();
            if (kehadiran === "Hadir")
                butterflies(send);
            if (!popupDitampilkan) {
                popupDitampilkan = true;
                setTimeout(() => thanks.showModal(), kehadiran === "Hadir" ? 1400 : 400);
            }
            else if (kehadiran === "Hadir") {
                setTimeout(() => { location.hash = "gallery"; }, 1800);
            }
        }
        catch (err) {
            console.warn(err);
            $("status").textContent = "Gagal mengirim. Periksa internet, lalu coba lagi.";
            send.disabled = false;
        }
    };
}
