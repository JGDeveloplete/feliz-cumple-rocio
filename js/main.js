const $ = (sel) => document.querySelector(sel);

/* ---------- Confeti + pétalos de orquídea (canvas, sin librerías) ---------- */
const canvas = $("#confeti");
const ctx = canvas.getContext("2d");
let piezas = [];
let animando = false;

function ajustar() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", ajustar);
ajustar();

const COLORES = ["#f7a8d2", "#c9a2ec", "#9b4fc0", "#ffe08a", "#ffb199", "#ffffff", "#e05aa5", "#e8a33d"];

function lanzar(cantidad = 180, origenY = innerHeight / 2) {
  const cx = innerWidth / 2;
  const fuerza = Math.min(innerWidth, 900) / 70;
  for (let i = 0; i < cantidad; i++) {
    const ang = Math.random() * Math.PI * 2;
    const vel = fuerza * (0.4 + Math.random());
    piezas.push({
      x: cx, y: origenY,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel - 4,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 10,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: COLORES[(Math.random() * COLORES.length) | 0],
      petalo: Math.random() < 0.45,
      vida: 0,
    });
  }
  if (!animando) { animando = true; requestAnimationFrame(paso); }
}

function paso() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of piezas) {
    p.vida++;
    p.vx *= 0.985;
    p.vy = p.vy * 0.985 + (p.petalo ? 0.07 : 0.17);
    p.x += p.vx + (p.petalo ? Math.sin(p.vida / 15) * 0.8 : 0);
    p.y += p.vy;
    p.rot += p.vr;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.petalo) {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w * 0.6, p.h, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 4, p.w, p.h / 2);
    }
    ctx.restore();
  }
  piezas = piezas.filter((p) => p.y < innerHeight + 40);
  if (piezas.length) requestAnimationFrame(paso);
  else { animando = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ---------- Botón sorpresa ---------- */
const portada = $("#portada");
const contenido = $("#contenido");

$("#botonSorpresa").addEventListener("click", () => {
  if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
  lanzar(220);
  portada.classList.add("saliendo");
  setTimeout(() => {
    portada.hidden = true;
    contenido.hidden = false;
    contenido.classList.add("visible");
    scrollTo({ top: 0 });
    setTimeout(() => lanzar(140, innerHeight * 0.35), 350);
  }, 600);
});

$("#otraVez").addEventListener("click", () => lanzar(200));

/* ---------- Tarta ---------- */
const tarta = $("#tarta");
$("#soplar").addEventListener("click", (e) => {
  const apagada = tarta.classList.toggle("apagada");
  $("#deseo").hidden = !apagada;
  e.currentTarget.textContent = apagada ? "🕯️ Encender otra vez" : "🎂 Soplar las velas";
  if (apagada) lanzar(160);
});

/* ---------- Visor de fotos ---------- */
const fotos = [...document.querySelectorAll(".pieza img, .polaroid img")];
const visor = $("#visor");
const visorImg = $("#visorImg");
let actual = 0;

function abrir(i) {
  actual = (i + fotos.length) % fotos.length;
  visorImg.src = fotos[actual].src;
  visorImg.alt = fotos[actual].alt;
  visor.hidden = false;
  document.body.style.overflow = "hidden";
}
function cerrar() {
  visor.hidden = true;
  document.body.style.overflow = "";
}
fotos.forEach((img, i) => img.closest("figure").addEventListener("click", () => abrir(i)));
$("#visorCerrar").addEventListener("click", cerrar);
$("#visorAnt").addEventListener("click", (e) => { e.stopPropagation(); abrir(actual - 1); });
$("#visorSig").addEventListener("click", (e) => { e.stopPropagation(); abrir(actual + 1); });
visor.addEventListener("click", (e) => { if (e.target === visor) cerrar(); });
addEventListener("keydown", (e) => {
  if (visor.hidden) return;
  if (e.key === "Escape") cerrar();
  if (e.key === "ArrowLeft") abrir(actual - 1);
  if (e.key === "ArrowRight") abrir(actual + 1);
});

// Deslizar en el móvil
let x0 = null;
visor.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
visor.addEventListener("touchend", (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) abrir(actual + (dx < 0 ? 1 : -1));
  x0 = null;
});
