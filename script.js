// Cíl: 25. září 2025 00:00 místního času
const target = new Date(2025, 8, 25, 0, 0, 0, 0); // JS: měsíc je 0-index => 8 = září

const el = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
  hypeFill: document.getElementById("hypeFill"),
  hypePct: document.getElementById("hypePct"),
  boostBtn: document.getElementById("boostBtn"),
  drop: document.getElementById("drop"),
  bg: document.getElementById("bg"),
  fx: document.getElementById("fx"),
};

let hype = 0; // 0–100
let ended = false;

function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

function updateCountdown() {
  const now = new Date();
  const diff = target - now;

  if (diff <= 0) {
    if (!ended) onEnd();
    return;
  }

  const sec = Math.floor(diff / 1000);
  const d = Math.floor(sec / (3600 * 24));
  const h = Math.floor((sec % (3600 * 24)) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);

  el.days.textContent = d;
  el.hours.textContent = h.toString().padStart(2, "0");
  el.minutes.textContent = m.toString().padStart(2, "0");
  el.seconds.textContent = s.toString().padStart(2, "0");

  // Dynamická hype úroveň roste s blížícím se termínem
  const total = target - new Date(2024, 0, 1);
  const progress = clamp(1 - diff / total, 0, 1);
  const autoHype = Math.floor(progress * 85); // auto do 85%
  const visibleHype = Math.max(autoHype, hype);
  el.hypeFill.style.width = `${visibleHype}%`;
  el.hypePct.textContent = `${visibleHype}%`;
}

function onEnd() {
  ended = true;
  el.days.textContent = "0";
  el.hours.textContent = "00";
  el.minutes.textContent = "00";
  el.seconds.textContent = "00";
  el.drop.classList.add("show");
  confettiBurst();
}

// HYPE button
el.boostBtn.addEventListener("click", () => {
  hype = clamp(hype + 5, 0, 100);
  pulse(el.boostBtn);
  boom(el.fx);
});

// Animované pozadí – hvězdy
const stars = [];
let ctxBg, ctxFx, W, H, rafId;

function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  el.bg.width = W;
  el.bg.height = H;
  el.fx.width = W;
  el.fx.height = H;
  ctxBg = el.bg.getContext("2d");
  ctxFx = el.fx.getContext("2d");
  genStars();
}

function genStars() {
  stars.length = 0;
  const count = Math.floor((W * H) / 9000);
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.2,
      s: Math.random() * 0.5 + 0.2,
      c:
        Math.random() < 0.7
          ? "rgba(255,255,255,0.8)"
          : Math.random() < 0.5
          ? "rgba(0,247,255,0.9)"
          : "rgba(255,43,209,0.9)",
    });
  }
}

function renderBg() {
  ctxBg.clearRect(0, 0, W, H);
  for (const st of stars) {
    ctxBg.beginPath();
    ctxBg.fillStyle = st.c;
    ctxBg.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctxBg.fill();
    // twinkle
    st.r += (Math.random() - 0.5) * 0.06;
    st.r = clamp(st.r, 0.2, 2.2);
    st.x += st.s * 0.02;
    if (st.x > W + 2) st.x = -2;
  }
}

function loop() {
  updateCountdown();
  renderBg();
  rafId = requestAnimationFrame(loop);
}

// Micro animations
function pulse(node) {
  node.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.06)" },
      { transform: "scale(1)" },
    ],
    { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

function boom(canvas) {
  const ctx = ctxFx;
  const cx = W * (0.3 + Math.random() * 0.4);
  const cy = H * (0.3 + Math.random() * 0.4);
  const particles = [];
  const colors = ["#00f7ff", "#ff2bd1", "#ffee00", "#ffffff"];
  const N = 90;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(a) * (2 + Math.random() * 3),
      vy: Math.sin(a) * (2 + Math.random() * 3),
      life: 50 + Math.random() * 40,
      color: colors[i % colors.length],
    });
  }

  let t = 0;
  const id = setInterval(() => {
    t++;
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03; // gravity-ish
      p.life -= 1;
      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(p.life / 90, 0);
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    if (t > 90) {
      clearInterval(id);
      ctx.clearRect(0, 0, W, H);
    }
  }, 16);
}

function confettiBurst() {
  for (let i = 0; i < 6; i++) setTimeout(() => boom(el.fx), i * 180);
}

window.addEventListener("resize", resize);
resize();
loop();
