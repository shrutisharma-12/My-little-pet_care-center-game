// My Little Pet  - Phase 2: Full-Body Animated Pet Characters & Core Round State

const PETS = {
  cat: {
    name: "Oreo the Cat",
    shortName: "Oreo",
    personality: "Oreo the Cat loves naps",
    themeClass: "theme-cat",
    furColor: "#EEA03A",
    shadeColor: "#E65C32",
    highlightColor: "#F0AA52",
    accentColor: "#FFF6E8",
    cheekColor: "#F0B0D4",
    padColor: "#E683A8",
    foodIcon: "🐟",
    foods: [
      { icon: "🐟", label: "Fish" },
      { icon: "🥣", label: "Crunch" },
      { icon: "🥛", label: "Milk" }
    ]
  },
  dog: {
    name: "Bruno the Dog",
    shortName: "Bruno",
    personality: "Bruno the Dog loves fetch",
    themeClass: "theme-dog",
    furColor: "#F0AA52",
    shadeColor: "#EEA03A",
    earColor: "#E65C32",
    accentColor: "#FFF6E8",
    cheekColor: "#F0B0D4",
    padColor: "#E683A8",
    foodIcon: "🦴",
    foods: [
      { icon: "🦴", label: "Bone" },
      { icon: "🥩", label: "Treat" },
      { icon: "🥕", label: "Carrot" }
    ]
  },
  parrot: {
    name: "Kiwi the Parrot",
    shortName: "Kiwi",
    personality: "Kiwi the Parrot loves songs",
    themeClass: "theme-parrot",
    furColor: "#66C846",
    shadeColor: "#5CB060",
    wingColor: "#46A0DC",
    accentColor: "#F2CC44",
    pinkAccent: "#E862A8",
    cheekColor: "#F0B0D4",
    foodIcon: "🍓",
    foods: [
      { icon: "🍓", label: "Berry" },
      { icon: "🌻", label: "Seeds" },
      { icon: "🥭", label: "Mango" }
    ]
  }
};

const DIFFICULTY_SETTINGS = {
  easy: {
    label: "🌱 Easy",
    duration: 60,
    hungerDecay: 1.6,
    cleanDecay: 1.3,
    happyDecay: 1.4,
    energyDecay: 1.2,
    lowNeedCutoff: 25,
    lowHealthDrain: 2.4,
    winThreshold: 40,
    bonusThreshold: 68
  },
  normal: {
    label: "⭐ Normal",
    duration: 45,
    hungerDecay: 2.5,
    cleanDecay: 2.1,
    happyDecay: 2.2,
    energyDecay: 1.9,
    lowNeedCutoff: 30,
    lowHealthDrain: 4.8,
    winThreshold: 52,
    bonusThreshold: 72
  }
};

const HIGH_SCORE_STORAGE_KEY = "myLittlePetBestScore";
const SOUND_PREF_STORAGE_KEY = "myLittlePetSoundEnabled";

const gameState = {
  selectedPet: null,
  difficulty: "easy",
  carouselIndex: 0,
  isActive: false,
  isPaused: false,
  pausedByConfirm: false,
  roundCompleted: false,
  score: 0,
  bestScore: 0,
  timeLeft: 60,
  secondsElapsed: 0,
  soundEnabled: true,
  activeZone: null,
  lastMood: "happy",
  currentPose: "idle",
  petPosX: 0,
  facingLeft: false,
  lastPopupTime: 0,
  temporaryMood: null,
  lullabyOn: false,
  blanketOn: false,
  nightOn: false,
  restBonusGranted: false,
  selectedPlayToy: null,
  playCatches: 0,
  lastPetTouchTime: 0,
  activityCounts: {
    feed: 0,
    bath: 0,
    play: 0,
    rest: 0,
    care: 0
  },
  stats: {
    happiness: 80,
    health: 90,
    hunger: 75,
    cleanliness: 80,
    energy: 85
  }
};

let roundTimerId = null;
let behaviorIntervalId = null;
let blinkIntervalId = null;
let lullabyLoopId = null;
let lullabyStep = 0;
let popupTimeoutId = null;
let speechTimeoutId = null;
let tempMoodTimeoutId = null;
let countUpTimerId = null;
let cooldownTimers = {};
let audioCtx = null;
let masterGainNode = null;
const soundCooldowns = {};
let svgRenderSeq = 0;

// DOM References
const selectionScreen = document.getElementById("selectionScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");
const gameHud = document.getElementById("gameHud");

const carouselViewport = document.getElementById("carouselViewport");
const carouselTrack = document.getElementById("carouselTrack");
const carouselPrevBtn = document.getElementById("carouselPrevBtn");
const carouselNextBtn = document.getElementById("carouselNextBtn");
const carouselDots = document.querySelectorAll(".dot-btn");
const petCards = document.querySelectorAll(".pet-card");
const selectPetButtons = document.querySelectorAll("[data-select-pet]");

const diffButtons = document.querySelectorAll(".diff-btn");
const startBox = document.getElementById("startBox");
const selectedPetSummary = document.getElementById("selectedPetSummary");
const startBtn = document.getElementById("startBtn");
const soundToggleBtn = document.getElementById("soundToggleBtn");

