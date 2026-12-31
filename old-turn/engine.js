// 게임 규칙만 담는다. 화면은 view.js가 그린다.
var Engine = (() => {
  const newPerson = (s, c, rng) => {
    // 달리는 중에 온 사람은 다음 역에서 바로 내리지 않는다
    const from = s.station + (s.doorsOpen ? 0 : 1);
    const ride = c.rideMin + Math.floor(rng() * (c.rideMax - c.rideMin + 1));
    const mean = !!s.meanRide && s.count > 0 && !(s.person && s.person.mean) && rng() < c.mean.chance;
    return { look: s.count++, mean, stress: 0, dest: from + ride };
  };

  const create = (c, rng = Math.random) => {
    const s = { station: 0, doorsOpen: false, moves: 0, score: 0, missed: 0, count: 0, tired: {}, over: false, meanRide: rng() < c.mean.rideChance };
    s.person = newPerson(s, c, rng);
    return s;
  };

  const effect = (s, c, id) => Math.max(c.minEffect, c.repeatMultiplier ** (s.tired[id] || 0));
  const canUse = (s, a) => !s.over && (!a.doorOnly || s.doorsOpen);

  // 시간이 지나면 앞사람 화가 천천히 풀린다
  const calm = (s, c, sec) => {
    if (!s.over) s.person.stress = Math.max(0, s.person.stress - c.calmPerSecond * sec);
  };

  // 행동 하나를 처리하고, 일어난 일을 순서대로 돌려준다
  const act = (s, c, id, rng = Math.random) => {
    const a = c.actions.find(x => x.id === id);
    if (!a || !canUse(s, a)) return [];
    const ev = [], last = c.stations.length - 1;
    const e = effect(s, c, id), gain = Math.round(a.power * e * (s.person.mean ? c.mean.stressRate : 1));
    s.person.stress = Math.min(c.stressMax, s.person.stress + gain);
    ev.push({ type: "hit", action: a, gain, effect: e, stress: s.person.stress });

    for (const x of c.actions)
      s.tired[x.id] = x.id === id ? (s.tired[id] || 0) + 1 : Math.max(0, (s.tired[x.id] || 0) - c.recoverPerOtherAction);

    // 성격 더러운 사람은 바가 다 차기 전에 때릴 수 있다. 맞으면 끝.
    const p = s.person;
    if (p.mean && p.stress >= c.mean.slapFrom && p.stress < c.stressMax && rng() < c.mean.slapChance) {
      s.over = s.slapped = true;
      ev.push({ type: "slap" }, { type: "end" });
      return ev;
    }

    s.moves++;
    const swap = type => { ev.push({ type }); s.person = newPerson(s, c, rng); ev.push({ type: "enter", person: { ...s.person } }); };
    const ends = s.doorsOpen && s.station === last && s.moves >= c.movesStopped;
    if (s.person.stress >= c.stressMax) {
      s.score++;
      if (ends) ev.push({ type: "rage" }); else swap("rage");
    }
    if (ends) { s.over = true; ev.push({ type: "end" }); }
    else if (s.doorsOpen && s.moves >= c.movesStopped) {
      s.doorsOpen = false; s.moves = 0; ev.push({ type: "depart" });
    } else if (!s.doorsOpen && s.moves >= c.movesRunning) {
      s.station++; s.doorsOpen = true; s.moves = 0;
      ev.push({ type: "arrive", station: s.station });
      if (s.person.dest <= s.station && s.station < last) { s.missed++; swap("off"); }
    }
    return ev;
  };
  return { create, act, calm, effect, canUse };
})();
if (typeof module !== "undefined") module.exports = Engine;
