const firebaseConfig = {
  apiKey: "AIzaSyBXxl3KMiGfz1S3XOoG35PpSjwPZPKYO2w",
  authDomain: "hsstresha.firebaseapp.com",
  projectId: "hsstresha",
  storageBucket: "hsstresha.firebasestorage.app",
  messagingSenderId: "952642835570",
  appId: "1:952642835570:web:bfaf6cfbca7214c8c3deeb"
};

const base: string = "https://www.gstatic.com/firebasejs/10.12.2/";
let ready: Promise<{ fs: any; db: any }> | undefined;

function connect() {
  return (ready ??= (async () => {
    const { initializeApp } = await import(base + "firebase-app.js");
    const fs = await import(base + "firebase-firestore.js");
    return { fs, db: fs.getFirestore(initializeApp(firebaseConfig)) };
  })().catch(err => { ready = undefined; throw err; }));
}

export interface Wish { nama: string; ucapan: string; }
export interface Rsvp extends Wish { kehadiran: string; }

async function add(name: string, data: object): Promise<void> {
  const { fs, db } = await connect();
  const write = fs.addDoc(fs.collection(db, name), { ...data, createdAt: fs.serverTimestamp() });
  const timeout = new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 12000));
  await Promise.race([write, timeout]);
}

export async function saveRsvp(data: Rsvp): Promise<void> {
  await add("rsvp", data);
  if (data.ucapan) await add("ucapan", { nama: data.nama, ucapan: data.ucapan }).catch(console.warn);
}

export async function watchWishes(cb: (wishes: Wish[]) => void): Promise<void> {
  const { fs, db } = await connect();
  const q = fs.query(fs.collection(db, "ucapan"), fs.orderBy("createdAt", "desc"), fs.limit(100));
  fs.onSnapshot(q, (snap: any) => cb(snap.docs.map((d: any) => d.data())), console.warn);
}
