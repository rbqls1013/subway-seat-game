{
  const $ = id => document.getElementById(id), C = CONFIG;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const LINES = [
    ["곧 내리시나?", "오, 일어나나?", "자리 나겠다!"],
    ["어… 아니네?", "내리는 거 맞죠?", "뭐지…"],
    ["하… 진짜.", "장난해요?", "또 속았어…"],
    ["아 좀!!", "내릴 거예요, 말 거예요!", "부들부들…"]
  ];
  const MEAN_LINES = [["뭘 봐.", "뭐.", "가만히 있어라."], ["장난치냐?", "한 번만 더 해봐.", "맞고 싶냐?"]];
  const talk = (p, stress, effect) => {
    const i = Math.floor(Math.random() * 3);
    if (p.mean) return MEAN_LINES[stress >= C.mean.slapFrom ? 1 : 0][i];
    return effect < .3 ? "그건 아까 봤어요." : LINES[Math.min(3, Math.floor(stress / C.stressMax * 4))][i];
  };
  let s, busy = false;

  const draw = (p, stress) => {
    const t = Math.min(1, stress / C.stressMax);
    Scene3D.look(p.look, p.mean); Scene3D.stress(t);
    $("bar").style.width = t * 100 + "%";
    $("bar").style.background = t > .6 ? "#ff3b30" : "#ffc21a";
    $("prog").setAttribute("aria-valuenow", Math.round(t * 100));
  };

  const place = (station, open) => {
    const last = C.stations.length - 1;
    $("where").textContent = open ? `${C.stations[station]}역 · 문 열림` : `다음 역 ${C.stations[Math.min(last, station + 1)]}`;
    $("line").innerHTML = C.stations.map((_, i) => `<i class="${i < station ? "past" : i === station ? "here" : ""}"></i>`).join("");
    Scene3D.doors(open);
  };
  const showScore = n => { $("score").textContent = `떠나보낸 사람 ${n}명`; };

  const buttons = () => C.actions.forEach(a => {
    const b = $("act-" + a.id), ok = Engine.canUse(s, a);
    b.disabled = !ok;
    b.querySelector("span").textContent = ok ? "" : "문이 열렸을 때만 가능";
  });

  const finish = () => {
    const n = s.score;
    let best = n;
    try { best = Math.max(n, +localStorage.getItem("seat-best") || 0); localStorage.setItem("seat-best", best); } catch {}
    $("total").textContent = n + "명";
    $("rank").textContent = s.slapped ? `${C.stations[s.station]}역을 지나다 기절. 사람 봐 가며 하자.` : n >= 7 ? "이 칸의 공공의 적." : n >= 5 ? "엉덩이로 사람을 보내는 경지." : n >= 3 ? "꽤 얄미운 승객." : "그냥 산만한 승객.";
    $("detail").textContent = `자기 역에서 먼저 내린 사람 ${s.missed}명\n최고 기록 ${best}명`;
    $("end").className = s.slapped ? "slapped" : "";
    $("endTitle").textContent = s.slapped ? "머리를 맞았습니다" : "종점입니다";
    $("end").hidden = false;
    $("again").focus();
  };

  const play = async id => {
    if (busy) return;
    busy = true; $("logo").className = "gone"; $("acts").classList.add("busy");
    const person = { ...s.person };
    let shown = person, score = s.score;
    for (const e of Engine.act(s, C, id)) {
      if (e.type === "hit") {
        Scene3D.motion(e.action.motion);
        draw(shown, e.stress);
        $("note").textContent = e.action.text + (e.effect < .6 ? " 이제 잘 안 속는다." : "");
        $("say").textContent = talk(shown, e.stress, e.effect);
        await wait(C.hitMs);
      } else if (e.type === "rage") {
        $("say").textContent = "안 앉아!!!"; $("note").textContent = "앞사람이 진절머리를 내며 떠났다!";
        showScore(++score); Scene3D.pose("rage");
        await wait(C.leaveMs);
      } else if (e.type === "slap") {
        $("say").textContent = "야!!!"; $("note").textContent = "선을 넘었다…"; Scene3D.pose("slap");
        await wait(C.slapMs * .24); $("pow").className = "on";
        await wait(C.slapMs * .76);
      } else if (e.type === "off") {
        $("say").textContent = "저 내려요."; $("note").textContent = "아깝다! 앞사람이 자기 역에서 내렸다.";
        await wait(C.leaveMs / 2); Scene3D.pose("off"); await wait(C.leaveMs / 2);
      } else if (e.type === "enter") {
        shown = e.person; $("say").textContent = "";
        draw(shown, 0); Scene3D.pose("enter");
        if (shown.mean) { $("say").textContent = "뭘 봐."; $("note").textContent = "성격 더러워 보이는 사람이 왔다. 조심!"; }
        await wait(C.arriveMs);
      } else if (e.type === "arrive") {
        place(e.station, true); $("note").textContent = `${C.stations[e.station]}역입니다. 문이 열렸다.`;
        await wait(C.arriveMs);
      } else if (e.type === "depart") place(s.station, false);
      else if (e.type === "end") finish();
    }
    buttons();
    busy = false; $("acts").classList.remove("busy");
  };

  const start = saved => {
    s = saved?.s?.person && saved.s.station < C.stations.length ? saved.s : Engine.create(C);
    $("end").hidden = true; $("logo").className = s.count > 1 || s.moves || s.station ? "gone" : ""; $("pow").className = ""; $("say").textContent = ""; Scene3D.pose("");
    $("note").textContent = "앞사람을 열받게 하세요. 쉬면 화가 풀려요.";
    place(s.station, s.doorsOpen); showScore(s.score); draw(s.person, s.person.stress); buttons();
    if (s.over) finish();
  };

  $("acts").innerHTML = C.actions.map(a => `<button id="act-${a.id}">${a.label}<span></span></button>`).join("");
  C.actions.forEach(a => $("act-" + a.id).addEventListener("click", () => play(a.id)));
  $("again").addEventListener("click", () => start());
  // 행동 장면이 나오거나 화면을 안 보는 동안에는 줄지 않는다
  let last = Date.now();
  setInterval(() => {
    const now = Date.now(), sec = Math.min(1, (now - last) / 1000);
    last = now;
    if (!s || busy || s.over || document.hidden || s.person.stress <= 0) return;
    Engine.calm(s, C, sec);
    draw(s.person, s.person.stress);
  }, 250);
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ s }));
  if (hot?.ready) hot.ready(start); else start(hot?.data);
}
