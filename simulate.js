// 규칙 점검용: node simulate.js — 실력별 결과를 본다
const C = require("./config.js"), E = require("./engine.js");
const best = s => C.actions.filter(a => E.canUse(s, a)).sort((a, b) => b.power * E.effect(s, C, b.id) - a.power * E.effect(s, C, a.id))[0].id;
const any = s => { const o = C.actions.filter(a => E.canUse(s, a)); return o[Math.floor(Math.random() * o.length)].id; };
// rt: 반응 시간, wob: 흔들림, slip: 1초에 헛누를 확률, careful: 더러운 사람이 위험하면 기다림
const bots = {
  "마구 연타": { mash: 1, pick: any },
  "처음 하는 사람": { rt: .62, wob: .2, slip: .15, pick: any },
  "익숙한 사람": { rt: .45, wob: .1, slip: .05, pick: best },
  "고수": { rt: .34, wob: .05, slip: .01, pick: best, careful: 1 }
};
for (const [name, b] of Object.entries(bots)) {
  const N = 1500; let sent = 0, pts = [], combo = 0, slap = 0, missed = 0;
  for (let i = 0; i < N; i++) {
    const s = E.create(C), dt = .02; let rt = b.rt;
    while (!s.over) {
      E.tick(s, C, dt);
      if (s.over || s.away) continue;
      const p = s.person;
      if (b.mash) { if (Math.random() < dt * 8) E.act(s, C, b.pick(s)); continue; }
      if (p.gaze === "phone") { rt = b.rt + (Math.random() * 2 - 1) * b.wob; if (p.since > .3 && Math.random() < b.slip * dt) E.act(s, C, b.pick(s)); }
      if (p.gaze === "look" && p.since >= rt) {
        const id = b.pick(s), pow = C.actions.find(a => a.id === id).power * E.effect(s, C, id) * 1.5;
        if (b.careful && p.mean && p.stress + pow >= C.mean.slapFrom && p.stress + pow < 85) continue;
        E.act(s, C, id);
      }
    }
    sent += s.sent; pts.push(s.points); combo += s.bestCombo; slap += s.slapped; missed += s.missed;
  }
  pts.sort((a, b) => a - b);
  console.log(name, "| 보낸 사람", (sent / N).toFixed(1), "| 점수", pts[N * .1 | 0], "~", pts[N >> 1], "~", pts[N * .9 | 0], "| 최고 연속", (combo / N).toFixed(1), "| 먼저 내림", (missed / N).toFixed(1), "| 맞고 끝", (slap / N * 100).toFixed(0) + "%");
}
