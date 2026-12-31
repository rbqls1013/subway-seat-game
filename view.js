{
  const $ = id => document.getElementById(id), C = CONFIG, LAST = C.stations.length - 1;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const LINES = [
    ["곧 내리시나?", "오, 일어나나?", "자리 나겠다!"],
    ["어… 아니네?", "내리는 거 맞죠?", "뭐지…"],
    ["하… 진짜.", "장난해요?", "또 속았어…"],
    ["아 좀!!", "내릴 거예요, 말 거예요!", "부들부들…"]
  ];
  const MEAN_LINES = [["뭘 봐.", "뭐.", "가만히 있어라."], ["장난치냐?", "아 짜증나게.", "뭐 하자는 거야."]];
  const talk = (p, effect) => {
    if (p.mean) return pick(MEAN_LINES[p.stress >= C.stressMax / 2 ? 1 : 0]);
    return effect < .3 ? "그건 아까 봤어요." : pick(LINES[Math.min(3, Math.floor(p.stress / C.stressMax * 4))]);
  };
  const num = n => n.toLocaleString("ko-KR");

  let s, running = false, ending = 0, shownStress = -1;
  const text = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
  const replay = (el, cls) => { el.className = ""; el.getBoundingClientRect(); el.className = cls; };
  const pop = (t, cls = "") => { text("pop", t); replay($("pop"), "go " + cls); };

  const person = () => { Scene3D.look(s.person.look, s.person.mean); shownStress = -1; };
  const mood = () => {
    const v = Math.round(s.person.stress);
    if (v === shownStress) return;
    shownStress = v;
    const t = s.person.stress / C.stressMax;
    Scene3D.stress(t);
    $("bar").style.width = t * 100 + "%";
    $("bar").style.background = t > .6 ? "#ff3b30" : "#ffc21a";
    $("prog").setAttribute("aria-valuenow", v);
  };
  const gaze = () => {
    const g = s.away ? "react" : s.person.gaze;
    Scene3D.gaze(g);
    $("mark").className = !running || s.over ? "" : g === "look" ? "on" : g === "glare" ? "on glare" : "";
    if (g === "glare" && !s.over) { text("say", "맞고 싶냐?"); text("note", "노려본다! 누르지 말고 참으세요."); }
  };
  const place = () => {
    text("where", s.doorsOpen ? `${C.stations[s.station]}역 · 문 열림` : `다음 역 ${C.stations[Math.min(LAST, s.station + 1)]}`);
    $("line").innerHTML = C.stations.map((_, i) => `<i class="${i < s.station ? "past" : i === s.station ? "here" : ""}"></i>`).join("");
    Scene3D.doors(s.doorsOpen);
    C.actions.forEach(a => {
      if (!a.doorOnly) return;
      $("act-" + a.id).disabled = !s.doorsOpen;
      $("act-" + a.id).querySelector("span").textContent = s.doorsOpen ? "지금 가능!" : "문이 열렸을 때만 가능";
    });
  };
  const score = () => text("score", `${s.sent}명 · ${num(s.points)}점`);
  const combo = hit => {
    $("combo").className = s.combo > 1 ? "on" : "";
    if (s.combo > 1) text("comboN", `${s.combo}연속!`);
    if (hit) replay($("comboN"), "hit");
  };

  // 끝나면 먼저 쫓기는 장면을 보여주고, 잠깐 뒤에 결과를 띄운다
  const finish = () => {
    running = false; ending = 0; gaze();
    $("app").className = "wide"; $("pow").className = "";
    Scene3D.chase(s.sentList, s.slapped); Sound.chase(s.sent > 0);
    pop(s.sent ? "튀어!!" : "아무도 안 쫓아온다", s.sent ? "best" : "");
    setTimeout(result, 1100);
  };
  const result = () => {
    let old = 0;
    try { old = +localStorage.getItem("seat-best-points") || 0; localStorage.setItem("seat-best-points", Math.max(old, s.points)); } catch {}
    $("end").className = s.slapped ? "slapped" : "";
    text("endTitle", s.slapped ? "머리를 맞았습니다" : "종점입니다");
    text("total", s.sent + "명");
    text("points", `${num(s.points)}점 · 최고 ${s.bestCombo}연속`);
    const n = s.sent;
    text("rank", !s.sent && !s.slapped ? "평화로운 출근길이었다." : s.slapped ? `${C.stations[s.station]}역에서 기절. 노려볼 땐 참아야 한다.`
      : n >= 10 ? "이 칸의 공공의 적." : n >= 7 ? "엉덩이로 사람을 보내는 경지." : n >= 4 ? "꽤 얄미운 승객." : "그냥 산만한 승객.");
    text("detail", s.points > old ? (old ? `신기록! 전보다 ${num(s.points - old)}점 올랐다` : "첫 기록!") : !old ? "다음엔 꼭 한 명이라도." : old === s.points ? "최고 기록과 동점!" : `최고 기록 ${num(old)}점까지 ${num(old - s.points)}점`);
    $("end").hidden = false;
    // 연타하던 손가락이 바로 다시 타기를 누르지 않게 잠깐 막는다
    $("again").disabled = true;
    setTimeout(() => { $("again").disabled = false; $("again").focus(); }, 700);
  };

  const show = events => {
    for (const e of events) {
      if (["hit", "miss", "late", "rage", "off", "arrive", "depart", "slap"].includes(e.type)) Sound.fx(e.type, e);
      if (e.type === "arrive" || e.type === "slap") Sound.ride(false);
      if (e.type === "depart") Sound.ride(true);
      if (e.type === "hit") {
        Scene3D.motion(e.action.motion);
        text("say", talk(s.person, e.effect));
        text("note", e.effect < .3 ? "같은 수법은 이제 잘 안 통한다." : e.action.text);
        pop(e.perfect ? "완벽!" : "속았다!", e.perfect ? "best" : "");
        combo(true); score(); mood(); gaze();
      } else if (e.type === "miss") {
        Scene3D.motion(e.action.motion);
        pop(e.lost > 1 ? `${e.lost}연속 끊김` : "안 봤다", "bad");
        text("note", "앞사람은 폰을 보고 있었다. 나를 볼 때 눌러야 한다.");
        combo(); mood();
      } else if (e.type === "held") { pop("참았다!"); text("say", ""); text("note", "잘 참았다. 다시 !가 뜨면 누르세요."); }
      else if (e.type === "late") pop("한발 늦음", "bad");
      else if (e.type === "comboLost") { if (e.combo > 1) { pop(`${e.combo}연속 끊김`, "bad"); Sound.fx("comboLost"); } combo(); }
      else if (e.type === "gaze") gaze();
      else if (e.type === "rage") {
        text("say", "안 앉아!!!"); text("note", "앞사람이 진절머리를 내며 떠났다!");
        pop("보냈다!", "best"); Scene3D.pose("rage"); score(); gaze();
      } else if (e.type === "off") {
        text("say", "저 내려요."); text("note", "아깝다! 앞사람이 자기 역에서 내렸다."); Scene3D.pose("off"); gaze();
      } else if (e.type === "enter") {
        person(); mood(); Scene3D.pose("enter"); gaze();
        Sound.fx(s.person.mean ? "mean" : "enter");
        text("say", s.person.mean ? "뭘 봐." : "");
        if (s.person.mean) text("note", "성격 더러운 사람! 노려볼 때는 누르지 마세요.");
      } else if (e.type === "arrive") place();
      else if (e.type === "depart") place();
      else if (e.type === "slap") {
        text("say", "야!!!"); text("note", "노려볼 때 건드렸다…"); Scene3D.motion(e.action.motion); $("pop").className = ""; Scene3D.pose("slap"); gaze();
        setTimeout(() => { if (s.slapped) $("pow").className = "on"; }, 550);
        ending = C.slapSec;
      } else if (e.type === "end") finish();
    }
  };

  const press = id => {
    if (running && !s.over) show(Engine.act(s, C, id));
  };

  let before = performance.now();
  const loop = now => {
    requestAnimationFrame(loop);
    const dt = Math.min(.1, (now - before) / 1000); before = now;
    if (!running) return;
    if (ending) { if ((ending -= dt) <= 0) finish(); return; }
    show(Engine.tick(s, C, dt));
    if (!running) return;
    mood();
    $("acts").className = s.lock > 0 ? "lock" : "";
    if (s.combo > 1) $("comboBar").style.transform = `scaleX(${Math.max(0, s.comboLeft / C.combo.keepSec)})`;
    const leg = s.doorsOpen ? s.station : s.station + 1 - s.phase / C.runSec;
    $("line").style.setProperty("--go", leg / LAST * 100 + "%");
  };

  const title = () => {
    running = false; $("app").className = "wide"; $("title").hidden = false; $("end").hidden = true;
    Scene3D.title();
  };
  const play = saved => {
    s = saved || Engine.create(C);
    running = true; ending = 0; $("app").className = ""; $("title").hidden = true;
    Scene3D.play(); Sound.quiet(); Sound.fx("depart"); Sound.ride(!s.doorsOpen);
    $("end").hidden = true; $("pow").className = ""; $("acts").className = "";
    $("line").style.setProperty("--go", s.station / LAST * 100 + "%");
    text("say", ""); text("note", "앞사람이 나를 볼 때(!) 누르세요.");
    person(); Scene3D.pose("enter"); place(); score(); mood(); combo(); gaze();
  };

  $("acts").innerHTML = C.actions.map(a => `<button id="act-${a.id}">${a.label}<span></span></button>`).join("");
  C.actions.forEach(a => {
    // 순발력 게임이라 손가락이 닿는 순간 반응한다. 키보드는 click으로 받는다.
    $("act-" + a.id).addEventListener("pointerdown", e => { if (e.button === 0) press(a.id); });
    $("act-" + a.id).addEventListener("click", e => { if (e.detail === 0) press(a.id); });
  });
  $("again").addEventListener("click", () => { Sound.wake(); play(); });
  $("go").addEventListener("click", () => { Sound.wake(); Sound.fx("steps"); $("title").hidden = true; Scene3D.sit(() => play()); });
  const speaker = () => {
    $("mute").className = Sound.muted ? "muted" : "";
    $("mute").setAttribute("aria-label", Sound.muted ? "소리 켜기" : "소리 끄기");
  };
  $("mute").addEventListener("pointerdown", e => e.stopPropagation());
  $("mute").addEventListener("click", () => { Sound.toggle(); speaker(); });
  speaker();
  $("scene").addEventListener("pointerdown", () => Scene3D.skip()); // 앉는 장면은 누르면 넘어간다
  requestAnimationFrame(loop);
  const hot = window.claude?.hot;
  const boot = d => d?.s?.v === 4 && !d.s.over ? play(d.s) : title();
  hot?.snapshot?.(() => ({ s: running ? s : null }));
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