const difficultyBadge = document.getElementById("difficultyBadge");
const scorePill = document.getElementById("scorePill");
const scoreDisplay = document.getElementById("scoreDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const timerPill = document.getElementById("timerPill");
const bestScoreDisplay = document.getElementById("bestScoreDisplay");

const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const pauseOverlay = document.getElementById("pauseOverlay");
const resetRequestBtn = document.getElementById("resetRequestBtn");
const resetConfirmModal = document.getElementById("resetConfirmModal");
const cancelResetBtn = document.getElementById("cancelResetBtn");
const confirmResetBtn = document.getElementById("confirmResetBtn");

const petStage = document.getElementById("petStage");
const petNameTag = document.getElementById("petNameTag");
const moodBadge = document.getElementById("moodBadge");
const popupAlert = document.getElementById("popupAlert");
const speechBubble = document.getElementById("speechBubble");
const petMover = document.getElementById("petMover");
const effectsLayer = document.getElementById("effectsLayer");
const petTouchArea = document.getElementById("petTouchArea");
const petDisplay = document.getElementById("petDisplay");
const sleepBlanket = document.getElementById("sleepBlanket");
const roomBowl = document.getElementById("roomBowl");
const roomBowlFood = document.getElementById("roomBowlFood");
const roomBed = document.getElementById("roomBed");
const roomTub = document.getElementById("roomTub");
const roomToyCorner = document.getElementById("roomToyCorner");
const roomToyIcon = document.getElementById("roomToyIcon");

const activityZone = document.getElementById("activityZone");
const activityTitle = document.getElementById("activityTitle");
const activityPrompt = document.getElementById("activityPrompt");
const activityInteractiveArea = document.getElementById("activityInteractiveArea");
const closeActivityBtn = document.getElementById("closeActivityBtn");

const feedBtn = document.getElementById("feedBtn");
const bathBtn = document.getElementById("bathBtn");
const playBtn = document.getElementById("playBtn");
const restBtn = document.getElementById("restBtn");
const checkupBtn = document.getElementById("checkupBtn");
const medicineBtn = document.getElementById("medicineBtn");
const actionButtons = [feedBtn, bathBtn, playBtn, restBtn, checkupBtn, medicineBtn];

const resultCelebrationFx = document.getElementById("resultCelebrationFx");
const resultIcon = document.getElementById("resultIcon");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const resultPetPose = document.getElementById("resultPetPose");
const finalScoreDisplay = document.getElementById("finalScoreDisplay");
const resultBestScoreDisplay = document.getElementById("resultBestScoreDisplay");
const starRatingBox = document.getElementById("starRatingBox");
const newHighScoreBadge = document.getElementById("newHighScoreBadge");
const careReportGrid = document.getElementById("careReportGrid");
const careAdviceText = document.getElementById("careAdviceText");
const activityCountsGrid = document.getElementById("activityCountsGrid");
const rewardBadgesList = document.getElementById("rewardBadgesList");
const resultRestartBtn = document.getElementById("resultRestartBtn");
const resultChangePetBtn = document.getElementById("resultChangePetBtn");
const resultResetBtn = document.getElementById("resultResetBtn");

// Detailed Full-Body SVG Characters using strictly Kids Palette + White/Cream
function getPetSVG(petKey, mood = "happy") {
  const pet = PETS[petKey] || PETS.cat;
  const isSick = mood === "sick" || mood === "tummyache";
  const ink = "#461A7E";
  svgRenderSeq += 1;
  const gradId = `coat-${petKey}-${mood}-${svgRenderSeq}`;

  // Glossy eyes with dual reflections
  let eyes = `
    <g class="pet-eyes-open">
      <ellipse cx="94" cy="70" rx="7.5" ry="8.5" fill="${ink}" />
      <ellipse cx="126" cy="70" rx="7.5" ry="8.5" fill="${ink}" />
      <circle cx="96.5" cy="67" r="2.7" fill="#FFFFFF" />
      <circle cx="128.5" cy="67" r="2.7" fill="#FFFFFF" />
      <circle cx="92" cy="73" r="1.3" fill="#FFFFFF" />
      <circle cx="124" cy="73" r="1.3" fill="#FFFFFF" />
    </g>
  `;

  if (mood === "hungry") {
    eyes = `
      <ellipse cx="94" cy="70" rx="8" ry="8.5" fill="#FFFFFF" stroke="${ink}" stroke-width="2" />
      <ellipse cx="126" cy="70" rx="8" ry="8.5" fill="#FFFFFF" stroke="${ink}" stroke-width="2" />
      <circle cx="97.5" cy="72" r="4.2" fill="${ink}" />
      <circle cx="129.5" cy="72" r="4.2" fill="${ink}" />
      <circle cx="98.5" cy="70.5" r="1.4" fill="#FFFFFF" />
      <circle cx="130.5" cy="70.5" r="1.4" fill="#FFFFFF" />
      <path d="M 85 60 L 100 63" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />
      <path d="M 135 60 L 120 63" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />
    `;
  } else if (mood === "dirty") {
    eyes = `
      <path d="M 88 67 L 99 71 L 88 75" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 132 67 L 121 71 L 132 75" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    `;
  } else if (mood === "tired" || mood === "sleeping") {
    eyes = `
      <path d="M 86 71 Q 94 78 102 71" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round" />
      <path d="M 118 71 Q 126 78 134 71" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round" />
    `;
  } else if (mood === "bored") {
    eyes = `
      <circle cx="94" cy="72" r="5.5" fill="${ink}" />
      <circle cx="126" cy="72" r="5.5" fill="${ink}" />
      <line x1="85" y1="65" x2="102" y2="65" stroke="${ink}" stroke-width="3" stroke-linecap="round" />
      <line x1="118" y1="65" x2="135" y2="65" stroke="${ink}" stroke-width="3" stroke-linecap="round" />
      <ellipse cx="86" cy="81" rx="2.8" ry="4.8" fill="#46A0DC" />
    `;
  } else if (isSick) {
    eyes = `
      <path d="M 89 65 L 99 75 M 99 65 L 89 75" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" />
      <path d="M 121 65 L 131 75 M 131 65 L 121 75" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" />
    `;
  } else if (mood === "eating" || mood === "playing" || mood === "bathing") {
    eyes = `
      <path d="M 86 72 Q 94 63 102 72" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round" />
      <path d="M 118 72 Q 126 63 134 72" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round" />
    `;
  }

  let mouth = `<path d="M 101 86 Q 110 94 119 86" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round" />`;
  if (mood === "hungry") {
    mouth = `<path d="M 100 94 Q 110 86 120 94" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round" />`;
  } else if (mood === "tired") {
    mouth = `<ellipse cx="110" cy="91" rx="5.5" ry="6.5" fill="#E862A8" stroke="${ink}" stroke-width="2.6" />`;
  } else if (mood === "dirty" || mood === "tummyache") {
    mouth = `<path d="M 99 91 Q 104 86 110 91 Q 116 96 121 91" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" />`;
  } else if (mood === "bored" || mood === "sick") {
    mouth = `<path d="M 100 94 Q 110 85 120 94" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round" />`;
  } else if (mood === "sleeping") {
    mouth = `<circle cx="110" cy="90" r="3" fill="${ink}" />`;
  } else if (mood === "eating") {
    mouth = `<ellipse class="pet-mouth-chew" cx="110" cy="90" rx="7" ry="6" fill="#E862A8" stroke="${ink}" stroke-width="2.6" />`;
  } else if (mood === "happy" || mood === "playing") {
    mouth = `
      <path d="M 100 86 Q 110 99 120 86 Z" fill="#C8265A" stroke="${ink}" stroke-width="2.6" />
      <ellipse cx="110" cy="93" rx="4.5" ry="3.2" fill="#E862A8" />
    `;
  }

  let bodyExtras = "";
  let headExtras = "";
  if (mood === "dirty") {
    bodyExtras += `
      <circle cx="95" cy="142" r="6.5" fill="#9474C0" />
      <circle cx="127" cy="153" r="5.5" fill="#9474C0" />
    `;
    headExtras += `
      <ellipse cx="112" cy="44" rx="7.5" ry="4" fill="#9474C0" />
      <path d="M 74 34 Q 68 25 74 17" stroke="#9474C0" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <path d="M 146 34 Q 152 25 146 17" stroke="#9474C0" stroke-width="2.2" fill="none" stroke-linecap="round" />
    `;
  }
  if (mood === "hungry") {
    // Paw/wing holding belly + rumble lines + small stomach cue (100% opaque)
    bodyExtras += `
      <ellipse cx="109" cy="151" rx="11" ry="8" fill="${pet.accentColor}" stroke="${ink}" stroke-width="2.6" />
      <path d="M 65 148 Q 59 140 65 132" stroke="#E65C32" stroke-width="3" fill="none" stroke-linecap="round" />
      <path d="M 155 148 Q 161 140 155 132" stroke="#E65C32" stroke-width="3" fill="none" stroke-linecap="round" />
      <circle cx="164" cy="120" r="10" fill="#FFFDF7" stroke="#E65C32" stroke-width="2.2" />
      <path d="M 160 117 Q 164 113 168 117 Q 170 123 164 125 Q 158 123 160 117 Z" fill="#F0AA52" stroke="${ink}" stroke-width="1.6" />
    `;
  }
  if (isSick) {
    headExtras += `
      <rect x="96" y="42" width="28" height="9" rx="4" fill="#FFFFFF" stroke="#C8265A" stroke-width="2" />
      <line x1="107" y1="46.5" x2="113" y2="46.5" stroke="#C8265A" stroke-width="2.2" />
      <line x1="110" y1="43.5" x2="110" y2="49.5" stroke="#C8265A" stroke-width="2.2" />
    `;
  }
  if (mood === "bathing") {
    headExtras += `
      <circle cx="92" cy="36" r="8" fill="#FFFFFF" stroke="#46A0DC" stroke-width="2.2" />
      <circle cx="109" cy="31" r="10" fill="#FFFFFF" stroke="#46A0DC" stroke-width="2.2" />
      <circle cx="126" cy="36" r="7.5" fill="#FFFFFF" stroke="#46A0DC" stroke-width="2.2" />
    `;
  }

  if (petKey === "cat") {
    const baseFur = isSick ? "#B4B0DC" : pet.furColor;
    const hiFur = isSick ? "#FFFDF7" : pet.highlightColor;
    const stripe = isSick ? "#9474C0" : pet.shadeColor;
    return `
      <svg viewBox="0 0 220 220" aria-label="${pet.name}">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${hiFur}" />
            <stop offset="100%" stop-color="${baseFur}" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="197" rx="54" ry="11" fill="rgba(70, 26, 126, 0.14)" />
        <g class="pet-body-group">
          <path class="pet-tail" d="M 140 156 Q 180 143 173 102 Q 170 90 158 95" stroke="${baseFur}" stroke-width="14" fill="none" stroke-linecap="round" />
          <path class="pet-tail" d="M 164 134 L 173 130 M 169 116 L 177 115" stroke="${stripe}" stroke-width="4" stroke-linecap="round" />
          <rect class="pet-leg-bl" x="76" y="156" width="17" height="34" rx="8.5" fill="${baseFur}" stroke="${ink}" stroke-width="3.2" />
          <rect class="pet-leg-br" x="127" y="156" width="17" height="34" rx="8.5" fill="${baseFur}" stroke="${ink}" stroke-width="3.2" />
          <ellipse cx="110" cy="144" rx="39" ry="35" fill="url(#${gradId})" stroke="${ink}" stroke-width="3.6" />
          <ellipse cx="110" cy="149" rx="22" ry="24" fill="${pet.accentColor}" />
          <path d="M 75 136 Q 82 132 88 136 M 132 136 Q 138 132 145 136" stroke="${stripe}" stroke-width="3" fill="none" stroke-linecap="round" />
          <g class="pet-leg-fl">
            <rect x="86" y="159" width="17" height="35" rx="8.5" fill="${pet.accentColor}" stroke="${ink}" stroke-width="3.2" />
            <ellipse cx="94.5" cy="187" rx="4.2" ry="3" fill="${pet.padColor}" />
            <line x1="90" y1="194" x2="90" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
            <line x1="99" y1="194" x2="99" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
          </g>
          <g class="pet-leg-fr">
            <rect x="117" y="159" width="17" height="35" rx="8.5" fill="${pet.accentColor}" stroke="${ink}" stroke-width="3.2" />
            <ellipse cx="125.5" cy="187" rx="4.2" ry="3" fill="${pet.padColor}" />
            <line x1="121" y1="194" x2="121" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
            <line x1="130" y1="194" x2="130" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
          </g>
          ${bodyExtras}
          <rect x="85" y="109" width="50" height="9" rx="4.5" fill="#E862A8" stroke="${ink}" stroke-width="2.5" />
          <circle cx="110" cy="121" r="5.5" fill="#F0C440" stroke="${ink}" stroke-width="2" />
          <g class="pet-head">
            <polygon class="pet-ear-left" points="67,54 77,18 100,44" fill="${baseFur}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
            <polygon class="pet-ear-right" points="153,54 143,18 120,44" fill="${baseFur}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
            <polygon points="75,49 81,29 93,43" fill="${pet.cheekColor}" />
            <polygon points="145,49 139,29 127,43" fill="${pet.cheekColor}" />
            <circle cx="110" cy="75" r="41" fill="url(#${gradId})" stroke="${ink}" stroke-width="3.6" />
            <ellipse cx="100" cy="48" rx="16" ry="5" fill="#F0AA52" />
            <ellipse cx="110" cy="86" rx="23" ry="16" fill="${pet.accentColor}" />
            <path d="M 110 36 L 110 47 M 101 38 L 103 48 M 119 38 L 117 48" stroke="${stripe}" stroke-width="3.2" stroke-linecap="round" />
            <circle cx="82" cy="81" r="6" fill="${pet.cheekColor}" />
            <circle cx="138" cy="81" r="6" fill="${pet.cheekColor}" />
            <line x1="56" y1="76" x2="77" y2="80" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" />
            <line x1="56" y1="86" x2="77" y2="85" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" />
            <line x1="164" y1="76" x2="143" y2="80" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" />
            <line x1="164" y1="86" x2="143" y2="85" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" />
            ${eyes}
            <polygon points="105.5,79.5 114.5,79.5 110,85" fill="#E862A8" />
            ${mouth}
            ${headExtras}
          </g>
        </g>
      </svg>
    `;
  }

  if (petKey === "dog") {
    const baseFur = isSick ? "#B4B0DC" : pet.furColor;
    const shadeFur = isSick ? "#9474C0" : pet.shadeColor;
    const earCol = isSick ? "#9474C0" : pet.earColor;
    return `
      <svg viewBox="0 0 220 220" aria-label="${pet.name}">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${baseFur}" />
            <stop offset="100%" stop-color="${shadeFur}" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="197" rx="56" ry="11" fill="rgba(70, 26, 126, 0.14)" />
        <g class="pet-body-group">
          <path class="pet-tail" d="M 142 152 Q 180 134 173 102" stroke="${earCol}" stroke-width="13" fill="none" stroke-linecap="round" />
          <rect class="pet-leg-bl" x="74" y="156" width="18" height="34" rx="9" fill="${shadeFur}" stroke="${ink}" stroke-width="3.2" />
          <rect class="pet-leg-br" x="128" y="156" width="18" height="34" rx="9" fill="${shadeFur}" stroke="${ink}" stroke-width="3.2" />
          <ellipse cx="110" cy="144" rx="40" ry="35" fill="url(#${gradId})" stroke="${ink}" stroke-width="3.6" />
          <ellipse cx="110" cy="148" rx="23" ry="23" fill="${pet.accentColor}" />
          <g class="pet-leg-fl">
            <rect x="85" y="159" width="17" height="35" rx="8.5" fill="${pet.accentColor}" stroke="${ink}" stroke-width="3.2" />
            <ellipse cx="93.5" cy="187" rx="4.3" ry="3" fill="${pet.padColor}" />
            <line x1="89" y1="194" x2="89" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
            <line x1="98" y1="194" x2="98" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
          </g>
          <g class="pet-leg-fr">
            <rect x="118" y="159" width="17" height="35" rx="8.5" fill="${pet.accentColor}" stroke="${ink}" stroke-width="3.2" />
            <ellipse cx="126.5" cy="187" rx="4.3" ry="3" fill="${pet.padColor}" />
            <line x1="122" y1="194" x2="122" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
            <line x1="131" y1="194" x2="131" y2="196" stroke="${ink}" stroke-width="2" stroke-linecap="round" />
          </g>
          ${bodyExtras}
          <rect x="82" y="109" width="56" height="10" rx="5" fill="#46A0DC" stroke="${ink}" stroke-width="2.6" />
          <circle cx="110" cy="122" r="6" fill="#F0C440" stroke="${ink}" stroke-width="2" />
          <g class="pet-head">
            <ellipse class="pet-ear-left" cx="68" cy="76" rx="15" ry="28" transform="rotate(14 68 76)" fill="${earCol}" stroke="${ink}" stroke-width="3.5" />
            <ellipse class="pet-ear-right" cx="152" cy="76" rx="15" ry="28" transform="rotate(-14 152 76)" fill="${earCol}" stroke="${ink}" stroke-width="3.5" />
            <circle cx="110" cy="74" r="41" fill="url(#${gradId})" stroke="${ink}" stroke-width="3.6" />
            <ellipse cx="98" cy="48" rx="15" ry="5" fill="#F2CC44" />
            <ellipse cx="110" cy="86" rx="24" ry="18" fill="${pet.accentColor}" />
            <circle cx="81" cy="80" r="6" fill="${pet.cheekColor}" />
            <circle cx="139" cy="80" r="6" fill="${pet.cheekColor}" />
            ${eyes}
            <ellipse cx="110" cy="78.5" rx="8" ry="5.8" fill="${ink}" />
            <ellipse cx="108" cy="77" rx="2.3" ry="1.1" fill="#FFFFFF" />
            ${mouth}
            ${headExtras}
          </g>
        </g>
      </svg>
    `;
  }

  const bodyGreen = isSick ? "#88A878" : pet.furColor;
  const shadeGreen = isSick ? "#9474C0" : pet.shadeColor;
  return `
    <svg viewBox="0 0 220 220" aria-label="${pet.name}">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${bodyGreen}" />
          <stop offset="100%" stop-color="${shadeGreen}" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="197" rx="48" ry="10" fill="rgba(70, 26, 126, 0.14)" />
      <g class="pet-body-group">
        <polygon class="pet-tail" points="94,160 126,160 110,198" fill="#46A0DC" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <polygon class="pet-tail" points="101,162 119,162 110,191" fill="#E862A8" />
        <g class="pet-leg-bl">
          <line x1="94" y1="168" x2="94" y2="188" stroke="#EEA03A" stroke-width="5.5" stroke-linecap="round" />
          <line x1="91" y1="175" x2="97" y2="175" stroke="#E65C32" stroke-width="1.6" />
          <line x1="91" y1="181" x2="97" y2="181" stroke="#E65C32" stroke-width="1.6" />
          <path d="M 85 188 L 94 188 L 101 192" stroke="#EEA03A" stroke-width="4" fill="none" stroke-linecap="round" />
        </g>
        <g class="pet-leg-br">
          <line x1="126" y1="168" x2="126" y2="188" stroke="#EEA03A" stroke-width="5.5" stroke-linecap="round" />
          <line x1="123" y1="175" x2="129" y2="175" stroke="#E65C32" stroke-width="1.6" />
          <line x1="123" y1="181" x2="129" y2="181" stroke="#E65C32" stroke-width="1.6" />
          <path d="M 119 192 L 126 188 L 135 188" stroke="#EEA03A" stroke-width="4" fill="none" stroke-linecap="round" />
        </g>
        <g class="pet-wing-left">
          <ellipse cx="66" cy="134" rx="16" ry="31" transform="rotate(18 66 134)" fill="${pet.wingColor}" stroke="${ink}" stroke-width="3.4" />
          <ellipse cx="68" cy="126" rx="9" ry="18" transform="rotate(18 68 126)" fill="${pet.pinkAccent}" />
        </g>
        <g class="pet-wing-right">
          <ellipse cx="154" cy="134" rx="16" ry="31" transform="rotate(-18 154 134)" fill="${pet.wingColor}" stroke="${ink}" stroke-width="3.4" />
          <ellipse cx="152" cy="126" rx="9" ry="18" transform="rotate(-18 152 126)" fill="${pet.pinkAccent}" />
        </g>
        <ellipse cx="110" cy="136" rx="36" ry="38" fill="url(#${gradId})" stroke="${ink}" stroke-width="3.6" />
        <ellipse cx="110" cy="142" rx="22" ry="26" fill="${pet.accentColor}" />
        <path d="M 98 134 Q 110 140 122 134 M 96 148 Q 110 154 124 148" stroke="#F0AA52" stroke-width="2" fill="none" stroke-linecap="round" />
        ${bodyExtras}
        <g class="pet-head">
          <ellipse cx="101" cy="28" rx="7" ry="15" transform="rotate(-18 101 28)" fill="#E862A8" stroke="${ink}" stroke-width="3" />
          <ellipse cx="116" cy="24" rx="7" ry="17" transform="rotate(10 116 24)" fill="#F2CC44" stroke="${ink}" stroke-width="3" />
          <circle cx="110" cy="74" r="38" fill="url(#${gradId})" stroke="${ink}" stroke-width="3.6" />
          <ellipse cx="110" cy="86" rx="22" ry="15" fill="${pet.accentColor}" />
          <circle cx="84" cy="78" r="6" fill="${pet.cheekColor}" />
          <circle cx="136" cy="78" r="6" fill="${pet.cheekColor}" />
          ${eyes}
          <path d="M 101 80 Q 110 71 119 80 Q 115 95 110 96 Q 105 95 101 80 Z" fill="#EEA03A" stroke="${ink}" stroke-width="2.6" />
          <path d="M 105 81 Q 110 77 115 81" stroke="#F2CC44" stroke-width="2" fill="none" stroke-linecap="round" />
          ${mood === "eating" ? `<ellipse class="pet-mouth-chew" cx="110" cy="92" rx="5" ry="4" fill="#E862A8" stroke="${ink}" stroke-width="2" />` : ""}
          ${mood === "bored" || isSick ? `<path d="M 103 99 Q 110 95 117 99" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round" />` : ""}
          ${headExtras}
        </g>
      </g>
    </svg>
  `;
}

function renderSelectionPreviews() {
  document.getElementById("preview-cat").innerHTML = getPetSVG("cat", "happy");
  document.getElementById("preview-dog").innerHTML = getPetSVG("dog", "happy");
  document.getElementById("preview-parrot").innerHTML = getPetSVG("parrot", "happy");
  document.querySelectorAll(".pet-card-art").forEach((el) => {
    el.classList.add("pet-display", "mood-normal");
  });
}

// Side-Scrolling Pet Carousel Logic
const PET_ORDER = ["cat", "dog", "parrot"];

function updateCarousel(index, animate = true) {
  const clamped = Math.max(0, Math.min(petCards.length - 1, index));
  gameState.carouselIndex = clamped;

  const viewportWidth = carouselViewport.clientWidth || 640;
  const targetCard = petCards[clamped];
  const cardWidth = targetCard ? targetCard.offsetWidth || 320 : 320;
  const cardLeft = targetCard ? targetCard.offsetLeft : clamped * (cardWidth + 18);
  const offset = Math.round(viewportWidth / 2 - cardWidth / 2 - cardLeft);

  carouselTrack.style.transition = animate ? "" : "none";
  carouselTrack.style.transform = `translateX(${offset}px)`;

  petCards.forEach((card, i) => {
    card.classList.toggle("is-centered", i === clamped);
  });
  carouselDots.forEach((dot, i) => {
    dot.classList.toggle("active", i === clamped);
  });
}

function selectPet(petKey) {
  gameState.selectedPet = petKey;
  const pet = PETS[petKey];
  const idx = PET_ORDER.indexOf(petKey);
  if (idx !== -1) {
    updateCarousel(idx);
  }

  petCards.forEach((card) => {
    const isChosen = card.dataset.pet === petKey;
    card.classList.toggle("selected", isChosen);
  });

  selectPetButtons.forEach((btn) => {
    const key = btn.dataset.selectPet;
    btn.textContent = key === petKey ? "Selected ✓" : `Select ${PETS[key].shortName}`;
  });

  selectedPetSummary.textContent = `Ready to care for ${pet.name}!`;
  startBox.classList.remove("hidden");
  playSound("select");
}

function selectDifficulty(difficulty) {
  gameState.difficulty = difficulty;
  diffButtons.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.difficulty === difficulty);
  });
  playSound("tap");
}

// Carousel Drag / Swipe (mouse + touch)
function initCarouselInteractions() {
  let startX = 0;
  let dragDelta = 0;
  let isDragging = false;
  let baseTranslate = 0;

  carouselViewport.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) {
      return;
    }
    isDragging = true;
    startX = event.clientX;
    dragDelta = 0;
    const match = carouselTrack.style.transform.match(/translateX\((-?\d+(?:\.\d+)?)px\)/);
    baseTranslate = match ? Number(match[1]) : 0;
    carouselTrack.style.transition = "none";
    if (carouselViewport.setPointerCapture) {
      carouselViewport.setPointerCapture(event.pointerId);
    }
  });

  carouselViewport.addEventListener("pointermove", (event) => {
    if (!isDragging) {
      return;
    }
    dragDelta = event.clientX - startX;
    carouselTrack.style.transform = `translateX(${baseTranslate + dragDelta}px)`;
  });

  function finishSwipe(event) {
    if (!isDragging) {
      return;
    }
    isDragging = false;
    if (carouselViewport.hasPointerCapture && carouselViewport.hasPointerCapture(event.pointerId)) {
      carouselViewport.releasePointerCapture(event.pointerId);
    }

    if (dragDelta < -45 && gameState.carouselIndex < petCards.length - 1) {
      updateCarousel(gameState.carouselIndex + 1, true);
      playSound("tap");
    } else if (dragDelta > 45 && gameState.carouselIndex > 0) {
      updateCarousel(gameState.carouselIndex - 1, true);
      playSound("tap");
    } else {
      updateCarousel(gameState.carouselIndex, true);
    }
  }

  carouselViewport.addEventListener("pointerup", finishSwipe);
  carouselViewport.addEventListener("pointercancel", finishSwipe);

  carouselPrevBtn.addEventListener("click", () => {
    updateCarousel(gameState.carouselIndex - 1, true);
    playSound("tap");
  });

  carouselNextBtn.addEventListener("click", () => {
    updateCarousel(gameState.carouselIndex + 1, true);
    playSound("tap");
  });

  carouselDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      updateCarousel(Number(dot.dataset.dot), true);
      playSound("tap");
    });
  });

  petCards.forEach((card, idx) => {
    card.addEventListener("click", (event) => {
      if (Math.abs(dragDelta) > 10) {
        return;
      }
      if (event.target.closest("[data-select-pet]") || idx === gameState.carouselIndex) {
        selectPet(card.dataset.pet);
      } else {
        updateCarousel(idx, true);
        playSound("tap");
      }
    });
  });

  diffButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectDifficulty(btn.dataset.difficulty));
  });
}

// Custom Web Audio API Sound Engine (no external files, safe fallback)

// Lazy AudioContext: created only inside a user gesture; always resumed before use.
// Returns a Promise that resolves to the AudioContext, or null if unavailable.
function getAudioContext() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return Promise.resolve(null);
    }
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      masterGainNode = audioCtx.createGain();
      masterGainNode.gain.setValueAtTime(0.16, audioCtx.currentTime);
      masterGainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      return audioCtx.resume().then(() => audioCtx).catch((err) => {
        console.warn("AudioContext resume failed:", err);
        return null;
      });
    }
    return Promise.resolve(audioCtx);
  } catch (err) {
    console.warn("AudioContext creation failed:", err);
    return Promise.resolve(null);
  }
}

// Synchronous helper used by short effect sounds (fire-and-forget is fine here
// because these are always called from a click/keydown handler that has already
// unlocked the context via getAudioContext()).
function ensureAudioContext() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      masterGainNode = audioCtx.createGain();
      masterGainNode.gain.setValueAtTime(0.16, audioCtx.currentTime);
      masterGainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch((err) => console.warn("AudioContext resume:", err));
    }
    return audioCtx;
  } catch (err) {
    return null;
  }
}

// One-shot unlock on the very first pointer/key interaction anywhere on the page.
// { once: true } removes the listener after the first call.
function unlockAudioContext() {
  getAudioContext().catch(() => {});
}
document.addEventListener("pointerdown", unlockAudioContext, { once: true });
document.addEventListener("touchstart", unlockAudioContext, { once: true, passive: true });
document.addEventListener("keydown", unlockAudioContext, { once: true });

function playTone(freqStart, durationSec, type = "sine", delaySec = 0, gainPeak = 0.5, freqEnd = null) {
  if (!gameState.soundEnabled) {
    return;
  }
  try {
    const ctx = ensureAudioContext();
    if (!ctx || !masterGainNode) {
      return;
    }

    const startTime = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + durationSec);
    }

    env.gain.setValueAtTime(0.001, startTime);
    env.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

    osc.connect(env);
    env.connect(masterGainNode);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  } catch (error) {
    // Allow silent gameplay if browser blocks audio
  }
}

// ── Lullaby ────────────────────────────────────────────────────────────────
// C major pentatonic (C4 D4 E4 G4 A4) repeated as a gentle 8-note phrase.
const LULLABY_NOTES = [261, 294, 329, 392, 440, 392, 329, 294];
const LULLABY_NOTE_DUR = 0.55;   // seconds per note (0.4–0.8 s range)
const LULLABY_GAIN_PEAK = 0.13;  // 0.08–0.18 range; audible but soft
const LULLABY_SCHEDULE_AHEAD = 0.18; // look-ahead window in seconds
const LULLABY_TICK_MS = 100;         // scheduler fires every 100 ms

let lullabyGainNode = null;      // dedicated gain for the lullaby
let lullabyNextTime = 0;         // next note start on the audio clock
let lullabyActiveOscs = [];      // all oscillators currently scheduled

function startLullaby() {
  stopLullaby();
  if (!gameState.soundEnabled || !gameState.isActive || gameState.isPaused) {
    return;
  }

  // Unlock + resume the AudioContext first, then begin scheduling.
  getAudioContext().then((ctx) => {
    if (!ctx || !masterGainNode) return;
    if (!gameState.lullabyOn || !gameState.isActive || !gameState.soundEnabled) return;

    // Dedicated gain node so we can ramp to 0 quickly on stop.
    lullabyGainNode = ctx.createGain();
    lullabyGainNode.gain.setValueAtTime(LULLABY_GAIN_PEAK, ctx.currentTime);
    lullabyGainNode.connect(masterGainNode);

    lullabyStep = 0;
    lullabyNextTime = ctx.currentTime;  // start immediately

    // Look-ahead scheduler: runs every LULLABY_TICK_MS and queues notes
    // slightly ahead of playback so the main thread's jitter does not cause
    // gaps.  This is the standard Web Audio scheduling pattern.
    lullabyLoopId = setInterval(() => {
      if (!gameState.lullabyOn || !gameState.isActive || gameState.isPaused || !gameState.soundEnabled) {
        stopLullaby();
        return;
      }
      if (!audioCtx || audioCtx.state !== "running") return;

      const scheduleUntil = audioCtx.currentTime + LULLABY_SCHEDULE_AHEAD;
      while (lullabyNextTime < scheduleUntil) {
        try {
          const freq = LULLABY_NOTES[lullabyStep % LULLABY_NOTES.length];
          const osc = audioCtx.createOscillator();
          const env = audioCtx.createGain();

          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, lullabyNextTime);

          // Soft attack + release envelope
          env.gain.setValueAtTime(0.001, lullabyNextTime);
          env.gain.linearRampToValueAtTime(LULLABY_GAIN_PEAK, lullabyNextTime + 0.06);
          env.gain.exponentialRampToValueAtTime(0.001, lullabyNextTime + LULLABY_NOTE_DUR - 0.04);

          osc.connect(env);
          env.connect(lullabyGainNode);

          osc.start(lullabyNextTime);
          osc.stop(lullabyNextTime + LULLABY_NOTE_DUR);

          lullabyActiveOscs.push(osc);

          // Clean up finished oscillators to avoid memory growth
          osc.onended = () => {
            const idx = lullabyActiveOscs.indexOf(osc);
            if (idx !== -1) lullabyActiveOscs.splice(idx, 1);
            try { osc.disconnect(); } catch (_) {}
            try { env.disconnect(); } catch (_) {}
          };

          lullabyStep = (lullabyStep + 1) % LULLABY_NOTES.length;
          lullabyNextTime += LULLABY_NOTE_DUR;
        } catch (err) {
          console.warn("Lullaby scheduler error:", err);
          stopLullaby();
          return;
        }
      }
    }, LULLABY_TICK_MS);

  }).catch((err) => {
    console.warn("Lullaby AudioContext error:", err);
  });
}

function stopLullaby() {
  clearInterval(lullabyLoopId);
  lullabyLoopId = null;

  // Ramp gain to 0 quickly (10 ms) then disconnect, so there is no click artefact.
  if (lullabyGainNode && audioCtx) {
    try {
      const now = audioCtx.currentTime;
      lullabyGainNode.gain.cancelScheduledValues(now);
      lullabyGainNode.gain.setValueAtTime(lullabyGainNode.gain.value, now);
      lullabyGainNode.gain.linearRampToValueAtTime(0, now + 0.01);
      setTimeout(() => {
        try { lullabyGainNode.disconnect(); } catch (_) {}
        lullabyGainNode = null;
      }, 20);
    } catch (_) {
      lullabyGainNode = null;
    }
  }

  // Stop and disconnect every pending oscillator.
  lullabyActiveOscs.forEach((osc) => {
    try { osc.stop(); } catch (_) {}
    try { osc.disconnect(); } catch (_) {}
  });
  lullabyActiveOscs = [];
}

// Keep old names as thin wrappers so all existing call-sites keep working.
function startLullabyLoop() { startLullaby(); }
function stopLullabyLoop() { stopLullaby(); }

function stopAllLoopingSounds() {
  stopLullaby();
  gameState.lullabyOn = false;
}

// ── Music-note visual cue ──────────────────────────────────────────────────
function showLullabyCue() {
  removeLullabyCue();
  const cue = document.createElement("div");
  cue.id = "lullabyCue";
  cue.setAttribute("aria-hidden", "true");
  cue.innerHTML = "<span>♪</span><span>♫</span><span>♩</span>";
  petStage.appendChild(cue);
}

function removeLullabyCue() {
  const existing = document.getElementById("lullabyCue");
  if (existing) existing.remove();
}

function playSound(type) {
  if (!gameState.soundEnabled) {
    return;
  }
  const now = Date.now();
  const minGap = type === "step" ? 1200 : 75;
  if (soundCooldowns[type] && now - soundCooldowns[type] < minGap) {
    return;
  }
  soundCooldowns[type] = now;

  if (type === "tap") {
    playTone(580, 0.055, "sine", 0, 0.35, 420);
  } else if (type === "select") {
    playTone(523, 0.09, "sine", 0, 0.45);
    playTone(659, 0.12, "sine", 0.08, 0.45);
  } else if (type === "start") {
    playTone(440, 0.09, "triangle", 0, 0.42);
    playTone(554, 0.09, "triangle", 0.08, 0.42);
    playTone(659, 0.09, "triangle", 0.16, 0.45);
    playTone(880, 0.18, "triangle", 0.24, 0.5);
  } else if (type === "tick") {
    playTone(900, 0.04, "sine", 0, 0.22);
  } else if (type === "win") {
    playTone(523, 0.11, "triangle", 0, 0.45);
    playTone(659, 0.11, "triangle", 0.1, 0.45);
    playTone(784, 0.11, "triangle", 0.2, 0.48);
    playTone(1046, 0.26, "triangle", 0.31, 0.55);
  } else if (type === "highscore") {
    playTone(659, 0.09, "sine", 0, 0.45);
    playTone(784, 0.09, "sine", 0.09, 0.45);
    playTone(988, 0.09, "sine", 0.18, 0.48);
    playTone(1318, 0.25, "sine", 0.27, 0.55);
  } else if (type === "gameover") {
    playTone(370, 0.16, "sine", 0, 0.36);
    playTone(330, 0.16, "sine", 0.16, 0.34);
    playTone(294, 0.28, "sine", 0.32, 0.32);
  } else if (type === "feed_crunch" || type === "feed") {
    playTone(350, 0.055, "triangle", 0, 0.42, 240);
    playTone(390, 0.055, "triangle", 0.07, 0.42, 260);
    playTone(340, 0.055, "triangle", 0.14, 0.42, 220);
  } else if (type === "feed_water") {
    playTone(460, 0.08, "sine", 0, 0.36, 620);
    playTone(580, 0.1, "sine", 0.09, 0.36, 740);
  } else if (type === "bath_tap") {
    playTone(420, 0.16, "sine", 0, 0.3, 520);
    playTone(480, 0.16, "sine", 0.12, 0.28, 420);
  } else if (type === "bath_soap") {
    playTone(520, 0.07, "sine", 0, 0.38, 720);
    playTone(680, 0.08, "sine", 0.08, 0.38, 920);
  } else if (type === "bath_sponge") {
    playTone(300, 0.08, "triangle", 0, 0.32, 420);
    playTone(420, 0.08, "triangle", 0.09, 0.32, 300);
  } else if (type === "bath_towel") {
    playTone(360, 0.12, "sine", 0, 0.26, 280);
  } else if (type === "bath_dryer") {
    playTone(220, 0.26, "sawtooth", 0, 0.14, 240);
  } else if (type === "play_ball") {
    playTone(320, 0.11, "sine", 0, 0.44, 680);
  } else if (type === "play_feather") {
    playTone(740, 0.14, "sine", 0, 0.32, 420);
  } else if (type === "play_squeak") {
    playTone(920, 0.07, "triangle", 0, 0.36, 1180);
    playTone(980, 0.07, "triangle", 0.08, 0.34, 1240);
  } else if (type === "wakeup") {
    playTone(523, 0.1, "sine", 0, 0.38);
    playTone(659, 0.12, "sine", 0.1, 0.42);
    playTone(784, 0.16, "sine", 0.2, 0.44);
  } else if (type === "checkup_heartbeat") {
    playTone(130, 0.09, "sine", 0, 0.5, 95);
    playTone(150, 0.11, "sine", 0.14, 0.45, 105);
  } else if (type === "medicine_sparkle") {
    playTone(660, 0.09, "sine", 0, 0.38);
    playTone(880, 0.1, "sine", 0.09, 0.4);
    playTone(1174, 0.16, "sine", 0.18, 0.42);
  } else if (type === "refusal") {
    playTone(330, 0.08, "triangle", 0, 0.34);
    playTone(250, 0.12, "triangle", 0.08, 0.32);
  } else if (type === "warning") {
    playTone(440, 0.09, "triangle", 0, 0.34);
    playTone(392, 0.13, "triangle", 0.1, 0.32);
  } else if (type === "pet_happy" || type === "pet_touch") {
    const pet = gameState.selectedPet;
    if (pet === "cat") {
      playTone(390, 0.12, "sine", 0, 0.36, 540);
      playTone(520, 0.12, "sine", 0.11, 0.34, 620);
    } else if (pet === "dog") {
      playTone(280, 0.08, "triangle", 0, 0.42, 370);
      playTone(310, 0.09, "triangle", 0.1, 0.42, 410);
    } else {
      playTone(720, 0.08, "sine", 0, 0.36, 960);
      playTone(860, 0.11, "sine", 0.09, 0.36, 760);
    }
  } else if (type === "sad") {
    playTone(310, 0.18, "sine", 0, 0.28, 210);
  } else if (type === "step") {
    playTone(190, 0.035, "sine", 0, 0.14, 150);
  }
}

function toggleSound() {
  getAudioContext().then(() => {
    gameState.soundEnabled = !gameState.soundEnabled;
    soundToggleBtn.textContent = gameState.soundEnabled ? "🔊" : "🔇";
    soundToggleBtn.title = gameState.soundEnabled ? "Sound On" : "Sound Off";
    if (!gameState.soundEnabled) {
      stopLullaby();
      removeLullabyCue();
    } else if (gameState.lullabyOn && gameState.isActive && !gameState.isPaused) {
      startLullaby();
    }
    try {
      localStorage.setItem(SOUND_PREF_STORAGE_KEY, String(gameState.soundEnabled));
    } catch (e) {
      // Ignore storage errors
    }
    if (gameState.soundEnabled) {
      playSound("select");
    }
  }).catch(() => {});
}

function loadPreferencesAndScores() {
  try {
    const savedScore = localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    gameState.bestScore = savedScore ? Number(savedScore) || 0 : 0;
    const savedSound = localStorage.getItem(SOUND_PREF_STORAGE_KEY);
    if (savedSound !== null) {
      gameState.soundEnabled = savedSound === "true";
    }
  } catch (e) {
    gameState.bestScore = 0;
  }
  bestScoreDisplay.textContent = gameState.bestScore;
  soundToggleBtn.textContent = gameState.soundEnabled ? "🔊" : "🔇";
  soundToggleBtn.title = gameState.soundEnabled ? "Sound On" : "Sound Off";
}

function saveHighScore(newScore) {
  if (newScore <= gameState.bestScore) {
    return false;
  }
  gameState.bestScore = newScore;
  bestScoreDisplay.textContent = gameState.bestScore;
  try {
    localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(gameState.bestScore));
  } catch (error) {
    // Ignore storage errors if blocked
  }
  return true;
}

function showScreen(screenToShow) {
  selectionScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  screenToShow.classList.remove("hidden");
  gameHud.classList.toggle("hidden", screenToShow !== gameScreen);
  if (screenToShow === selectionScreen) {
    requestAnimationFrame(() => updateCarousel(gameState.carouselIndex, false));
  }
}

function setActionButtonsEnabled(enabled) {
  actionButtons.forEach((btn) => {
    btn.disabled = !enabled;
  });
}

function clearAllTimers() {
  clearInterval(roundTimerId);
  clearInterval(behaviorIntervalId);
  clearInterval(blinkIntervalId);
  clearInterval(countUpTimerId);
  stopLullabyLoop();
  roundTimerId = null;
  behaviorIntervalId = null;
  blinkIntervalId = null;
  countUpTimerId = null;
  clearTimeout(popupTimeoutId);
  clearTimeout(speechTimeoutId);
  clearTimeout(tempMoodTimeoutId);
  Object.values(cooldownTimers).forEach((id) => clearTimeout(id));
  cooldownTimers = {};
}

function clampStats() {
  Object.keys(gameState.stats).forEach((key) => {
    gameState.stats[key] = Math.max(0, Math.min(100, Math.round(gameState.stats[key])));
  });
}

function updateHud(animateScore = false) {
  const prevScore = Number(scoreDisplay.textContent) || 0;
  scoreDisplay.textContent = gameState.score;
  if (animateScore && gameState.score > prevScore) {
    scorePill.classList.remove("score-pop");
    void scorePill.offsetWidth;
    scorePill.classList.add("score-pop");
  }
  timerDisplay.textContent = `${gameState.timeLeft}s`;
  timerPill.classList.toggle("urgent", gameState.timeLeft <= 10);

  // Always keep Vet Care buttons synced with health even during temporary mood animations
  const showVetControls = gameState.isActive && gameState.stats.health < 55;
  checkupBtn.classList.toggle("hidden", !showVetControls);
  medicineBtn.classList.toggle("hidden", !showVetControls);
}

function showPopup(text, isWarning = false) {
  clearTimeout(popupTimeoutId);
  popupAlert.textContent = text;
  popupAlert.classList.toggle("alert-warning", isWarning);
  popupAlert.classList.remove("hidden");

  popupTimeoutId = setTimeout(() => {
    popupAlert.classList.add("hidden");
  }, 2400);
}

function spawnEffects(effectType, iconText, count = 4) {
  for (let i = 0; i < count; i += 1) {
    const item = document.createElement("span");
    item.className = `fx-item ${effectType}`;
    item.textContent = iconText;
    item.style.left = `${15 + Math.random() * 70}%`;
    item.style.animationDelay = `${i * 0.08}s`;
    effectsLayer.appendChild(item);

    setTimeout(() => {
      item.remove();
    }, 1450);
  }
}

const PET_STATE_CLASSES = [
  "mood-idle",
  "mood-normal",
  "mood-happy",
  "mood-hungry",
  "mood-dirty",
  "mood-tired",
  "mood-bored",
  "mood-sick",
  "mood-sleeping",
  "mood-eating",
  "mood-bathing",
  "mood-playing",
  "mood-tummyache",
  "pose-sitting",
  "pose-lying",
  "pose-stretching",
  "pose-sleeping",
  "is-walking",
  "facing-left",
  "is-shaking-dry"
];

// Clear all previous state classes before applying the new pet state
function setPetState(state, pose = gameState.currentPose, walking = false) {
  PET_STATE_CLASSES.forEach((cls) => petDisplay.classList.remove(cls));
  petDisplay.classList.add("pet", "pet-display", `mood-${state}`);
  if (pose && pose !== "idle" && pose !== "walking") {
    petDisplay.classList.add(`pose-${pose}`);
  }
  if (walking) {
    petDisplay.classList.add("is-walking");
  }
  if (gameState.facingLeft) {
    petDisplay.classList.add("facing-left");
  }
  petDisplay.style.opacity = "1";

  const isSlowState = state === "hungry" || state === "tired" || state === "sick";
  petMover.classList.toggle("walk-slow", isSlowState);
}

function setTemporaryMood(mood, bubbleText, durationMs = 1100) {
  if (!gameState.selectedPet) {
    return;
  }
  gameState.temporaryMood = mood;
  clearTimeout(tempMoodTimeoutId);
  petDisplay.innerHTML = getPetSVG(gameState.selectedPet, mood);
  setPetState(mood, "idle", false);
  if (bubbleText) {
    speechBubble.textContent = bubbleText;
  }

  tempMoodTimeoutId = setTimeout(() => {
    gameState.temporaryMood = null;
    if (gameState.isActive) {
      updatePetMood(false);
    }
  }, durationMs);
}

// Move pet smoothly to an X offset with walking leg animation & direction facing
function walkPetTo(targetX, poseAfter = "idle") {
  const activeMood = gameState.temporaryMood || gameState.lastMood;
  const diff = targetX - gameState.petPosX;
  if (Math.abs(diff) < 8) {
    gameState.currentPose = poseAfter;
    setPetState(activeMood, poseAfter, false);
    return;
  }

  gameState.facingLeft = diff < 0;
  gameState.petPosX = targetX;
  gameState.currentPose = "walking";
  setPetState(activeMood, "idle", true);
  petMover.style.transform = `translateX(${targetX}px)`;
  playSound("step");

  const walkDuration = activeMood === "hungry" || activeMood === "tired" || activeMood === "sick" ? 2000 : 1150;
  setTimeout(() => {
    if (!gameState.isActive || gameState.isPaused) {
      return;
    }
    gameState.currentPose = poseAfter;
    setPetState(gameState.temporaryMood || gameState.lastMood, poseAfter, false);
  }, walkDuration);
}

// Natural periodic blink
function triggerPetBlink() {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }
  petDisplay.classList.add("is-blinking");
  setTimeout(() => {
    petDisplay.classList.remove("is-blinking");
  }, 140);
}

// Autonomous pet behaviour loop driven by hidden needs & mood
function runPetBehaviorLoop() {
  if (!gameState.isActive || gameState.isPaused || gameState.activeZone || gameState.temporaryMood) {
    return;
  }

  const maxRange = Math.min(180, Math.max(28, Math.round(petStage.clientWidth * 0.24)));
  const mood = gameState.lastMood;
  const pet = PETS[gameState.selectedPet];

  if (mood === "hungry") {
    gameState.facingLeft = false;
    walkPetTo(Math.round(maxRange * 0.8), "sitting");
    speechBubble.textContent = "Feed me!";
  } else if (mood === "dirty") {
    walkPetTo(Math.round(-maxRange * 0.45), "idle");
    speechBubble.textContent = "I need a bath!";
  } else if (mood === "tired") {
    walkPetTo(Math.round(-maxRange * 0.82), "sleeping");
    speechBubble.textContent = "I need rest...";
  } else if (mood === "bored") {
    walkPetTo(Math.round(maxRange * 0.35), "sitting");
    speechBubble.textContent = "I want to play!";
  } else if (mood === "sick") {
    walkPetTo(0, "sitting");
    speechBubble.textContent = "I don't feel well...";
  } else {
    // Healthy & Happy: roam, sit, stretch, or look at player
    const roll = Math.random();
    if (roll < 0.48) {
      const randomX = Math.round((Math.random() * 2 - 1) * maxRange * 0.78);
      walkPetTo(randomX, "idle");
    } else if (roll < 0.7) {
      gameState.currentPose = "sitting";
      setPetState(mood, "sitting", false);
      speechBubble.textContent = `${pet.shortName} is sitting happily!`;
    } else if (roll < 0.86) {
      gameState.currentPose = "stretching";
      setPetState(mood, "stretching", false);
      speechBubble.textContent = "*Big cosy stretch!*";
    } else {
      gameState.facingLeft = false;
      gameState.currentPose = "idle";
      setPetState(mood, "idle", false);
      speechBubble.textContent = `Yay! ${pet.shortName} loves being here!`;
      playSound("pet_happy");
    }
  }
}

// Highlight room landmark matching current need and update SVG mood
function updatePetMood(allowPopup = true) {
  if (!gameState.selectedPet || gameState.temporaryMood) {
    return;
  }

  const s = gameState.stats;
  const pet = PETS[gameState.selectedPet];

  let mood = "normal";
  let badgeText = "Feeling Okay";
  let bubbleText = `${pet.shortName} is exploring!`;
  let popupText = "";
  let isUrgent = false;

  if (s.health < 40) {
    mood = "sick";
    badgeText = "Not Well!";
    bubbleText = "Ugh... I don't feel well!";
    popupText = `${pet.shortName} looks unwell! Give Rest or Food!`;
    isUrgent = true;
  } else if (s.hunger < 45) {
    mood = "hungry";
    badgeText = "Hungry!";
    bubbleText = "Feed me!";
    popupText = "I feel hungry!";
    isUrgent = s.hunger < 30;
  } else if (s.cleanliness < 45) {
    mood = "dirty";
    badgeText = "Messy!";
    bubbleText = "I need a bath!";
    popupText = "I need a bath!";
    isUrgent = s.cleanliness < 30;
  } else if (s.energy < 45) {
    mood = "tired";
    badgeText = "Sleepy...";
    bubbleText = "I am sleepy...";
    popupText = "I am sleepy...";
    isUrgent = s.energy < 30;
  } else if (s.happiness < 45) {
    mood = "bored";
    badgeText = "Sad / Bored";
    bubbleText = "I want to play!";
    popupText = "I want to play!";
    isUrgent = s.happiness < 30;
  } else if (s.happiness >= 72 && s.health >= 70 && s.energy >= 55) {
    mood = "happy";
    badgeText = "Super Happy!";
    bubbleText = "I feel great! Thank you!";
  }

  roomBowl.classList.toggle("prop-active", mood === "hungry");
  roomTub.classList.toggle("prop-active", mood === "dirty");
  roomBed.classList.toggle("prop-active", mood === "tired");
  roomToyCorner.classList.toggle("prop-active", mood === "bored");
  roomBowlFood.classList.toggle("hidden", s.hunger < 65);

  // Show Check-up & Medicine buttons only when pet seems unwell
  const showVetControls = gameState.isActive && s.health < 55;
  checkupBtn.classList.toggle("hidden", !showVetControls);
  medicineBtn.classList.toggle("hidden", !showVetControls);

  if (gameState.lastMood !== mood) {
    petDisplay.innerHTML = getPetSVG(gameState.selectedPet, mood);
    if (popupText) {
      playSound(mood === "bored" || mood === "sick" ? "sad" : "warning");
    }
  }
  gameState.lastMood = mood;

  setPetState(mood, gameState.currentPose, gameState.currentPose === "walking");
  moodBadge.textContent = badgeText;
  moodBadge.classList.toggle("urgent-mood", isUrgent || mood === "sick");
  if (!gameState.activeZone) {
    speechBubble.textContent = bubbleText;
  }

  const now = Date.now();
  if (allowPopup && popupText && now - gameState.lastPopupTime > 5500) {
    gameState.lastPopupTime = now;
    showPopup(popupText, isUrgent);
  }
}

function petTouchInteraction() {
  if (!gameState.isActive || gameState.isPaused || gameState.activeZone) {
    return;
  }
  const lines = {
    cat: "Purr! I love chin scratches!",
    dog: "Woof! Happy tail wags!",
    parrot: "Chirp! What a sweet song!"
  };

  const now = Date.now();
  if (now - gameState.lastPetTouchTime > 2500) {
    gameState.lastPetTouchTime = now;
    gameState.stats.happiness += 3;
    gameState.score += 2;
    clampStats();
    updateHud(true);
  }

  setTemporaryMood("happy", lines[gameState.selectedPet], 950);
  spawnEffects("fx-heart", "💖", 4);
  playSound("pet_touch");
}

function renderCareReport(outcome) {
  const s = gameState.stats;
  const items = [
    {
      icon: "😊",
      name: "Happiness",
      val: s.happiness,
      greatNote: "Super cheerful!",
      goodNote: "Pretty happy.",
      lowNote: "Needed more play.",
      tip: "play with toys sooner"
    },
    {
      icon: "❤️",
      name: "Health",
      val: s.health,
      greatNote: "Strong & healthy!",
      goodNote: "Doing okay.",
      lowNote: "Got too weak.",
      tip: "watch health & use Rest or Vet Care"
    },
    {
      icon: "🍎",
      name: "Hunger",
      val: s.hunger,
      greatNote: "Tummy full!",
      goodNote: "Fed in time.",
      lowNote: "Still hungry.",
      tip: "feed snacks sooner"
    },
    {
      icon: "🛁",
      name: "Cleanliness",
      val: s.cleanliness,
      greatNote: "Sparkling clean!",
      goodNote: "Mostly tidy.",
      lowNote: "Needed a wash.",
      tip: "give a bath sooner"
    },
    {
      icon: "⚡",
      name: "Energy",
      val: s.energy,
      greatNote: "Full of pep!",
      goodNote: "Rested enough.",
      lowNote: "Very sleepy.",
      tip: "let your pet rest earlier"
    }
  ];

  careReportGrid.innerHTML = items
    .map((item) => {
      let label = "Needs Care";
      let cls = "status-low";
      let smile = "😟";
      let note = item.lowNote;
      if (item.val >= 70) {
        label = "Great!";
        cls = "status-great";
        smile = "😄";
        note = item.greatNote;
      } else if (item.val >= 45) {
        label = "Good";
        cls = "status-good";
        smile = "🙂";
        note = item.goodNote;
      }
      return `
        <div class="report-item">
          <span class="report-smile" aria-hidden="true">${smile}</span>
          <span class="report-name">${item.icon} ${item.name}</span>
          <span class="report-status ${cls}">${label}</span>
          <span class="report-note">${note}</span>
        </div>
      `;
    })
    .join("");

  // 1 to 3 Star Rating popping in one by one
  const avg = (s.happiness + s.health + s.hunger + s.cleanliness + s.energy) / 5;
  let stars = 1;
  if (outcome === "win" && avg >= 72) {
    stars = 3;
  } else if (outcome === "win" || avg >= 55) {
    stars = 2;
  }
  starRatingBox.innerHTML = "";
  for (let i = 0; i < 3; i += 1) {
    const span = document.createElement("span");
    span.className = "star-pop";
    span.style.animationDelay = `${i * 0.16}s`;
    span.textContent = i < stars ? "⭐" : "☆";
    starRatingBox.appendChild(span);
  }

  // Activity counts
  const counts = gameState.activityCounts;
  activityCountsGrid.innerHTML = `
    <span>🍽️ Meals: ${counts.feed}</span>
    <span>🛁 Baths: ${counts.bath}</span>
    <span>⚽ Plays: ${counts.play}</span>
    <span>🌙 Rests: ${counts.rest}</span>
    ${counts.care > 0 ? `<span>🩺 Vet Care: ${counts.care}</span>` : ""}
  `;

  // Earned Reward Badges
  const badges = [];
  if (counts.feed >= 2) badges.push("🍎 Super Feeder");
  if (counts.bath >= 2) badges.push("🫧 Bubble Master");
  if (counts.play >= 2) badges.push("⚽ Playtime Pal");
  if (counts.rest >= 1) badges.push("🌙 Sleepy Helper");
  if (counts.care >= 1) badges.push("🩺 Caring Vet");
  if (badges.length === 0) badges.push("🐾 Friendly Pal");

  rewardBadgesList.innerHTML = badges
    .map((b) => `<span class="reward-pill">${b}</span>`)
    .join("");

  const sorted = [...items].sort((a, b) => b.val - a.val);
  const bestArea = sorted[0].name;
  const weakestArea = sorted[sorted.length - 1];
  const pet = PETS[gameState.selectedPet];

  if (weakestArea.val >= 68) {
    careAdviceText.textContent = `Wonderful care! ${pet.shortName} loved your attention, especially ${bestArea}.`;
  } else {
    careAdviceText.textContent = `Great job with ${bestArea}! Next time, ${weakestArea.tip}.`;
  }
}

function renderResultFX(outcome) {
  resultCelebrationFx.innerHTML = "";
  const icons =
    outcome === "win"
      ? ["🎊", "🎈", "⭐", "✨", "🎈", "🎊"]
      : outcome === "try-again"
        ? ["🌟", "⭐", "✨", "🌟"]
        : ["🌧️", "💧", "☁️", "🌧️"];

  icons.forEach((icon, i) => {
    const el = document.createElement("span");
    el.className = "cert-fx-piece";
    el.textContent = icon;
    el.style.left = `${8 + i * 16}%`;
    el.style.top = `${10 + (i % 3) * 26}%`;
    el.style.animationDelay = `${i * 0.22}s`;
    resultCelebrationFx.appendChild(el);
  });
}

// Round Lifecycle (Start, End, Reset, Pause, Timer)
function startRound() {
  if (!gameState.selectedPet) {
    return;
  }

  // Unlock / resume AudioContext on the Start button press (counts as a user gesture).
  getAudioContext().catch(() => {});

  clearAllTimers();
  removeLullabyCue();
  hideActivityZone();
  pauseOverlay.classList.add("hidden");
  resetConfirmModal.classList.add("hidden");
  popupAlert.classList.add("hidden");
  sleepBlanket.classList.add("hidden");
  checkupBtn.classList.add("hidden");
  medicineBtn.classList.add("hidden");
  effectsLayer.innerHTML = "";
  resultCelebrationFx.innerHTML = "";
  gameState.petPosX = 0;
  gameState.facingLeft = false;
  gameState.currentPose = "idle";
  petMover.style.transform = "translateX(0px)";

  const pet = PETS[gameState.selectedPet];
  const rules = DIFFICULTY_SETTINGS[gameState.difficulty];

  gameState.isActive = true;
  gameState.isPaused = false;
  gameState.pausedByConfirm = false;
  gameState.roundCompleted = false;
  gameState.score = 0;
  gameState.timeLeft = rules.duration;
  gameState.secondsElapsed = 0;
  gameState.activeZone = null;
  gameState.lastMood = "happy";
  gameState.lastPopupTime = 0;
  gameState.temporaryMood = null;
  gameState.lullabyOn = false;
  gameState.blanketOn = false;
  gameState.nightOn = false;
  gameState.restBonusGranted = false;
  gameState.activityCounts = { feed: 0, bath: 0, play: 0, rest: 0, care: 0 };
  gameState.stats = {
    happiness: 80,
    health: 90,
    hunger: 75,
    cleanliness: 80,
    energy: 85
  };

  difficultyBadge.textContent = rules.label;
  petStage.className = `pet-stage ${pet.themeClass}`;
  petNameTag.textContent = pet.name;
  roomToyIcon.textContent = "⚽";
  petDisplay.innerHTML = getPetSVG(gameState.selectedPet, "happy");
  updatePetMood(false);
  speechBubble.textContent = `Hi! I'm ${pet.shortName}!`;

  setActionButtonsEnabled(true);
  updateHud(false);
  showScreen(gameScreen);
  playSound("start");

  roundTimerId = setInterval(runGameTick, 1000);
  behaviorIntervalId = setInterval(runPetBehaviorLoop, 2200);
  blinkIntervalId = setInterval(triggerPetBlink, 3100);
}

function endRound(outcome) {
  if (!gameState.isActive) {
    return;
  }

  gameState.isActive = false;
  gameState.isPaused = false;
  gameState.roundCompleted = true;
  clearAllTimers();
  removeLullabyCue();
  hideActivityZone();
  pauseOverlay.classList.add("hidden");
  resetConfirmModal.classList.add("hidden");
  sleepBlanket.classList.add("hidden");
  checkupBtn.classList.add("hidden");
  medicineBtn.classList.add("hidden");
  setActionButtonsEnabled(false);

  const isNewBest = saveHighScore(gameState.score);
  const pet = PETS[gameState.selectedPet];
  resultTitle.className = "";
  resultIcon.className = "result-icon";
  newHighScoreBadge.classList.toggle("hidden", !isNewBest);

  if (outcome === "win") {
    resultIcon.textContent = "🏆";
    resultIcon.classList.add("trophy-win");
    resultTitle.textContent = "You Win!";
    resultTitle.classList.add("result-win");
    resultMessage.textContent = `Hooray! You took wonderful care of ${pet.name}!`;
    resultPetPose.innerHTML = getPetSVG(gameState.selectedPet, "playing");
    resultPetPose.className = "result-pet-pose pet-display mood-happy";
    playSound(isNewBest ? "highscore" : "win");
  } else if (outcome === "try-again") {
    resultIcon.textContent = "🌟";
    resultTitle.textContent = "Good Try!";
    resultTitle.classList.add("result-try");
    resultMessage.textContent = `Time is up! ${pet.shortName} was tired—watch the clues sooner next round!`;
    resultPetPose.innerHTML = getPetSVG(gameState.selectedPet, "tired");
    resultPetPose.className = "result-pet-pose pet-display mood-tired";
    playSound("warning");
  } else {
    resultIcon.textContent = "🌧️";
    resultIcon.classList.add("cloud-lose");
    resultTitle.textContent = "Game Over";
    resultTitle.classList.add("result-lose");
    resultMessage.textContent = `${pet.shortName} needs gentle care and rest. You can try again anytime!`;
    resultPetPose.innerHTML = getPetSVG(gameState.selectedPet, "bored");
    resultPetPose.className = "result-pet-pose pet-display mood-normal";
    playSound("gameover");
  }

  resultBestScoreDisplay.textContent = gameState.bestScore;
  renderCareReport(outcome);
  renderResultFX(outcome);
  showScreen(resultScreen);
  animateScoreCountUp(finalScoreDisplay, gameState.score);
}

function animateScoreCountUp(el, target) {
  clearInterval(countUpTimerId);
  if (target <= 0) {
    el.textContent = "0";
    return;
  }
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 18));
  countUpTimerId = setInterval(() => {
    current = Math.min(target, current + step);
    el.textContent = current;
    if (current >= target) {
      clearInterval(countUpTimerId);
      countUpTimerId = null;
    }
  }, 24);
}

