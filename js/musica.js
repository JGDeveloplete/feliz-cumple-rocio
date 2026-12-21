/* =========================================================
   Música de fondo: nana tranquila de cajita de música
   (melodía original), sintetizada en el navegador con Web Audio.
   Sin archivos de audio.
   ========================================================= */
(() => {
  // Nota -> frecuencia (A4 = 440 Hz)
  const SEMI = { C: -9, "C#": -8, D: -7, "D#": -6, E: -5, F: -4, "F#": -3, G: -2, "G#": -1, A: 0, "A#": 1, B: 2 };
  const f = (n) => {
    const m = n.match(/^([A-G]#?)(\d)$/);
    return 440 * Math.pow(2, (SEMI[m[1]] + (Number(m[2]) - 4) * 12) / 12);
  };

  // 8 compases de 4 pulsos: acorde (arpegio grave) + melodía [nota, pulsos]
  const COMPASES = [
    { acorde: ["D3", "A3", "D4", "F#4"], melodia: [["F#5", 2], ["A5", 1], ["F#5", 1]] },
    { acorde: ["B2", "F#3", "B3", "D4"], melodia: [["E5", 2], ["D5", 2]] },
    { acorde: ["G2", "D3", "G3", "B3"], melodia: [["B4", 1], ["D5", 1], ["G5", 2]] },
    { acorde: ["A2", "E3", "A3", "C#4"], melodia: [["F#5", 1], ["E5", 1], ["C#5", 2]] },
    { acorde: ["D3", "A3", "D4", "F#4"], melodia: [["F#5", 2], ["A5", 1], ["B5", 1]] },
    { acorde: ["B2", "F#3", "B3", "D4"], melodia: [["A5", 2], ["F#5", 2]] },
    { acorde: ["E3", "B3", "E4", "G4"], melodia: [["G5", 1], ["F#5", 1], ["E5", 2]] },
    { acorde: ["A2", "E3", "A3", "C#4"], melodia: [["E5", 1], ["C#5", 1], ["D5", 2]] },
  ];
  const PULSO = 0.78;   // tempo lento y tranquilo
  const PAUSA = 1.6;    // respiro entre vueltas

  let ctx, master, reverb, sonando = false, siguiente = 0, temporizador, vuelta = 0;

  function crearReverb() {
    const dur = 3.4, len = ctx.sampleRate * dur;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const conv = ctx.createConvolver();
    conv.buffer = buf;
    return conv;
  }

  // Campanita suave (pocos armónicos, ataque blando)
  function campana(freq, t, vol, dur, brillo = 1) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    g.connect(reverb);
    [[1, 1], [2, 0.18 * brillo], [3.01, 0.05 * brillo]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * mult;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  function programarVuelta(inicio) {
    // Cada dos vueltas, la melodía descansa y solo suenan los arpegios: más ambiente, menos insistente
    const conMelodia = vuelta % 3 !== 2;
    let t = inicio;
    COMPASES.forEach(({ acorde, melodia }) => {
      // Arpegio grave: una nota por pulso
      for (let p = 0; p < 4; p++) campana(f(acorde[p]), t + p * PULSO, 0.07, 2.4, 0.4);
      // Melodía
      if (conMelodia) {
        let tm = t;
        melodia.forEach(([nota, pulsos]) => {
          campana(f(nota), tm, 0.12, Math.max(1.8, pulsos * PULSO * 1.8));
          tm += pulsos * PULSO;
        });
      }
      t += 4 * PULSO;
    });
    vuelta++;
    return t + PAUSA;
  }

  function bucle() {
    if (!sonando) return;
    while (siguiente < ctx.currentTime + 4) siguiente = programarVuelta(siguiente);
    temporizador = setTimeout(bucle, 1000);
  }

  function iniciar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      reverb = crearReverb();
      const rg = ctx.createGain();
      rg.gain.value = 0.45;
      reverb.connect(rg).connect(master);
      // Entrada suave (fade-in) para que no "salte"
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 3);
      master.connect(ctx.destination);
    }
    ctx.resume();
    if (sonando) return;
    sonando = true;
    siguiente = Math.max(siguiente, ctx.currentTime + 0.4);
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

  document.addEventListener("visibilitychange", () => {
    if (!ctx || !sonando) return;
    if (document.hidden) ctx.suspend();
    else { ctx.resume(); siguiente = Math.max(siguiente, ctx.currentTime + 0.3); }
  });

  window.musica = { iniciar, parar, alternar: () => (sonando ? parar() : iniciar()) };
})();
