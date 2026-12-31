{
  const $ = id => document.getElementById(id), C = CONFIG;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const LOOKS = [
    { coat: "#3f7f78", dark: "#2c5f5a", hair: "#2a2320", style: "short", skin: [246, 205, 170] },
    { coat: "#b9517a", dark: "#8f3a5c", hair: "#4a2c20", style: "long", skin: [250, 214, 184] },
    { coat: "#5b5f6b", dark: "#414550", hair: "#9a9a98", style: "bald", skin: [233, 188, 150], glasses: 1 },
    { coat: "#d9a13a", dark: "#b07f25", hair: "#1c1b22", style: "bob", skin: [240, 198, 160], glasses: 1 },
    { coat: "#6b4fa0", dark: "#4f3880", hair: "#33231c", style: "cap", skin: [225, 176, 138] }
  ];
  const HAIR = {
    short: "M142 150q-6-66 53-66t53 66q-8-32-24-38-34 10-60-2-16 8-22 40z",
    long: "M140 228q-10-146 55-146t55 146h-18q8-84-14-112-30 12-46 0-22 28-14 112z",
    bald: "M141 158q-8-22 4-36 2 20 6 34zM249 158q8-22-4-36-2 20-6 34z",
    bob: "M138 184q-12-102 57-102t57 102h-16q4-46-8-58H162q-12 12-8 58z",
    cap: "M140 132q0-52 55-52t55 52l24 8q-2 8-18 6H140z"
  };
  const LINES = [
    ["곧 내리시나?", "오, 일어나나?", "자리 나겠다!"],
    ["어… 아니네?", "내리는 거 맞죠?", "뭐지…"],
    ["하… 진짜.", "장난해요?", "또 속았어…"],
    ["아 좀!!", "내릴 거예요, 말 거예요!", "부들부들…"]
  ];
  
  let s, busy = false;

  const draw = (p, stress) => {
    const L = LOOKS[p.look % LOOKS.length], t = Math.min(1, stress / C.stressMax);
    const mix = k => `rgb(${L.skin.map((v, i) => Math.round(v + ([222, 42, 30][i] - v) * k)).join()})`;
    const k = t ** 1.4, skin = mix(k), shade = mix(Math.min(1, k + .18));
    const by = 143 + t * 4, tilt = t * 11 - 3, curve = 10 - t * 24;
    const mouth = t >= 1 ? `<ellipse cx="195" cy="192" rx="17" ry="13" fill="#5c1210"/><path d="M181 187h28" stroke="#fff" stroke-width="5"/>`
      : `<path d="M180 190q15 ${curve} 30 0" fill="none" stroke="#6b2a20" stroke-width="4" stroke-linecap="round"/>`;
    const eye = x => `<ellipse cx="${x}" cy="157" rx="8" ry="${8 - t * 2}" fill="#fff"/><circle cx="${x}" cy="${159}" r="${4.4 - t * 1.4}" fill="#1c1b22"/>`;
    $("person").innerHTML = `
      <path d="M262 30v34" stroke="#555d59" stroke-width="5"/><circle cx="262" cy="76" r="13" fill="none" stroke="#ffc53d" stroke-width="6"/>
      <path d="M150 340h38v80h-38zM202 340h38v80h-38z" fill="#2a2f40"/>
      <path d="M242 250q36-60 22-158" fill="none" stroke="${L.dark}" stroke-width="28" stroke-linecap="round"/><circle cx="262" cy="87" r="14" fill="${skin}"/>
      <path d="M124 372q-8-150 40-158h62q48 8 40 158z" fill="${L.coat}"/><path d="M124 372q-8-150 40-158h10q-28 40-22 158z" fill="${L.dark}"/>
      <path d="M195 236v134" stroke="${L.dark}" stroke-width="3"/><path d="M132 246q-18 50-6 96" fill="none" stroke="${L.dark}" stroke-width="26" stroke-linecap="round"/><circle cx="127" cy="352" r="13" fill="${skin}"/>
      <g id="head"><path d="M180 196h30v26q-15 14-30 0z" fill="${shade}"/>
      ${L.style === "long" ? `<path d="M140 228q-10-146 55-146t55 146z" fill="${L.hair}"/>` : ""}
      <circle cx="143" cy="160" r="10" fill="${shade}"/><circle cx="247" cy="160" r="10" fill="${shade}"/>
      <path d="M145 146q0-54 50-54t50 54q0 66-50 66t-50-66z" fill="${skin}"/><path d="M145 146q0-30 16-43-8 60 22 107-38-6-38-64z" fill="${shade}" opacity=".5"/>
      <path d="${HAIR[L.style]}" fill="${L.hair}"/>
      ${eye(175)}${eye(215)}
      <path d="M164 ${by - tilt / 2}l22 ${tilt}M226 ${by - tilt / 2}l-22 ${tilt}" stroke="#2a2320" stroke-width="5" stroke-linecap="round"/>
      ${L.glasses ? `<g fill="none" stroke="#1c1b22" stroke-width="3"><circle cx="175" cy="158" r="14"/><circle cx="215" cy="158" r="14"/><path d="M189 158h12"/></g>` : ""}
      <path d="M195 162l-4 14h7" fill="none" stroke="#8a4632" stroke-width="3" stroke-linecap="round"/>${mouth}
      ${t > .6 ? `<path d="M222 106l7 9 9-6M224 124l6-7 9 6" fill="none" stroke="#8d0f0f" stroke-width="4"/>` : ""}
      ${t >= 1 ? `<g fill="#fff"><path d="M136 150l-14-8M254 150l14-8" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="116" cy="136" r="11"/><circle cx="101" cy="126" r="14"/><circle cx="84" cy="112" r="10"/><circle cx="274" cy="136" r="11"/><circle cx="289" cy="126" r="14"/><circle cx="306" cy="112" r="10"/></g>` : ""}</g>`;
    $("bar").style.width = t * 100 + "%";
    $("bar").style.background = t > .6 ? "#ff4a36" : "#ffc53d";
    $("prog").setAttribute("aria-valuenow", Math.round(t * 100));
  };

  const place = (station, open) => {
    const last = C.stations.length - 1;
    $("where").textContent = open ? `${C.stations[station]}역 · 문 열림` : `다음 역 ${C.stations[Math.min(last, station + 1)]}`;
    $("line").innerHTML = C.stations.map((_, i) => `<i class="${i < station ? "past" : i === station ? "here" : ""}"></i>`).join("");
    $("scene").classList.toggle("open", open);
    $("platform").setAttribute("visibility", open ? "visible" : "hidden");
    $("outside").setAttribute("visibility", open ? "hidden" : "visible");
    $("sign").textContent = C.stations[station] + "역";
  };
  const showScore = n => { $("score").textContent = `떠나보낸 사람 ${n}명`; };

  const buttons = () => C.actions.forEach(a => {
    const b = $("act-" + a.id), ok = Engine.canUse(s, a);
    b.disabled = !ok;
    b.querySelector("span").textContent = ok ? "" : "문이 열렸을 때만 가능";
  });

  const replay = (el, cls) => { el.setAttribute("class", ""); el.getBoundingClientRect(); el.setAttribute("class", cls); };

  const finish = () => {
    const n = s.score;
    let best = n;
    try { best = Math.max(n, +localStorage.getItem("seat-best") || 0); localStorage.setItem("seat-best", best); } catch {}
    $("total").textContent = n + "명";
    $("rank").textContent = n >= 7 ? "이 칸의 공공의 적." : n >= 5 ? "엉덩이로 사람을 보내는 경지." : n >= 3 ? "꽤 얄미운 승객." : "그냥 산만한 승객.";
    $("detail").textContent = `자기 역에서 먼저 내린 사람 ${s.missed}명\n최고 기록 ${best}명`;
    $("end").hidden = false;
    $("again").focus();
  };

  const play = async id => {
    if (busy) return;
    busy = true; $("acts").classList.add("busy");
    const person = { ...s.person };
    let shown = person, score = s.score;
    for (const e of Engine.act(s, C, id)) {
      if (e.type === "hit") {
        replay($("cam"), e.action.motion);
        draw(shown, e.stress);
        $("note").textContent = e.action.text + (e.effect < .6 ? " 이제 잘 안 속는다." : "");
        $("say").textContent = e.effect < .3 ? "그건 아까 봤어요." : LINES[Math.min(3, Math.floor(e.stress / C.stressMax * 4))][Math.floor(Math.random() * 3)];
        await wait(C.hitMs);
      } else if (e.type === "rage") {
        $("say").textContent = "안 앉아!!!"; $("note").textContent = "앞사람이 진절머리를 내며 떠났다!";
        showScore(++score); $("person").setAttribute("class", "rage");
        await wait(C.leaveMs);
      } else if (e.type === "off") {
        $("say").textContent = "저 내려요."; $("note").textContent = "아깝다! 앞사람이 자기 역에서 내렸다.";
        await wait(C.leaveMs / 2); $("person").setAttribute("class", "off"); await wait(C.leaveMs / 2);
      } else if (e.type === "enter") {
        shown = e.person; $("say").textContent = "";
        $("person").setAttribute("class", "wait"); draw(shown, 0);
        $("person").getBoundingClientRect(); $("person").setAttribute("class", "");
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
    $("end").hidden = true; $("say").textContent = ""; $("person").setAttribute("class", "");
    $("note").textContent = "앞사람을 열받게 해서 보내세요. 가만있으면 화가 풀립니다.";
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