function resetGame() {
  gameState.isActive = false;
  gameState.isPaused = false;
  gameState.pausedByConfirm = false;
  gameState.roundCompleted = false;
  gameState.selectedPet = null;
  gameState.score = 0;
  gameState.petPosX = 0;
  gameState.facingLeft = false;

  clearAllTimers();
  removeLullabyCue();
  hideActivityZone();
  pauseOverlay.classList.add("hidden");
  resetConfirmModal.classList.add("hidden");
  popupAlert.classList.add("hidden");
  sleepBlanket.classList.add("hidden");
  checkupBtn.classList.add("hidden");
  medicineBtn.classList.add("hidden");
  effectsLayer.innerHTML = "";
  resultCelebrationFx.innerHTML = "";
  petMover.style.transform = "translateX(0px)";
  setActionButtonsEnabled(false);

  petCards.forEach((card) => card.classList.remove("selected"));
  selectPetButtons.forEach((btn) => {
    const key = btn.dataset.selectPet;
    btn.textContent = `Select ${PETS[key].shortName}`;
  });
  startBox.classList.add("hidden");
  showScreen(selectionScreen);
}

function pauseRound() {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }
  gameState.isPaused = true;
  stopLullaby();
  removeLullabyCue();
  setActionButtonsEnabled(false);
  pauseOverlay.classList.remove("hidden");
  pauseBtn.textContent = "▶";
  playSound("tap");
}

