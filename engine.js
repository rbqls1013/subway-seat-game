// 게임 규칙만 담는다. 화면은 view.js가 그린다.
// tick: 시간이 흐른다 / act: 버튼을 누른다. 둘 다 일어난 일을 순서대로 돌려준다.
var Engine = (() => {
  const total = c => (c.stations.length - 1) * (c.runSec + c.stopSec);
  const ramp = (s, c, [a, b]) => a + (b - a) * Math.min(1, s.t / total(c));
  const phoneTime = (s, c, rng) => {
    const a = ramp(s, c, c.gaze.phoneMin), b = ramp(s, c, c.gaze.phoneMax);
    return a + rng() * (b - a);
  };

  const newPerson = (s, c, rng) => {
    // 달리는 중에 온 사람은 다음 역에서 바로 내리지 않는다
    const from = s.station + (s.doorsOpen ? 0 : 1);
    const ride = c.rideMin + Math.floor(rng() * (c.rideMax - c.rideMin + 1));
    const mean = s.meanRide && s.count > 0 && !(s.person && s.person.mean) && rng() < ramp(s, c, c.mean.chance);
    return { look: s.count++, mean, stress: 0, dest: from + ride, gaze: "phone", left: .4 + phoneTime(s, c, rng), since: 1 };
  };

  const create = (c, rng = Math.random) => {
    const s = {
      v: 4, t: 0, station: 0, doorsOpen: false, phase: c.runSec, sent: 0, sentList: [], points: 0, missed: 0,
      combo: 0, bestCombo: 0, comboLeft: 0, lock: 0, away: 0, count: 0, tired: {},
      over: false, slapped: false, meanRide: rng() < c.mean.rideChance
    };
    s.person = newPerson(s, c, rng);
    return s;
  };

  const effect = (s, c, id) => Math.max(c.minEffect, c.repeatMultiplier ** (s.tired[id] || 0));
  const canUse = (s, a) => !s.over && (!a.doorOnly || s.doorsOpen);
  const setGaze = (p, gaze, left) => { p.gaze = gaze; p.left = left; p.since = 0; };

  const tick = (s, c, dt, rng = Math.random) => {
    if (s.over) return [];
    const ev = [], p = s.person;
    s.t += dt; s.lock = Math.max(0, s.lock - dt);

    if (s.away > 0) {
      s.away -= dt;
      if (s.away <= 0) { s.away = 0; s.person = newPerson(s, c, rng); ev.push({ type: "enter" }); }
    } else {
      p.stress = Math.max(0, p.stress - c.calmPerSecond * dt);
      p.since += dt; p.left -= dt;
      if (p.left <= 0) {
        if (p.gaze === "phone") {
          p.glared = p.mean && !p.glared && rng() < c.mean.glareChance;
          if (p.glared) setGaze(p, "glare", ramp(s, c, c.mean.glareSec));
          else setGaze(p, "look", ramp(s, c, c.gaze.look));
        } else if (p.gaze === "glare") {
          setGaze(p, "phone", phoneTime(s, c, rng)); p.since = 1; ev.push({ type: "held" });
        } else { const seen = p.gaze === "look"; setGaze(p, "phone", phoneTime(s, c, rng)); if (!seen) p.since = 1; }
        ev.push({ type: "gaze" });
      }
      if (s.combo && p.gaze !== "glare" && (s.comboLeft -= dt) <= 0) { ev.push({ type: "comboLost", combo: s.combo }); s.combo = 0; }
    }

    s.phase -= dt;
    if (s.phase <= 0) {
      const last = c.stations.length - 1;
      if (!s.doorsOpen) {
        s.station++; s.doorsOpen = true; s.phase = c.stopSec; ev.push({ type: "arrive" });
        if (!s.away && s.person.dest <= s.station && s.station < last) { s.missed++; s.away = c.offSec; ev.push({ type: "off" }); }
      } else if (s.station === last) { s.over = true; ev.push({ type: "end" }); }
      else { s.doorsOpen = false; s.phase = c.runSec; ev.push({ type: "depart" }); }
    }
    return ev;
  };

  const act = (s, c, id, rng = Math.random) => {
    const a = c.actions.find(x => x.id === id), p = s.person;
    if (!a || !canUse(s, a) || s.away > 0 || s.lock > 0 || p.gaze === "react") return [];
    if (p.gaze === "glare" && p.since >= c.mean.graceSec) { // 노려볼 때 건드리면 맞는다
      s.over = s.slapped = true;
      return [{ type: "slap", action: a }];
    }
    if (p.gaze !== "look") {
      if (p.gaze === "phone" && p.since < c.gaze.lateSec) return [{ type: "late" }];
      const lost = s.combo;
      s.combo = 0; s.lock = c.missLock; p.stress = Math.max(0, p.stress - c.missCalm);
      return [{ type: "miss", action: a, lost }];
    }

    const e = effect(s, c, id), perfect = p.since <= c.gaze.perfectSec;
    s.combo++; s.comboLeft = c.combo.keepSec; s.bestCombo = Math.max(s.bestCombo, s.combo);
    const boost = 1 + Math.min(s.combo - 1, c.combo.maxHits) * c.combo.stressPerHit;
    p.stress = Math.min(c.stressMax, p.stress + a.power * e * boost * (perfect ? c.gaze.perfectRate : 1) * (p.mean ? c.mean.stressRate : 1));
    s.points += Math.round(c.points.hit * s.combo * (perfect ? c.points.perfectRate : 1));
    for (const x of c.actions)
      s.tired[x.id] = x.id === id ? (s.tired[id] || 0) + 1 : Math.max(0, (s.tired[x.id] || 0) - c.recoverPerOtherAction);
    setGaze(p, "react", c.gaze.reactSec);
    const ev = [{ type: "hit", action: a, effect: e, perfect, combo: s.combo }];

    if (p.stress >= c.stressMax) {
      s.sent++; s.sentList.push({ look: p.look, mean: p.mean }); s.points += c.points.send + c.points.sendPerCombo * s.combo; s.away = c.rageSec;
      ev.push({ type: "rage" });
    }
    return ev;
  };
  return { create, tick, act, effect, canUse, total };
})();
if (typeof module !== "undefined") module.exports = Engine;
