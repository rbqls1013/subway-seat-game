// 게임 수치는 전부 여기서 바꾼다. 지금 값은 모두 플레이해 보기 위한 임시값이다.
// [처음, 끝]으로 적힌 값은 종점에 가까워질수록 처음 값에서 끝 값으로 바뀐다.
var CONFIG = {
  // 첫 역은 출발역. 나머지 10개 역을 지나면 종점이다. (가상의 역 이름)
  stations: ["첫차", "하품", "졸음", "환승", "만원", "한숨", "눈치", "지각", "월요", "출근", "종점"],
  runSec: 4,    // 역 사이를 달리는 시간
  stopSec: 2,   // 문이 열려 있는 시간 (10개 역 × 6초 = 한 판 60초)

  // 눈 마주치기: 앞사람은 폰을 보다가 가끔 나를 본다. 볼 때 눌러야 속는다.
  gaze: {
    phoneMin: [0.6, 0.35],  // 폰을 보는 시간 (초)
    phoneMax: [1.6, 0.9],
    look: [1.3, 0.5],       // 나를 보는 시간
    perfectSec: 0.42,       // 보자마자 이 안에 누르면 "완벽"
    perfectRate: 1.25,
    reactSec: 0.4,          // 속은 뒤 황당해하는 시간
    lateSec: 0.15           // 살짝 늦게 누른 것은 봐준다
  },
  missLock: 0.7,   // 안 볼 때 누르면 이만큼 버튼이 안 먹는다
  missCalm: 6,     // 그리고 스트레스가 이만큼 내려간다

  // 콤보: 끊기지 않고 속일수록 스트레스와 점수가 커진다
  combo: { keepSec: 3.6, stressPerHit: 0.08, maxHits: 10 },
  points: { hit: 10, perfectRate: 1.5, send: 100, sendPerCombo: 20 },

  stressMax: 100,
  calmPerSecond: 5,   // 1초마다 풀리는 스트레스

  // 성격 더러운 사람: 빨리 화난다. 가끔 주먹을 들고 노려보는데, 그때 누르면 맞고 바로 끝난다
  mean: {
    rideChance: 0.6,      // 이번 판에 있을 확률 (없는 판에는 아예 안 나온다)
    chance: [0.2, 0.5],   // 있는 판에서 새로 오는 사람이 그 사람일 확률 (첫 사람과 연속은 제외)
    stressRate: 1.5,
    glareChance: 0.5,     // 고개를 들 때 노려볼 확률 (두 번 연속으로는 안 한다)
    glareSec: [1.1, 0.8], // 노려보는 시간. 이동안 콤보 시간은 멈춘다
    graceSec: 0.12        // 노려보기 직전에 이미 누르던 손가락은 헛누름으로 봐준다
  },

  // power: 오르는 스트레스, doorOnly: 문이 열렸을 때만 가능, motion: 화면 움직임
  actions: [
    { id: "hip",    label: "엉덩이 들썩거리기", power: 28, motion: "hop",  text: "엉덩이를 들썩! 다시 앉았다." },
    { id: "coat",   label: "외투 정리하기",     power: 24, motion: "sway", text: "외투를 여몄다. 그냥 추웠다." },
    { id: "phone",  label: "주머니에 폰 넣기",  power: 26, motion: "sway", text: "폰을 넣었다. 다시 꺼냈다." },
    { id: "board",  label: "전광판 응시하기",   power: 22, motion: "look", text: "전광판을 뚫어지게 봤다. 아직 멀었다." },
    { id: "bag",    label: "가방 고쳐 매기",    power: 34, motion: "hop",  text: "가방을 고쳐 멨다. 자세만 바꿨다." },
    { id: "window", label: "창밖 의미심장하게 보기", power: 20, motion: "look", text: "창밖을 의미심장하게 봤다. 의미는 없다." },
    { id: "stand",  label: "슬쩍 일어났다가 바지 정리하기", power: 55, motion: "rise", doorOnly: true, text: "벌떡 일어났다! 바지만 정리했다." }
  ],

  // 같은 버튼을 누를 때마다 효과가 이 비율로 줄고, 다른 버튼을 누르면 조금씩 회복한다
  repeatMultiplier: 0.5,
  recoverPerOtherAction: 0.34,
  minEffect: 0.1,

  // 앞사람이 몇 역 뒤에 내리는지 (이 범위에서 무작위)
  rideMin: 1,
  rideMax: 4,

  // 사람이 바뀌는 데 걸리는 시간 (초)
  rageSec: 1,
  offSec: 0.8,
  slapSec: 2.3
};
if (typeof module !== "undefined") module.exports = CONFIG;