function resumeRound() {
  if (!gameState.isActive || !gameState.isPaused) {
    return;
  }
  gameState.isPaused = false;
  gameState.pausedByConfirm = false;
  pauseOverlay.classList.add("hidden");
  setActionButtonsEnabled(true);
  pauseBtn.textContent = "⏸️";
  if (gameState.lullabyOn) {
    startLullaby();
    showLullabyCue();
  }
  playSound("tap");
}

function requestResetWithConfirm() {
  if (!gameState.isActive) {
    resetGame();
    return;
  }
  if (!gameState.isPaused) {
    gameState.isPaused = true;
    gameState.pausedByConfirm = true;
    stopLullaby();
    removeLullabyCue();
    setActionButtonsEnabled(false);
  }
  resetConfirmModal.classList.remove("hidden");
  playSound("tap");
}

function cancelReset() {
  resetConfirmModal.classList.add("hidden");
  if (gameState.isActive && gameState.pausedByConfirm) {
    gameState.isPaused = false;
    gameState.pausedByConfirm = false;
    setActionButtonsEnabled(true);
    if (gameState.lullabyOn) {
      startLullaby();
      showLullabyCue();
    }
  }
  playSound("tap");
}

function checkGameOver() {
  if (!gameState.isActive) {
    return;
  }
  if (gameState.stats.health <= 0) {
    endRound("game-over");
    return;
  }
  if (gameState.timeLeft <= 0) {
    const req = DIFFICULTY_SETTINGS[gameState.difficulty].winThreshold;
    const s = gameState.stats;
    if (
      s.health >= req &&
      s.hunger >= req &&
      s.cleanliness >= req &&
      s.happiness >= req &&
      s.energy >= req
    ) {
      gameState.score += 25;
      endRound("win");
    } else {
      endRound("try-again");
    }
  }
}

