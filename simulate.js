// 규칙 점검용: node simulate.js — 실력별 결과를 본다
const C = require("./config.js"), E = require("./engine.js");
const best = s => C.actions.filter(a => E.canUse(s, a)).sort((a, b) => b.power * E.effect(s, C, b.id) - a.power * E.effect(s, C, a.id))[0].id;
const any = s => { const o = C.actions.filter(a => E.canUse(s, a)); return o[Math.floor(Math.random() * o.length)].id; };
// rt: 반응 시간, wob: 흔들림, slip: 1초에 헛누를 확률, fooled: 노려보는데 못 참고 누를 확률
const bots = {
  "마구 연타": { mash: 1, pick: any },
  "처음 하는 사람": { rt: .62, wob: .2, slip: .15, fooled: .3, pick: any },
  "익숙한 사람": { rt: .45, wob: .1, slip: .05, fooled: .07, pick: best },
  "고수": { rt: .34, wob: .05, slip: .01, fooled: .02, pick: best }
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
      if (p.gaze === "glare" && p.since >= rt && !p.judged) { p.judged = 1; if (Math.random() < b.fooled) E.act(s, C, b.pick(s)); }
      if (p.gaze === "phone") p.judged = 0;
      if (p.gaze === "look" && p.since >= rt) {
        E.act(s, C, b.pick(s));
      }
    }
    sent += s.sent; pts.push(s.points); combo += s.bestCombo; slap += s.slapped; missed += s.missed;
  }
  pts.sort((a, b) => a - b);
  console.log(name, "| 보낸 사람", (sent / N).toFixed(1), "| 점수", pts[N * .1 | 0], "~", pts[N >> 1], "~", pts[N * .9 | 0], "| 최고 연속", (combo / N).toFixed(1), "| 먼저 내림", (missed / N).toFixed(1), "| 맞고 끝", (slap / N * 100).toFixed(0) + "%");
}
