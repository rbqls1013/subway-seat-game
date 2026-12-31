// 규칙 점검용: node simulate.js — 플레이 방식별 평균 점수를 본다
const C = require("./config.js"), E = require("./engine.js");
const THINK = +process.argv[2] || 1.5; // 버튼 하나 고르는 데 걸리는 시간(초)
const plays = {
  "한 버튼만 연타": () => "hip",
  "아무거나": (s, o) => o[Math.floor(Math.random() * o.length)].id,
  "제일 센 것 고르기": (s, o) => o.map(a => [a.power * E.effect(s, C, a.id), a.id]).sort((a, b) => b[0] - a[0])[0][1],
  "센 것 + 위험하면 달래기": (s, o) => {
    const best = o.map(a => [a.power * E.effect(s, C, a.id) * (s.person.mean ? C.mean.stressRate : 1), a.id]).sort((a, b) => b[0] - a[0]);
    if (!s.person.mean || s.person.stress + best[0][0] >= C.stressMax) return best[0][1];
    // 때리지 않는 선을 넘지 않게 쉬었다가 누른다
    const pick = best.find(b => b[0] < C.mean.slapFrom - 1) || best[best.length - 1];
    s.person.stress = Math.max(0, Math.min(s.person.stress, C.mean.slapFrom - 1 - pick[0]));
    return pick[1];
  }
};
for (const [name, f] of Object.entries(plays)) {
  const N = 5000, r = []; let slap = 0, met = 0, miss = 0, turns = 0;
  for (let i = 0; i < N; i++) {
    const s = E.create(C); let seen = false;
    while (!s.over) { E.calm(s, C, THINK); seen = seen || s.person.mean; E.act(s, C, f(s, C.actions.filter(a => E.canUse(s, a)))); turns++; }
    r.push(s.score); miss += s.missed; slap += !!s.slapped; met += seen;
  }
  console.log(name, "| 평균", (r.reduce((a, b) => a + b) / N).toFixed(2), "| 최소~최대", Math.min(...r), "~", Math.max(...r), "| 먼저 내림", (miss / N).toFixed(2), "| 더러운 사람 만난 판", (met / N * 100).toFixed(0) + "%", "| 맞고 끝남", (slap / N * 100).toFixed(0) + "%");
}