function runGameTick() {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }

  const rules = DIFFICULTY_SETTINGS[gameState.difficulty];
  gameState.timeLeft = Math.max(0, gameState.timeLeft - 1);
  gameState.secondsElapsed += 1;

  if (gameState.timeLeft > 0 && gameState.timeLeft <= 5) {
    playSound("tick");
  }

  gameState.stats.hunger -= rules.hungerDecay;
  gameState.stats.cleanliness -= rules.cleanDecay;
  gameState.stats.happiness -= rules.happyDecay;
  gameState.stats.energy -= rules.energyDecay;

  const s = gameState.stats;
  if (
    s.hunger < rules.lowNeedCutoff ||
    s.cleanliness < rules.lowNeedCutoff ||
    s.happiness < rules.lowNeedCutoff ||
    s.energy < rules.lowNeedCutoff
  ) {
    s.health -= rules.lowHealthDrain;
  }

  clampStats();

  if (
    gameState.secondsElapsed % 3 === 0 &&
    s.health >= rules.bonusThreshold &&
    s.hunger >= rules.bonusThreshold &&
    s.cleanliness >= rules.bonusThreshold &&
    s.happiness >= rules.bonusThreshold &&
    s.energy >= rules.bonusThreshold
  ) {
    gameState.score += 5;
  }

  updateHud(true);
  updatePetMood(true);
  checkGameOver();
}

