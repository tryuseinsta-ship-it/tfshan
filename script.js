// اسم العدّاد بيتحدد تلقائياً من رابط موقعك على GitHub Pages
const clean = (s) => (s.replace(/[^A-Za-z0-9_.-]/g, "-").slice(0, 64) || "home").padEnd(3, "-");
const NAMESPACE = clean(location.hostname);
const KEY = clean(location.pathname.replace(/index\.html$/, "").replace(/^\/|\/$/g, ""));
const API = "https://abacus.jasoncameron.dev";
const STORE = `counted:${NAMESPACE}/${KEY}`;

const counter = document.getElementById("counter");
const statusText = document.getElementById("status");

function show(value) {
  const digits = String(value).padStart(5, "0").split("");
  counter.innerHTML = digits.map(() =>
    `<div class="digit"><div class="strip">${[0,1,2,3,4,5,6,7,8,9].map(n => `<span>${n}</span>`).join("")}</div></div>`
  ).join("");
  counter.setAttribute("aria-label", `عدد الزوار ${value}`);
  counter.offsetHeight; // لتشغيل حركة الأرقام
  counter.querySelectorAll(".strip").forEach((strip, i) => {
    strip.style.transform = `translateY(-${digits[i] * 10}%)`;
  });
}

async function request(action) {
  const res = await fetch(`${API}/${action}/${NAMESPACE}/${KEY}`, { cache: "no-store" });
  if (res.status === 404) return { value: 0 };
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

async function start() {
  show(0);
  const isLocal = ["", "localhost", "127.0.0.1"].includes(location.hostname);
  let counted = false;
  try { counted = localStorage.getItem(STORE) === "1"; } catch {}

  try {
    // الزائر الجديد بس هو اللي بيزوّد العدّاد
    const isNew = !counted && !isLocal;
    const { value } = await request(isNew ? "hit" : "get");
    if (isNew) { try { localStorage.setItem(STORE, "1"); } catch {} }
    show(value);
    statusText.textContent = isLocal ? "وضع التجربة: العدّ بيبدأ بعد رفع الموقع"
      : isNew ? "أهلاً بيك! زيارتك اتحسبت" : "نورت تاني! زيارتك محسوبة قبل كده";
  } catch {
    counter.innerHTML = "";
    statusText.textContent = "معرفناش نجيب العدد. اتأكد من النت أو قفل مانع الإعلانات وحدّث الصفحة.";
    counter.hidden = true;
  }
}
start();
