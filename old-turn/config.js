// 게임 수치는 전부 여기서 바꾼다. 지금 값은 모두 플레이해 보기 위한 임시값이다.
var CONFIG = {
  // 첫 역은 출발역. 나머지 10개 역을 지나면 종점이다. (가상의 역 이름)
  stations: ["첫차", "하품", "졸음", "환승", "만원", "한숨", "눈치", "지각", "월요", "출근", "종점"],

  // 역 하나마다: 달리는 동안 2번 + 문 열린 동안 1번 = 3번 행동
  movesRunning: 2,
  movesStopped: 1,

  stressMax: 100,

  // 가만히 있으면 1초마다 이만큼 스트레스가 풀린다 (행동 장면이 나오는 동안은 멈춤)
  calmPerSecond: 5,

  // 성격 더러운 사람: 빨리 화나고, 바가 다 차기 전에 머리를 후릴 수 있다 (맞으면 바로 끝)
  mean: {
    rideChance: 0.6,   // 이번 판에 성격 더러운 사람이 있을 확률 (없는 판에는 아예 안 나온다)
    chance: 0.35,      // 있는 판에서 새로 오는 사람이 그 사람일 확률 (첫 사람과 연속은 제외)
    stressRate: 1.5,   // 스트레스가 오르는 배수
    slapFrom: 45,      // 스트레스가 이만큼 넘었을 때 건드리면 맞을 수 있다
    slapChance: 0.3    // 그때 맞을 확률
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

  // 장면이 머무는 시간(밀리초)
  hitMs: 650,
  leaveMs: 1200,
  slapMs: 2300,
  arriveMs: 600
};
if (typeof module !== "undefined") module.exports = CONFIG;