// Activity Cooldown Helper
function startCooldown(button, durationMs = 1800) {
  const id = button.id;
  clearTimeout(cooldownTimers[id]);
  button.disabled = true;

  cooldownTimers[id] = setTimeout(() => {
    if (gameState.isActive && !gameState.isPaused) {
      button.disabled = false;
    }
  }, durationMs);
}

// Tap or Drag Pointer Support for Activity Items
function attachDragOrTap(buttonEl, onActivate) {
  let startX = 0;
  let startY = 0;
  let dragging = false;

  buttonEl.addEventListener("pointerdown", (event) => {
    if (!gameState.isActive || gameState.isPaused) {
      return;
    }
    startX = event.clientX;
    startY = event.clientY;
    dragging = false;
    if (buttonEl.setPointerCapture) {
      buttonEl.setPointerCapture(event.pointerId);
    }
  });

  buttonEl.addEventListener("pointermove", (event) => {
    if (!buttonEl.hasPointerCapture || !buttonEl.hasPointerCapture(event.pointerId)) {
      return;
    }
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      dragging = true;
      buttonEl.classList.add("dragging");
      buttonEl.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;

      const petRect = petTouchArea.getBoundingClientRect();
      const overPet =
        event.clientX >= petRect.left - 24 &&
        event.clientX <= petRect.right + 24 &&
        event.clientY >= petRect.top - 24 &&
        event.clientY <= petRect.bottom + 24;
      petTouchArea.classList.toggle("drop-highlight", overPet);
    }
  });

  function finishPointer(event) {
    if (buttonEl.hasPointerCapture && buttonEl.hasPointerCapture(event.pointerId)) {
      buttonEl.releasePointerCapture(event.pointerId);
    }
    buttonEl.classList.remove("dragging");
    buttonEl.style.transform = "";
    petTouchArea.classList.remove("drop-highlight");

    if (!dragging) {
      return;
    }
    const petRect = petTouchArea.getBoundingClientRect();
    const droppedOnPet =
      event.clientX >= petRect.left - 28 &&
      event.clientX <= petRect.right + 28 &&
      event.clientY >= petRect.top - 28 &&
      event.clientY <= petRect.bottom + 28;

    if (droppedOnPet) {
      onActivate();
    }
  }

  buttonEl.addEventListener("pointerup", finishPointer);
  buttonEl.addEventListener("pointercancel", finishPointer);
  buttonEl.addEventListener("click", () => {
    if (!dragging) {
      onActivate();
    }
  });
}

