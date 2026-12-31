// 소리는 파일 없이 전부 코드로 만든다. 브라우저 규칙상 첫 클릭 뒤에만 소리가 난다.
var Sound = (() => {
  const KEY = "seat-mute";
  let ctx, out, hiss, rumble, timer = 0, muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch {}

  const wake = () => {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      ctx = new A();
      out = ctx.createGain(); out.gain.value = muted ? 0 : .8;
      const limit = ctx.createDynamicsCompressor(); // 소리가 겹쳐도 찢어지지 않게
      out.connect(limit); limit.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // 달리는 소리
      const src = ctx.createBufferSource(), low = ctx.createBiquadFilter();
      src.buffer = hiss; src.loop = true; low.type = "lowpass"; low.frequency.value = 170;
      rumble = ctx.createGain(); rumble.gain.value = 0;
      src.connect(low); low.connect(rumble); rumble.connect(out); src.start();
    }
    if (ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {});
    return true;
  };

  // 음 하나: from에서 to 높이로 미끄러지며 사라진다
  const tone = (from, to, len, vol, type = "square", at = 0) => {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  };
  const noise = (type, from, to, len, vol, at = 0) => {
    const t = ctx.currentTime + at, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = hiss; f.type = type; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random()); n.stop(t + len + .02);
  };
  const note = n => 440 * 2 ** ((n - 69) / 12);

  const FX = {
    // 콤보가 쌓일수록 음이 올라간다
    hit(e) {
      const n = 67 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, e.combo - 1)];
      tone(note(n), note(n + 1), .13, .22);
      if (e.perfect) tone(note(n + 7), note(n + 12), .2, .18, "square", .07);
    },
    miss() { tone(170, 85, .22, .2, "sawtooth"); },
    late() { tone(230, 170, .12, .12, "triangle"); },
    comboLost() { tone(330, 130, .3, .13, "triangle"); },
    rage() { // 김 빠지는 소리 + 으르렁 + 뛰쳐나가는 발소리
      noise("highpass", 2500, 5000, .5, .2);
      for (let i = 0; i < 5; i++) tone(150 + i * 14, 95, .09, .2, "sawtooth", i * .07);
      for (let i = 0; i < 5; i++) noise("lowpass", 260, 90, .07, .5, .38 + i * .1);
    },
    off() { tone(note(72), note(67), .2, .12, "triangle"); tone(note(64), note(60), .3, .12, "triangle", .16); },
    enter() { for (let i = 0; i < 3; i++) noise("lowpass", 320, 110, .06, .9, i * .14); },
    mean() { tone(98, 92, .35, .2, "sawtooth"); tone(92, 65, .5, .2, "sawtooth", .3); },
    arrive() { // 딩동 + 문 열리는 바람 소리
      tone(note(76), note(76), .35, .16, "sine"); tone(note(72), note(72), .5, .16, "sine", .2);
      noise("bandpass", 900, 2600, .45, .3, .1);
    },
    depart() { noise("bandpass", 2400, 700, .4, .3); noise("lowpass", 420, 70, .12, .8, .36); tone(95, 45, .14, .4, "sine", .36); },
    slap() { // 휘두르고 → 퍽 → 별
      noise("bandpass", 500, 2600, .3, .25, .25);
      noise("lowpass", 3800, 160, .2, 1, .55); tone(210, 38, .38, .9, "sine", .55); tone(140, 50, .12, .4, "square", .55);
      for (let i = 0; i < 6; i++) tone(note(84 + i % 3 * 4), note(86 + i % 3 * 4), .14, .07, "sine", .95 + i * .15);
    },
    steps() { for (let i = 0; i < 6; i++) noise("lowpass", 340, 110, .07, .5, i * .22); noise("lowpass", 500, 80, .2, .7, 1.75); }
  };

  // 추격 음악: 16칸씩 두 마디를 반복한다. 직접 지은 가락이다. 0은 쉼.
  const CHASE = {
    step: .088,
    lead: [76, 0, 76, 77, 76, 0, 72, 0, 74, 0, 74, 76, 74, 0, 71, 0, 72, 0, 72, 74, 72, 0, 69, 0, 71, 72, 71, 69, 68, 0, 64, 0],
    bass: [45, 57, 45, 57, 45, 57, 45, 57, 43, 55, 43, 55, 43, 55, 43, 55, 41, 53, 41, 53, 41, 53, 41, 53, 40, 52, 40, 52, 40, 52, 44, 56],
    drum: true
  };
  const STROLL = {
    step: .2,
    lead: [72, 0, 76, 79, 0, 76, 74, 0, 71, 0, 74, 77, 0, 74, 72, 0],
    bass: [48, 0, 0, 0, 55, 0, 0, 0, 43, 0, 0, 0, 48, 0, 0, 0]
  };
  const stopMusic = () => { clearInterval(timer); timer = 0; };
  const music = song => {
    stopMusic();
    let i = 0, next = ctx.currentTime + .05;
    const fill = () => {
      if (ctx.state !== "running") return;
      if (next < ctx.currentTime) next = ctx.currentTime + .05; // 화면을 떠났다 돌아온 경우
      while (next < ctx.currentTime + .25) {
        const k = i % song.lead.length, at = next - ctx.currentTime;
        if (song.lead[k]) tone(note(song.lead[k]), note(song.lead[k]), song.step * 1.5, song.drum ? .07 : .12, song.drum ? "square" : "sine", at);
        if (song.bass[k]) tone(note(song.bass[k]), note(song.bass[k]), song.step * 1.3, .15, "triangle", at);
        if (song.drum) { if (k % 4 === 0) tone(130, 45, .1, .3, "sine", at); if (k % 4 === 2) noise("highpass", 6000, 7000, .04, .12, at); }
        next += song.step; i++;
      }
    };
    fill(); timer = setInterval(fill, 80);
  };

  const ride = on => { if (ctx) rumble.gain.setTargetAtTime(on ? .35 : 0, ctx.currentTime, .15); };
  document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : wake(); });
  document.addEventListener("click", () => { if (ctx) wake(); }); // 전화 등으로 끊겼다가 돌아온 경우

  return {
    wake,
    fx(name, e) { if (ctx && !muted) FX[name](e); },
    ride,
    chase(any) { if (ctx) { ride(false); music(any ? CHASE : STROLL); } },
    quiet() { stopMusic(); ride(false); },
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch {}
      if (wake()) out.gain.setTargetAtTime(muted ? 0 : .8, ctx.currentTime, .02);
      return muted;
    }
  };
})();
