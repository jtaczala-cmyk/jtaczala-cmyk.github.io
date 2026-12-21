/* Echo shared Web Audio — iOS-safe unlock, mute, and pentatonic notes. © 2026 Stop60. */
(function () {
  "use strict";
  var NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  var AC = null, master = null, muted = false;
  var silentEl = null, silentUrl = "", htmlTried = false;
  try { muted = localStorage.getItem("echo-mute") === "1"; } catch (eMute) {}

  function setPlaybackSession() {
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  }

  function readMute() {
    try { muted = localStorage.getItem("echo-mute") === "1"; } catch (e) {}
    return muted;
  }

  function applyMuteGain() {
    if (!master || !AC) return;
    try { master.gain.setValueAtTime(readMute() ? 0 : 1, AC.currentTime); }
    catch (e) { master.gain.value = readMute() ? 0 : 1; }
  }

  function silentWavUrl() {
    if (silentUrl) return silentUrl;
    var n = 2205, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
    function w(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 22050, true); v.setUint32(28, 44100, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, "data"); v.setUint32(40, n * 2, true);
    silentUrl = URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
    return silentUrl;
  }

  function playSilentHtml() {
    if (navigator.audioSession) return;
    try {
      if (!silentEl) {
        silentEl = document.createElement("audio");
        silentEl.setAttribute("playsinline", "");
        silentEl.setAttribute("webkit-playsinline", "");
        silentEl.playsInline = true;
        silentEl.preload = "auto";
        silentEl.loop = true;
        silentEl.src = silentWavUrl();
        silentEl.setAttribute("aria-hidden", "true");
        silentEl.style.cssText = "position:absolute;width:0;height:0;opacity:0;pointer-events:none";
        (document.body || document.documentElement).appendChild(silentEl);
      }
      var p = silentEl.play();
      htmlTried = true;
      if (p && p.catch) p.catch(function () { htmlTried = false; });
    } catch (e) { htmlTried = false; }
  }

  function audio() {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    setPlaybackSession();
    if (!AC) {
      try {
        AC = new Ctor();
        master = AC.createGain();
        master.gain.value = readMute() ? 0 : 1;
        if (AC.createDynamicsCompressor) {
          var comp = AC.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 10;
          comp.ratio.value = 6;
          comp.attack.value = 0.003;
          comp.release.value = 0.18;
          master.connect(comp);
          comp.connect(AC.destination);
        } else {
          master.connect(AC.destination);
        }
      } catch (e) { AC = null; master = null; return null; }
    }
    if (AC.state !== "running") {
      try { AC.resume(); } catch (e2) {}
    }
    applyMuteGain();
    return AC;
  }

  function unlock() {
    var ctx = audio();
    if (!ctx) return null;
    try {
      var src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) {}
    playSilentHtml();
    return ctx;
  }

  function onGesture() {
    setPlaybackSession();
    var ctx = AC;
    if (!ctx || ctx.state !== "running" || (!navigator.audioSession && !htmlTried)) unlock();
    else audio();
  }

  function tone(freq, dur, type, vol, slide) {
    if (readMute()) return;
    var ctx = audio();
    if (!ctx) return;
    function playNow() {
      if (readMute() || !ctx) return;
      try {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        var now = ctx.currentTime;
        o.type = type || "triangle";
        o.frequency.setValueAtTime(freq, now);
        if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), now + dur);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        o.connect(g);
        g.connect(master || ctx.destination);
        o.start(now);
        o.stop(now + dur + 0.02);
      } catch (e) {}
    }
    if (ctx.state !== "running") {
      try {
        var p = ctx.resume();
        if (p && typeof p.then === "function") {
          p.then(playNow).catch(function () { try { playNow(); } catch (e2) {} });
        } else {
          playNow();
        }
      } catch (e3) {
        try { playNow(); } catch (e4) {}
      }
      return;
    }
    playNow();
  }

  function playNote(id, step) {
    var oct = step >= 8 ? 2 : step >= 4 ? 1 : 0;
    var f = NOTES[(+id - 1 + 6) % 6] * Math.pow(2, oct);
    tone(f, 0.2, "triangle", 0.28);
    tone(f * 2, 0.08, "sine", 0.08);
  }
  function playTap() { tone(660, 0.05, "square", 0.10); }
  function playMiss() { tone(92, 0.32, "sine", 0.26, 52); }
  function playUndo() { tone(392, 0.09, "triangle", 0.16); }
  function playCheck() {
    tone(523.25, 0.1, "triangle", 0.2);
    tone(659.25, 0.12, "sine", 0.12);
  }
  function playWin() {
    tone(523.25, 0.14, "triangle", 0.24);
    setTimeout(function () { tone(659.25, 0.14, "triangle", 0.24); }, 90);
    setTimeout(function () { tone(783.99, 0.16, "triangle", 0.24); }, 180);
    setTimeout(function () { tone(1046.5, 0.22, "triangle", 0.26); }, 280);
  }
  function playLose() { tone(196, 0.3, "sine", 0.22, 110); }
  function playUnmute() { tone(880, 0.12, "triangle", 0.24); }

  function setMuted(on) {
    muted = !!on;
    try { localStorage.setItem("echo-mute", muted ? "1" : "0"); } catch (e) {}
    applyMuteGain();
    return muted;
  }

  function arm() {
    setPlaybackSession();
    ["touchstart", "touchend", "pointerdown", "click"].forEach(function (ev) {
      document.addEventListener(ev, onGesture, { capture: true, passive: true });
    });
  }

  window.EchoAudio = {
    NOTES: NOTES,
    audio: audio,
    unlock: unlock,
    tone: tone,
    playNote: playNote,
    playTap: playTap,
    playMiss: playMiss,
    playUndo: playUndo,
    playCheck: playCheck,
    playWin: playWin,
    playLose: playLose,
    playUnmute: playUnmute,
    isMuted: readMute,
    setMuted: setMuted,
    context: function () { return AC; }
  };

  setPlaybackSession();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();