// Sync Rest DOM strictly from isolated state booleans (lullabyOn, blanketOn, nightOn)
function syncRestDOM() {
  petStage.classList.toggle("night-mode", gameState.nightOn);
  sleepBlanket.classList.toggle("hidden", !gameState.blanketOn);

  const lullabyBtnEl = document.getElementById("restLullabyBtn");
  const blanketBtnEl = document.getElementById("restBlanketBtn");
  const nightBtnEl = document.getElementById("restNightBtn");

  if (lullabyBtnEl) {
    lullabyBtnEl.classList.toggle("active-toggle", gameState.lullabyOn);
  }
  if (blanketBtnEl) {
    blanketBtnEl.classList.toggle("active-toggle", gameState.blanketOn);
  }
  if (nightBtnEl) {
    nightBtnEl.classList.toggle("active-toggle", gameState.nightOn);
  }
}

function hideActivityZone() {
  const wasInRest = gameState.activeZone === "rest";
  gameState.activeZone = null;

  // Only stop the lullaby (and clear its state) when leaving the rest zone.
  // Other zones should not touch the lullaby at all.
  if (wasInRest) {
    stopLullaby();
    removeLullabyCue();
    gameState.lullabyOn = false;
    gameState.blanketOn = false;
    gameState.nightOn = false;
  }

  syncRestDOM();
  activityZone.classList.add("hidden");
  activityInteractiveArea.innerHTML = "";
  petTouchArea.classList.remove("drop-highlight");
  petDisplay.classList.remove("is-shaking-dry");
}

function showActivityZone(zoneName) {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }

  // Switching to a non-rest zone: stop lullaby and clear rest state.
  if (zoneName !== "rest") {
    stopLullaby();
    removeLullabyCue();
    gameState.lullabyOn = false;
    gameState.blanketOn = false;
    gameState.nightOn = false;
    syncRestDOM();
  }

  const pet = PETS[gameState.selectedPet];
  gameState.activeZone = zoneName;
  activityInteractiveArea.innerHTML = "";
  petDisplay.classList.remove("is-shaking-dry");

  if (zoneName === "play" && (gameState.stats.energy <= 22 || gameState.stats.health <= 22)) {
    setTemporaryMood("tired", "I'm too tired to play... Let's rest!", 1200);
    showPopup(`${pet.shortName} is too tired! Try Rest first.`, true);
    playSound("refusal");
    hideActivityZone();
    return;
  }

  activityZone.classList.remove("hidden");
  playSound("tap");

  if (zoneName === "feed") {
    activityTitle.textContent = "🍽️ Feeding Corner";
    activityPrompt.textContent = `Tap or drag food or water to ${pet.shortName}!`;
    pet.foods.forEach((food) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "activity-item-btn";
      btn.innerHTML = `<span class="activity-item-icon">${food.icon}</span><span>${food.label}</span>`;
      attachDragOrTap(btn, () => feedPet("food", food.icon));
      activityInteractiveArea.appendChild(btn);
    });
    const waterBtn = document.createElement("button");
    waterBtn.type = "button";
    waterBtn.className = "activity-item-btn";
    waterBtn.innerHTML = `<span class="activity-item-icon">💧</span><span>Water</span>`;
    attachDragOrTap(waterBtn, () => feedPet("water", "💧"));
    activityInteractiveArea.appendChild(waterBtn);
  } else if (zoneName === "bath") {
    activityTitle.textContent = "🛁 Bathing Corner";
    activityPrompt.textContent = `Tap or drag any bath tool onto ${pet.shortName}!`;

    const bathTools = [
      { icon: "🚿", label: "Tap", tool: "tap" },
      { icon: "🧼", label: "Soap", tool: "soap" },
      { icon: "🧽", label: "Sponge", tool: "sponge" },
      { icon: "🧻", label: "Towel", tool: "towel" },
      { icon: "💨", label: "Dryer", tool: "dryer" }
    ];
    bathTools.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "activity-item-btn";
      btn.innerHTML = `<span class="activity-item-icon">${item.icon}</span><span>${item.label}</span>`;
      attachDragOrTap(btn, () => bathePet(item.tool));
      activityInteractiveArea.appendChild(btn);
    });
  } else if (zoneName === "play") {
    gameState.playCatches = 0;
    gameState.selectedPlayToy = null;
    activityTitle.textContent = "⚽ Play Area";
    activityPrompt.textContent = `Pick one toy to play with ${pet.shortName}!`;

    const toys = [
      { icon: "⚽", label: "Ball", kind: "ball" },
      { icon: "🪶", label: "Feather", kind: "feather" },
      { icon: "🦴", label: "Squeaky", kind: "bone" }
    ];
    toys.forEach((toy) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "activity-item-btn";
      btn.innerHTML = `<span class="activity-item-icon">${toy.icon}</span><span>${toy.label}</span>`;
      btn.addEventListener("click", () => openSelectedPlayToy(toy));
      activityInteractiveArea.appendChild(btn);
    });
  } else if (zoneName === "rest") {
    gameState.restBonusGranted = false;
    activityTitle.textContent = "🌙 Rest Corner";
    activityPrompt.textContent = `Combine Lullaby, Blanket, or Night, or tap Wake Up!`;

    const lullabyBtn = document.createElement("button");
    lullabyBtn.id = "restLullabyBtn";
    lullabyBtn.type = "button";
    lullabyBtn.className = "activity-item-btn";
    lullabyBtn.innerHTML = `<span class="activity-item-icon">🎶</span><span>Lullaby</span>`;
    lullabyBtn.addEventListener("click", () => restPet("lullaby"));

    const blanketBtn = document.createElement("button");
    blanketBtn.id = "restBlanketBtn";
    blanketBtn.type = "button";
    blanketBtn.className = "activity-item-btn";
    blanketBtn.innerHTML = `<span class="activity-item-icon">🛏️</span><span>Blanket</span>`;
    blanketBtn.addEventListener("click", () => restPet("blanket"));

    const nightBtn = document.createElement("button");
    nightBtn.id = "restNightBtn";
    nightBtn.type = "button";
    nightBtn.className = "activity-item-btn";
    nightBtn.innerHTML = `<span class="activity-item-icon">🌙</span><span>Night</span>`;
    nightBtn.addEventListener("click", () => restPet("night"));

    const wakeBtn = document.createElement("button");
    wakeBtn.id = "restWakeBtn";
    wakeBtn.type = "button";
    wakeBtn.className = "activity-item-btn";
    wakeBtn.innerHTML = `<span class="activity-item-icon">☀️</span><span>Wake Up</span>`;
    wakeBtn.addEventListener("click", () => restPet("wakeup"));

    activityInteractiveArea.appendChild(lullabyBtn);
    activityInteractiveArea.appendChild(blanketBtn);
    activityInteractiveArea.appendChild(nightBtn);
    activityInteractiveArea.appendChild(wakeBtn);
    syncRestDOM();
  }
}

function openSelectedPlayToy(toy) {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }
  const pet = PETS[gameState.selectedPet];
  gameState.selectedPlayToy = toy.kind;
  gameState.playCatches = 0;
  activityInteractiveArea.innerHTML = "";
  activityPrompt.textContent = `Tap the ${toy.label} to play with ${pet.shortName}!`;

  const track = document.createElement("div");
  track.className = "play-track";

  const toyBtn = document.createElement("button");
  toyBtn.type = "button";
  toyBtn.className = "play-toy-btn";
  toyBtn.textContent = toy.icon;
  toyBtn.setAttribute("aria-label", `Tap ${toy.label}`);

  const progressPill = document.createElement("span");
  progressPill.className = "play-progress-pill";
  progressPill.textContent = "0 / 3";

  const positions = ["10%", "76%", "42%", "78%"];
  toyBtn.addEventListener("click", () => {
    if (!gameState.isActive || gameState.isPaused) {
      return;
    }
    playWithPet(toy.kind);
    const nextPos = positions[gameState.playCatches % positions.length];
    toyBtn.style.left = nextPos;
    progressPill.textContent = `${gameState.playCatches} / 3`;
    if (gameState.playCatches >= 3 || gameState.stats.energy <= 22) {
      setTimeout(() => {
        if (gameState.activeZone === "play") {
          hideActivityZone();
        }
      }, 450);
    }
  });

  track.appendChild(toyBtn);
  activityInteractiveArea.appendChild(track);
  activityInteractiveArea.appendChild(progressPill);
}

// Care Action 1: Feed (Food crunch OR Water drink OR refusal)
function feedPet(itemType = "food", icon = null) {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }
  const pet = PETS[gameState.selectedPet];
  const displayIcon = icon || pet.foodIcon;

  if (gameState.stats.hunger >= 92) {
    const hurt = gameState.difficulty === "normal" ? 15 : 11;
    gameState.stats.health -= hurt;
    gameState.stats.happiness -= 5;
    setTemporaryMood("tummyache", "Oof! Too full! My tummy hurts!", 1300);
    showPopup("Too much food hurts their tummy!", true);
    playSound("refusal");
    startCooldown(feedBtn, 1600);
  } else if (gameState.stats.hunger >= 82) {
    setTemporaryMood("normal", "No thanks, I'm already full!", 1000);
    playSound("refusal");
    startCooldown(feedBtn, 1300);
  } else if (itemType === "water") {
    gameState.stats.hunger += 12;
    gameState.stats.health += 6;
    gameState.score += 8;
    gameState.activityCounts.feed += 1;
    setTemporaryMood("eating", "Ahh! Fresh cool water!", 1000);
    spawnEffects("fx-bubble", "💧", 4);
    playSound("feed_water");
    startCooldown(feedBtn, 1500);
  } else {
    const points = gameState.stats.hunger < 60 ? 18 : 10;
    gameState.stats.hunger += 24;
    gameState.stats.health += 6;
    gameState.score += points;
    gameState.activityCounts.feed += 1;
    roomBowlFood.textContent = displayIcon;
    roomBowlFood.classList.remove("hidden");
    setTemporaryMood("eating", "Yummy! Crunch, crunch!", 1150);
    spawnEffects("fx-food", displayIcon, 4);
    spawnEffects("fx-confetti", "✨", 3);
    playSound("feed_crunch");
    startCooldown(feedBtn, 1600);
    setTimeout(() => {
      if (gameState.activeZone === "feed" && gameState.stats.hunger >= 82) {
        hideActivityZone();
      }
    }, 650);
  }

  clampStats();
  updateHud(true);
  checkGameOver();
}

