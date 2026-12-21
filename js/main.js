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

// Confeti desde las esquinas de abajo, con algún "19" volando
function lanzarLados(cantidad = 90) {
  const fuerza = Math.min(innerHeight, 900) / 45;
  for (let i = 0; i < cantidad; i++) {
    const izq = i % 2 === 0;
    const abre = 0.2 + Math.random() * 0.6; // cuánto se inclina hacia el centro
    const ang = izq ? -(Math.PI / 2 - abre) : -(Math.PI / 2 + abre);
    const vel = fuerza * (0.6 + Math.random() * 0.6);
    const texto = Math.random() < 0.18;
    piezas.push({
      x: izq ? -10 : innerWidth + 10, y: innerHeight * 0.95,
      vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 10,
      rot: texto ? (Math.random() - 0.5) * 0.6 : Math.random() * Math.PI,
      vr: texto ? (Math.random() - 0.5) * 0.04 : (Math.random() - 0.5) * 0.3,
      color: COLORES[(Math.random() * COLORES.length) | 0],
      petalo: !texto && Math.random() < 0.45,
      texto: texto ? "19" : null,
      tam: 22 + Math.random() * 18,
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
    if (p.texto) {
      ctx.font = `700 ${p.tam}px "Dancing Script", cursive`;
      ctx.textAlign = "center";
      ctx.fillStyle = p.color === "#ffffff" ? "#ffd86b" : p.color;
      ctx.fillText(p.texto, 0, 0);
    } else if (p.petalo) {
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
  arrancarMusica();
  lanzar(220);
  portada.classList.add("saliendo");
  setTimeout(() => {
    portada.hidden = true;
    contenido.hidden = false;
    contenido.classList.add("visible");
    scrollTo({ top: 0 });
    setTimeout(() => lanzar(140, innerHeight * 0.35), 350);
    setTimeout(() => lanzarLados(110), 900);
  }, 600);
});

$("#otraVez").addEventListener("click", () => lanzar(200));

/* ---------- Tarta ---------- */
const tarta = $("#tarta");
$("#soplar").addEventListener("click", (e) => {
  const apagada = tarta.classList.toggle("apagada");
  $("#deseo").hidden = !apagada;
  e.currentTarget.textContent = apagada ? "🕯️ Encender otra vez" : "🎂 Soplar las velas";
  if (apagada) { lanzar(140); lanzarLados(80); }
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

/* ---------- Propuesta de cita ---------- */
// Si pones aquí tu número (con prefijo, sin + ni espacios, p. ej. "34600111222"),
// el WhatsApp se abrirá directamente en tu chat. Vacío = ella elige a quién enviarlo.
const TELEFONO = "34634236124";

const tarjeta = $("#tarjeta");
const pasos = [...tarjeta.querySelectorAll(".paso")];
const cita = { plan: "", corto: "", dia: "", franja: "" };

function irA(n) {
  pasos.forEach((p) => (p.hidden = p.dataset.paso !== String(n)));
}

$("#abrirCita").addEventListener("click", (e) => {
  e.currentTarget.hidden = true;
  tarjeta.hidden = false;
  irA(1);
  tarjeta.scrollIntoView({ behavior: "smooth", block: "center" });
});

// El "No" se escapa
const botonNo = $("#botonNo");
const botonSi = $("#botonSi");
const zona = $("#zonaBotones");
const frasesNo = ["No", "¿Seguro? 🥺", "Piénsalo bien…", "Última oportunidad", "No te dejo 😏", "Vale, sí 💜"];
let intentos = 0;

let ultimaHuida = 0;
let ultimoHueco = -1;
const HUECOS = [[.25, .13], [.75, .13], [.25, .87], [.75, .87], [.5, .1], [.5, .9]];
function huir(e) {
  if (intentos >= frasesNo.length - 1) return;
  e.preventDefault();
  if (Date.now() - ultimaHuida < 350) return;
  ultimaHuida = Date.now();
  intentos++;
  botonNo.textContent = frasesNo[intentos];
  botonSi.style.setProperty("--crece", 1 + intentos * 0.12);
  if (intentos === frasesNo.length - 1) {
    botonNo.classList.add("huye");
    botonNo.style.left = "50%";
    botonNo.style.top = "90%";
    return;
  }
  // Salta a uno de los huecos alrededor del "Sí" (nunca encima), distinto del anterior
  let j;
  do { j = (Math.random() * HUECOS.length) | 0; } while (j === ultimoHueco);
  ultimoHueco = j;
  botonNo.classList.add("huye");
  botonNo.style.left = HUECOS[j][0] * 100 + "%";
  botonNo.style.top = HUECOS[j][1] * 100 + "%";
}
botonNo.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") huir(e); });
botonNo.addEventListener("pointerdown", huir);
botonNo.addEventListener("click", (e) => {
  if (Date.now() - ultimaHuida < 350) return;
  if (intentos >= frasesNo.length - 1) decirSi();
  else huir(e);
});

function decirSi() {
  lanzar(220);
  if (navigator.vibrate) navigator.vibrate([80, 50, 80, 50, 120]);
  irA(2);
}
botonSi.addEventListener("click", decirSi);

// Plan
$("#planes").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  cita.plan = b.dataset.plan;
  cita.corto = b.dataset.corto || "";
  irA(3);
});

// Día y franja
const dia = $("#dia");
const hoy = new Date();
dia.min = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const confirmar = $("#confirmar");
const validar = () => (confirmar.disabled = !cita.dia);
dia.addEventListener("input", () => { cita.dia = dia.value; validar(); });
$("#franjas").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.classList.contains("activo")) { b.classList.remove("activo"); cita.franja = ""; return; }
  $("#franjas").querySelectorAll("button").forEach((x) => x.classList.toggle("activo", x === b));
  cita.franja = b.dataset.franja;
  validar();
});

