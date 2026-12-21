/* =========================================================
   Cajita de música: "Cumpleaños feliz" (melodía de dominio público)
   sintetizada en el navegador con Web Audio. Sin archivos de audio.
   ========================================================= */
(() => {
  const N = { A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G4: 392, G5: 783.99, Bb4: 466.16 };
  // [nota, duración en pulsos]
  const MELODIA = [
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
    ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2.5],
    ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
  ];
  // Acordes suaves de acompañamiento: [pulso de inicio, frecuencias]
  const ACORDES = [
    [1, [130.81, 164.81, 196]],   // C
    [4, [98, 146.83, 196]],       // G
    [7, [98, 146.83, 174.61]],    // G7
    [10, [130.81, 164.81, 196]],  // C
    [13, [130.81, 164.81, 196]],  // C
    [16, [174.61, 220, 261.63]],  // F
    [19.5, [174.61, 220, 261.63]],// F
    [20.5, [130.81, 164.81, 196]],// C
    [22.5, [98, 146.83, 196]],    // G
    [23.5, [130.81, 164.81, 196]],// C
  ];
  const PULSO = 0.58;            // segundos por pulso (tempo tranquilo)
  const PAUSA = 2.5;             // silencio entre vueltas

  let ctx, master, reverb, sonando = false, siguiente = 0, temporizador, vuelta = 0;

  function crearReverb() {
    const dur = 2.6, len = ctx.sampleRate * dur;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  function campana(f, t, vol = 0.22, dur = 1.8) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    g.connect(reverb);
    // Parciales típicos de una caja de música
    [[1, 1], [2.01, 0.35], [3.98, 0.12], [5.4, 0.05]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * mult;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  function pad(freqs, t, dur) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.4);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    const filtro = ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 900;
    g.connect(filtro);
    filtro.connect(master);
    filtro.connect(reverb);
    freqs.forEach((f) => {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = f;
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  function programarVuelta(inicio) {
    const octava = vuelta % 2 === 1 ? 2 : 1; // la segunda vuelta, una octava más aguda
    let t = inicio;
    MELODIA.forEach(([nota, pulsos]) => {
      campana(N[nota] * octava, t, octava > 1 ? 0.16 : 0.22, Math.max(1.4, pulsos * PULSO * 1.6));
      t += pulsos * PULSO;
    });
    const fin = t;
    ACORDES.forEach(([p, freqs], i) => {
      const desde = inicio + p * PULSO;
      const hasta = i < ACORDES.length - 1 ? inicio + ACORDES[i + 1][0] * PULSO : fin + 1;
      pad(freqs, desde, hasta - desde + 0.3);
    });
    vuelta++;
    return fin + PAUSA;
  }

  function bucle() {
    if (!sonando) return;
    // Programa con algo de antelación para que no haya cortes
    while (siguiente < ctx.currentTime + 4) siguiente = programarVuelta(siguiente);
    temporizador = setTimeout(bucle, 1000);
  }

  function iniciar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      reverb = crearReverb();
      const rg = ctx.createGain();
      rg.gain.value = 0.35;
      reverb.connect(rg).connect(master);
      master.connect(ctx.destination);
    }
    ctx.resume();
    if (sonando) return;
    sonando = true;
    siguiente = Math.max(siguiente, ctx.currentTime + 0.3);
    bucle();
    actualizarBoton();
  }

  function parar() {
    sonando = false;
    clearTimeout(temporizador);
    if (ctx) ctx.suspend();
    actualizarBoton();
  }

  function actualizarBoton() {
    const b = document.getElementById("botonMusica");
    if (!b) return;
    b.hidden = false;
    b.textContent = sonando ? "🎵" : "🔇";
    b.setAttribute("aria-label", sonando ? "Silenciar música" : "Poner música");
    b.classList.toggle("silenciado", !sonando);
  }

  // Al volver a la pestaña tras pausar, retoma desde un punto limpio
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !sonando) return;
    if (document.hidden) ctx.suspend();
    else { ctx.resume(); siguiente = Math.max(siguiente, ctx.currentTime + 0.3); }
  });

  window.musica = { iniciar, parar, alternar: () => (sonando ? parar() : iniciar()) };
})();