// Care Action 2: Bath (Each tool shows only its own isolated effect & sound)
function bathePet(tool = "tap") {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }

  if (gameState.stats.cleanliness >= 92) {
    setTemporaryMood("happy", "I am already sparkly clean!", 1000);
    spawnEffects("fx-confetti", "✨", 3);
    playSound("refusal");
    startCooldown(bathBtn, 1400);
    setTimeout(() => {
      if (gameState.activeZone === "bath") {
        hideActivityZone();
      }
    }, 550);
    return;
  }

  gameState.activityCounts.bath += 1;
  if (tool === "tap") {
    gameState.stats.cleanliness += 12;
    gameState.score += 7;
    setTemporaryMood("bathing", "Splash! Cool running water!", 1000);
    spawnEffects("fx-bubble", "💧", 5);
    playSound("bath_tap");
  } else if (tool === "soap") {
    gameState.stats.cleanliness += 14;
    gameState.stats.happiness += 3;
    gameState.score += 8;
    setTemporaryMood("bathing", "Bubbles everywhere!", 1000);
    spawnEffects("fx-bubble", "🫧", 6);
    playSound("bath_soap");
  } else if (tool === "sponge") {
    gameState.stats.cleanliness += 15;
    gameState.score += 9;
    setTemporaryMood("bathing", "Scrub, scrub, squeaky clean!", 1000);
    spawnEffects("fx-bubble", "🧽", 3);
    playSound("bath_sponge");
  } else if (tool === "towel") {
    gameState.stats.cleanliness += 10;
    gameState.stats.happiness += 4;
    gameState.score += 7;
    setTemporaryMood("happy", "Soft cosy towel rub!", 1000);
    spawnEffects("fx-confetti", "✨", 3);
    playSound("bath_towel");
  } else if (tool === "dryer") {
    gameState.stats.cleanliness += 10;
    gameState.stats.happiness += 5;
    gameState.score += 8;
    setTemporaryMood("happy", "Warm fluffy dry!", 1050);
    petDisplay.classList.add("is-shaking-dry");
    setTimeout(() => petDisplay.classList.remove("is-shaking-dry"), 550);
    spawnEffects("fx-confetti", "✨", 4);
    playSound("bath_dryer");
  }

  if (gameState.stats.cleanliness >= 92) {
    startCooldown(bathBtn, 1800);
    setTimeout(() => {
      if (gameState.activeZone === "bath") {
        hideActivityZone();
      }
    }, 600);
  }

  clampStats();
  updateHud(true);
  checkGameOver();
}

// Care Action 3: Play (Toy-accurate sound & visual)
function playWithPet(toyKind = "ball") {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }
  const pet = PETS[gameState.selectedPet];

  if (gameState.stats.energy <= 22 || gameState.stats.health <= 22) {
    setTemporaryMood("tired", "I'm too tired to play...", 1100);
    showPopup(`${pet.shortName} needs rest first!`, true);
    playSound("refusal");
    startCooldown(playBtn, 1400);
    return;
  }

  const energyCost = gameState.difficulty === "normal" ? 7 : 5;
  gameState.playCatches += 1;
  gameState.activityCounts.play += 1;
  gameState.stats.happiness += 11;
  gameState.stats.energy -= energyCost;
  gameState.stats.cleanliness -= 3;
  gameState.stats.hunger -= 3;
  gameState.score += 8;

  if (toyKind === "feather") {
    setTemporaryMood("playing", "Whoosh! Catching the feather!", 950);
    spawnEffects("fx-confetti", "🪶", 4);
    playSound("play_feather");
  } else if (toyKind === "bone") {
    setTemporaryMood("playing", "Squeak, squeak! Fun toy!", 950);
    spawnEffects("fx-heart", "💖", 4);
    playSound("play_squeak");
  } else {
    setTemporaryMood("playing", "Boing! Bouncing ball!", 950);
    spawnEffects("fx-confetti", "⭐", 4);
    playSound("play_ball");
  }

  if (gameState.playCatches >= 3) {
    startCooldown(playBtn, 1800);
  }

  clampStats();
  updateHud(true);
  checkGameOver();
}

// Care Action 4: Isolated Rest Controls (Lullaby, Blanket, Night, Wake Up)
function restPet(control = "blanket") {
  if (!gameState.isActive || gameState.isPaused) {
    return;
  }

  if (control === "lullaby") {
    gameState.lullabyOn = !gameState.lullabyOn;
    if (gameState.lullabyOn) {
      startLullaby();
      showLullabyCue();
      speechBubble.textContent = "♪ Soft sleepy lullaby... ♪";
    } else {
      stopLullaby();
      removeLullabyCue();
      speechBubble.textContent = "Lullaby paused.";
    }
    syncRestDOM();
  } else if (control === "blanket") {
    gameState.blanketOn = !gameState.blanketOn;
    playSound("tap");
    syncRestDOM();
    if (gameState.blanketOn) {
      speechBubble.textContent = "Warm cosy blanket!";
    }
  } else if (control === "night") {
    gameState.nightOn = !gameState.nightOn;
    playSound("tap");
    syncRestDOM();
    speechBubble.textContent = gameState.nightOn ? "Starry night lights!" : "Bright sunny day!";
  } else if (control === "wakeup") {
    stopLullaby();
    removeLullabyCue();
    gameState.lullabyOn = false;
    gameState.blanketOn = false;
    gameState.nightOn = false;
    syncRestDOM();
    playSound("wakeup");
    setTemporaryMood("happy", "Good morning! I feel refreshed!", 1000);
    hideActivityZone();
    return;
  }

  // Grant rest energy/health/score ONLY when the pet actually needs rest and relevant rest control is active
  const needsRest = gameState.stats.energy < 88 || gameState.stats.health < 88;
  const anyRestActive = gameState.lullabyOn || gameState.blanketOn || gameState.nightOn;

  if (needsRest && anyRestActive && !gameState.restBonusGranted) {
    gameState.restBonusGranted = true;
    gameState.activityCounts.rest += 1;
    gameState.stats.energy += 25;
    gameState.stats.health += 15;
    gameState.stats.happiness += 4;
    gameState.score += 8;
    setTemporaryMood("sleeping", "Zzz... So peaceful and cosy...", 1300);
    spawnEffects("fx-heart", "💤", 3);
    startCooldown(restBtn, 2500);
  } else if (!needsRest && anyRestActive) {
    showPopup("Your pet is already wide awake!", false);
  }

  clampStats();
  updateHud(true);
  checkGameOver();
}

// Hospitality Vet Care: Check-up & Medicine (visible only when unwell)
function checkupPet() {
  if (!gameState.isActive || gameState.isPaused || checkupBtn.disabled) {
    return;
  }
  gameState.activityCounts.care += 1;
  gameState.stats.health += 8;
  gameState.stats.happiness += 4;
  gameState.score += 6;
  setTemporaryMood("normal", "Lub-dub! Heartbeat sounds steady!", 1100);
  spawnEffects("fx-heart", "🩺", 3);
  playSound("checkup_heartbeat");
  startCooldown(checkupBtn, 2800);
  clampStats();
  updateHud(true);
  checkGameOver();
}

function giveMedicine() {
  if (!gameState.isActive || gameState.isPaused || medicineBtn.disabled) {
    return;
  }
  gameState.activityCounts.care += 1;
  gameState.stats.health += 22;
  gameState.stats.happiness += 5;
  gameState.score += 10;
  setTemporaryMood("happy", "Feeling much better now! Thank you!", 1200);
  spawnEffects("fx-confetti", "✨", 4);
  playSound("medicine_sparkle");
  startCooldown(medicineBtn, 3600);
  clampStats();
  updateHud(true);
  checkGameOver();
}

// Event Wiring (Sound, Bottom Action Bar, Touch & Keyboard)
soundToggleBtn.addEventListener("click", toggleSound);

feedBtn.addEventListener("click", () => {
  if (!feedBtn.disabled) showActivityZone("feed");
});
bathBtn.addEventListener("click", () => {
  if (!bathBtn.disabled) showActivityZone("bath");
});
playBtn.addEventListener("click", () => {
  if (!playBtn.disabled) showActivityZone("play");
});
restBtn.addEventListener("click", () => {
  if (!restBtn.disabled) showActivityZone("rest");
});
checkupBtn.addEventListener("click", checkupPet);
medicineBtn.addEventListener("click", giveMedicine);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopLullaby();
    removeLullabyCue();
  }
});

actionButtons.forEach((btn) => {
  btn.addEventListener("touchstart", () => {
    if (!btn.disabled) {
      btn.classList.add("is-pressed");
    }
  }, { passive: true });

  btn.addEventListener("touchend", () => {
    btn.classList.remove("is-pressed");
  }, { passive: true });
});

document.addEventListener("keydown", (event) => {
  // Pet Selection Carousel keyboard navigation
  if (!selectionScreen.classList.contains("hidden")) {
    if (event.key === "ArrowLeft") {
      updateCarousel(gameState.carouselIndex - 1, true);
      playSound("tap");
    } else if (event.key === "ArrowRight") {
      updateCarousel(gameState.carouselIndex + 1, true);
      playSound("tap");
    } else if (event.key === "Enter" && document.activeElement === carouselViewport) {
      selectPet(PET_ORDER[gameState.carouselIndex]);
    }
    return;
  }

  if (!gameState.isActive) {
    return;
  }

  const key = event.key.toLowerCase();
  if (key === "escape") {
    if (gameState.activeZone) {
      hideActivityZone();
    } else if (!resetConfirmModal.classList.contains("hidden")) {
      cancelReset();
    } else if (gameState.isPaused) {
      resumeRound();
    } else {
      pauseRound();
    }
    return;
  }

  if (gameState.isPaused) {
    return;
  }

  if ((key === "1" || key === "f") && !feedBtn.disabled) {
    showActivityZone("feed");
  } else if ((key === "2" || key === "b") && !bathBtn.disabled) {
    showActivityZone("bath");
  } else if ((key === "3" || key === "p") && !playBtn.disabled) {
    showActivityZone("play");
  } else if ((key === "4" || key === "r") && !restBtn.disabled) {
    showActivityZone("rest");
  } else if (key === " ") {
    event.preventDefault();
    petTouchInteraction();
  }
});

// Event Wiring
startBtn.addEventListener("click", startRound);
resultRestartBtn.addEventListener("click", startRound);
resultChangePetBtn.addEventListener("click", resetGame);
resultResetBtn.addEventListener("click", resetGame);
pauseBtn.addEventListener("click", () => (gameState.isPaused ? resumeRound() : pauseRound()));
resumeBtn.addEventListener("click", resumeRound);
resetRequestBtn.addEventListener("click", requestResetWithConfirm);
cancelResetBtn.addEventListener("click", cancelReset);
confirmResetBtn.addEventListener("click", resetGame);
closeActivityBtn.addEventListener("click", hideActivityZone);
petTouchArea.addEventListener("click", petTouchInteraction);

function handleViewportResize() {
  gameState.petPosX = 0;
  petMover.style.transform = "translateX(0px)";
  if (!selectionScreen.classList.contains("hidden")) {
    updateCarousel(gameState.carouselIndex, false);
  }
}

window.addEventListener("resize", handleViewportResize);
window.addEventListener("orientationchange", handleViewportResize);

renderSelectionPreviews();
loadPreferencesAndScores();
initCarouselInteractions();
updateCarousel(0, false);
setActionButtonsEnabled(false);