confirmar.addEventListener("click", () => {
  const nota = $("#nota").value.trim();
  const fecha = new Date(cita.dia + "T12:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  const resumen = $("#resumen");
  resumen.innerHTML = "";
  const cuando = document.createElement("strong"); cuando.textContent = `el ${fecha}${cita.franja ? " " + cita.franja : ""}`;
  if (cita.corto) {
    const plan = document.createElement("strong"); plan.textContent = cita.corto;
    resumen.append("Tenemos una cita: ", plan, ", ", cuando, ". 💜");
  } else {
    resumen.append("Tenemos una cita ", cuando, ", y el plan corre de mi cuenta. 😏💜");
  }
  const texto = `¡Sí quiero esa cita! 💜 ${cita.plan}, el ${fecha}${cita.franja ? " " + cita.franja : ""}. ¿Hecho?` + (nota ? `\n\n${nota}` : "");
  const url = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(texto)}`;
  $("#enviar").href = url;
  // Abre WhatsApp directamente (el toque de ella cuenta como gesto, así que no lo bloquea el navegador)
  window.open(url, "_blank", "noopener");
  lanzar(160);
  irA(4);
});

$("#cambiar").addEventListener("click", () => irA(2));

/* ---------- Música: RETRICA (vídeo oficial de YouTube) + cajita de respaldo ---------- */
const VIDEO = "B1-YKd0_BH4"; // RETRICA - Lucho RK (Video oficial)
let yt = null, ytListo = false, ytSonando = false, ytUsado = false;

window.onYouTubeIframeAPIReady = () => {
  yt = new YT.Player("reproductor", {
    videoId: VIDEO,
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
    events: {
      onReady: () => { ytListo = true; },
      onStateChange: (e) => {
        ytSonando = e.data === YT.PlayerState.PLAYING;
        if (ytSonando) {
          ytUsado = true;
          $("#pistaVideo").hidden = true;
          if (window.musica && musica.sonando()) musica.parar(); // la canción sustituye a la cajita
        }
        if (e.data === YT.PlayerState.ENDED) yt.playVideo(); // en bucle
        pintarBoton();
      },
    },
  });
};

// Se llama dentro del toque del botón sorpresa (los navegadores exigen un toque para sonar)
function arrancarMusica() {
  if (ytListo) {
    try { yt.playVideo(); } catch (e) {}
  }
  // Por si el móvil no deja arrancar el vídeo solo, suena la cajita hasta que ella le dé al play
  if (window.musica) musica.iniciar();
  setTimeout(() => { if (!ytSonando) $("#pistaVideo").hidden = false; }, 3000);
  pintarBoton();
}

function pintarBoton() {
  const b = $("#botonMusica");
  const suena = ytSonando || (window.musica && musica.sonando());
  b.hidden = false;
  b.textContent = suena ? "🎵" : "🔇";
  b.setAttribute("aria-label", suena ? "Silenciar música" : "Poner música");
  b.classList.toggle("silenciado", !suena);
}
window.alCambiarMusica = pintarBoton;

$("#botonMusica").addEventListener("click", () => {
  if (ytSonando) {
    yt.pauseVideo();
  } else if (ytListo) {
    try { yt.playVideo(); } catch (e) {}
    // si el navegador no deja arrancar la canción, la cajita va alternando
    if (!ytUsado && window.musica) musica.sonando() ? musica.parar() : musica.iniciar();
  } else if (window.musica) {
    musica.sonando() ? musica.parar() : musica.iniciar();
  }
  pintarBoton();
});
