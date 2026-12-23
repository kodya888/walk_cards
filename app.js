'use strict';

/* =========================================================
   Гуляю-собираю — логика
   ========================================================= */

// номер сборки: единственный источник версии для бейджей
// (заставка + экран карты). При любом пуше правится руками здесь,
// рядом с VERSION в sw.js
const BUILD = 'v0.121';

/* Лента «Последние собранные» (v0.106): на списке паков горизонтальная лента
   карточек, собранных за последние RECENT_WINDOW часов, свежая первой.
   ОТКАТ: поставить SHOW_RECENT = false и поднять версии — секция исчезнет,
   остальное не трогается. Или откатить данный коммит целиком. */
const SHOW_RECENT = true;
const RECENT_WINDOW = 48 * 3600 * 1000;   // 48 часов («сегодня-вчера»)
const RECENT_MAX = 30;                    // 24 = 2 дня × 12/день (DAY_CAP); 30 — запас на возврат экономики к 15+15.
                                          // Нюанс: окно скользящее, у полуночи цепляет хвост
                                          // позавчерашнего дня (максимум до 36) — режутся старейшие.
                                          // Подарки от друзей идут мимо потолка и тоже считаются.

const CFG = {
  ACC_MAX: 60,            // GPS-замеры с точностью хуже 60 м дистанцию не пополняют
  TICK_MS: 4000,          // как часто обрабатывать позицию (троттлинг GPS)
  /* Новая прогулка «кольца» (v0.101, замысел 2026-12-20/21): карта убрана,
     после «Вперед» экран накопительных колец. Кольцо замыкается каждые
     RING_STEP метров (накопительно: 250 / 500 / …), замкнутое кольцо =
     кнопка «Забрать награду» — RING_CARDS карточек. Фильтры дистанции
     против читера и квартирного дрейфа: точный GPS, скорость в пределах
     ходьбы, слишком мелкий дрейф не считается. */
  RING_STEP: 250,         // метров на кольцо (накопительно)
  RING_MAX: 4,            // колец максимум за прогулку (= 1 км = потолок 12 карточек)
  RING_CARDS: 3,          // карточек за одно кольцо
  DAY_CAP: 12,            // потолок карточек в день (вместо старых LIMIT_TIERS);
                          // 1 км = 4 кольца × 3 = ровно 12 — средний вариант (2026-12-23)
  SPEED_MAX_KMH: 12,      // быстрее — считаем, что едет машина: дистанцию не считать
  SPEED_MIN_MS: 0.35,     // медленнее 0,35 м/с — стоит/дрейф в квартире: не считать
  // режимы сбора «Что собираем?»: paid — прежняя заглушка «в платной версии»,
  // с v0.117 открыты все три (правка aimUnlocked() не нужна — flag уже false)
  AIM_MODES: [
    { key: 'random', label: 'Случайно',  paid: false },
    { key: 'x1',     label: 'Выбор ×1',  paid: false },
    { key: 'x3',     label: 'Выбор ×3',  paid: false }
  ],
  ZOOM: 15.8,             // (карта убрана в v0.101; оставлен для совместимости бэкапов)
  DEFAULT_CENTER: [56.3269, 44.0059] // Нижний Новгород
};

const STORE_KEY = 'walk_cards_v1';

/* Тест-режим (v0.120, 2026-12-23): потолок дня отключён (999 карточек) и
   фильтры скорости/точности не блокируют счёт метров — проверять дроп
   в том числе из машины. Включается кнопкой 🧪 в коллекции (список паков),
   состояние хранится отдельно от прогресса — в бэкап не пишется. */
const TEST_KEY = 'walk_cards_test_v1';
let TEST_MODE = false;

function loadTestMode() {
  try { TEST_MODE = localStorage.getItem(TEST_KEY) === '1'; }
  catch (e) { TEST_MODE = false; }
}

function setTestMode(on) {
  TEST_MODE = !!on;
  try { localStorage.setItem(TEST_KEY, TEST_MODE ? '1' : '0'); } catch (e) {}
  if (els.btnTest) {
    els.btnTest.classList.toggle('on', TEST_MODE);
    els.btnTest.title = TEST_MODE ? 'Тест-режим ВКЛЮЧЁН — лимиты сняты' :
                                    'Тест-режим — снять лимиты';
  }
}

/* ---------------- состояние ---------------- */

let state = {
  collection: {},                 // id карточки -> сколько раз попадалась
  order: [],                      // id карточек в порядке получения (для галереи)
  collectedAt: {},                // id карточки -> время (мс) последнего сбора (для рубашки)
  giftsAccepted: [],              // канонические подарочные коды, принятые на этом телефоне
  giftNotes: {},                  // код подарка -> надпись на рубашке (памятка получателя)
  previewTulipGranted: false,     // одноразовый тестовый тюльпан в коллекции
  previewFriendGranted: false,    // одноразовый тестовый «Цветочный друг» в коллекции
  previewBloomGranted: false,     // одноразовый тестовый «Живой букет» в коллекции
  previewSmileyGranted: false,    // одноразовый тестовый «Цветок-весельчак» в коллекции
  walks: 0,
  cardsToday: 0,                  // карточек собрано за сегодня (для потолка DAY_CAP)
  day: '',                        // 'ГГГГ-ММ-ДД' — сброс дневного счётчика
  active: null,                   // текущая прогулка (кольца)
  aim: null                       // режим «Что собираем?»: null | {mode:'x1'.., pack:key}
};

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
}

/** Приводит состояние к надёжному виду: поля-контейнеры, порядок карточек,
    режим сбора. Вызывается после загрузки из localStorage и после импорта бэкапа. */
function sanitizeState() {
  if (!Array.isArray(state.giftsAccepted)) state.giftsAccepted = [];
  if (!state.giftNotes || typeof state.giftNotes !== 'object') state.giftNotes = {};
  if (!state.collectedAt || typeof state.collectedAt !== 'object') state.collectedAt = {};
  if (!Array.isArray(state.order)) {          // переход со старой версии
    state.order = CARDS.filter(c => state.collection[c.id] > 0).map(c => c.id);
  }
  // потолок дня: старые версии считали «прогулки за сегодня» — не совместимо
  if (!Number.isFinite(state.cardsToday)) state.cardsToday = 0;
  // активная прогулка от старой карты-версии (без walked) не продолжается
  if (state.active && (!Number.isFinite(state.active.walked) ||
                       !Number.isFinite(state.active.claimed))) {
    state.active = null;
  }
  // собранные, но потерявшие позицию карточки — дописать в конец (страховка)
  Object.keys(state.collection).forEach(id => {
    if (state.collection[id] > 0 && CARD_BY_ID[id] && !state.order.includes(id)) {
      state.order.push(id);
    }
  });
  // режим сбора: сломанный (неизвестный режим/пак) — сбросить;
  // slots — пак на каждый слот (в ×1 ровно один, в ×3 от 1 до 3);
  // старый формат { pack, taps } (v0.117) — переехать в slots
  if (state.aim) {
    const okMode = CFG.AIM_MODES.some(m => m.key === state.aim.mode && !m.paid);
    const legacy = state.aim.mode && PACK_BY_KEY[state.aim.pack];
    if (!okMode || (!legacy && !Array.isArray(state.aim.slots))) {
      state.aim = null;
    } else if (legacy && !Array.isArray(state.aim.slots)) {
      const taps = Math.min(3, Math.max(1, state.aim.taps ||
                     { x1: 1, x3: 1 }[state.aim.mode] || 1));
      state.aim.slots = Array(taps).fill(state.aim.pack);
      delete state.aim.pack;
      delete state.aim.taps;
    }
  }
  if (state.aim) {
    if (!Array.isArray(state.aim.slots)) state.aim.slots = [];
    state.aim.slots = state.aim.slots.filter(pk => PACK_BY_KEY[pk]).slice(0, 3);
    if (state.aim.mode === 'x1' && state.aim.slots.length > 1) {
      state.aim.slots = state.aim.slots.slice(0, 1);
    }
    if (!state.aim.slots.length) state.aim = null;
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      state = Object.assign(state, data);
    }
  } catch (e) {}
  sanitizeState();
  loadTestMode();
  // Одноразово даём 4 цветочных карточки (пак «Цветы») — партнёр смотрит
  // пак собранным. Флаг не даёт выдать повторно при следующих запусках.
  if (!state.flowersPreviewGranted) {
    state.flowersPreviewGranted = true;
    const ids = ['pastelnyi-buket', 'tyulpany-i-rozy', 'persikovyi-buket', 'rozy-i-lilii'];
    let given = false;
    ids.forEach(id => {
      if (CARD_BY_ID[id] && !(state.collection[id] > 0)) {
        state.collection[id] = 1;
        if (!state.order.includes(id)) state.order.push(id);
        given = true;
      }
    });
    if (given) save();
  }
  // Одноразово даём карточку «Букет с каллами» (свой флаг — выдаётся и тем,
  // кто уже получал первый цветочный грант).
  if (!state.flowersKallaGranted) {
    state.flowersKallaGranted = true;
    if (CARD_BY_ID['buket-s-kallami'] && !(state.collection['buket-s-kallami'] > 0)) {
      state.collection['buket-s-kallami'] = 1;
      if (!state.order.includes('buket-s-kallami')) state.order.push('buket-s-kallami');
      save();
    }
  }
  // Одноразово даём карточку «Букет в упаковке» (первую на розовой подложке).
  if (!state.flowersWrapGranted) {
    state.flowersWrapGranted = true;
    if (CARD_BY_ID['buket-v-upakovke'] && !(state.collection['buket-v-upakovke'] > 0)) {
      state.collection['buket-v-upakovke'] = 1;
      if (!state.order.includes('buket-v-upakovke')) state.order.push('buket-v-upakovke');
      save();
    }
  }
  // Одноразово даём карточку «Белые лилии» (широкий букет по диагонали).
  if (!state.flowersLiliyGranted) {
    state.flowersLiliyGranted = true;
    if (CARD_BY_ID['liliy-belye'] && !(state.collection['liliy-belye'] > 0)) {
      state.collection['liliy-belye'] = 1;
      if (!state.order.includes('liliy-belye')) state.order.push('liliy-belye');
      save();
    }
  }
  // Чит: ?grant=<id> в адресе — добавляет одну карточку в коллекцию только
  // ЭТОГО устройства (для личной проверки новинок; другим не раздаётся).
  const grantId = new URLSearchParams(location.search).get('grant');
  if (grantId && CARD_BY_ID[grantId] && !(state.collection[grantId] > 0)) {
    state.collection[grantId] = 1;
    if (!state.order.includes(grantId)) state.order.push(grantId);
    save();
  }
}

/* ---------------- дневной лимит карточек ---------------- */

function todayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
         String(d.getDate()).padStart(2, '0');
}

/** Дата и время сбора для рубашки: «17.12.26 чт 15:19» — день недели
    между датой и временем, год всегда, запятых нет, всё через пробелы. */
function fmtCollected(ts) {
  ts = ts || 0;
  if (!ts) return '';
  const d = new Date(ts);
  const wd = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][d.getDay()];
  const s = String(d.getDate()).padStart(2, '0') + '.' +
            String(d.getMonth() + 1).padStart(2, '0') + '.' +
            String(d.getFullYear()).slice(2);
  return s + ' ' + wd + ' ' + String(d.getHours()).padStart(2, '0') + ':' +
         String(d.getMinutes()).padStart(2, '0');
}

function rollDay() {
  const key = todayKey();
  if (state.day !== key) {
    state.day = key;
    state.cardsToday = 0;
  }
}

/* потолок карточек в день (v0.101): одно число вместо старых лимитов по прогулкам;
   в тест-режиме ?test=1 потолка фактически нет (999) */
function dailyLimit() {
  return TEST_MODE ? 999 : CFG.DAY_CAP;
}

function cardsLeftToday() {
  rollDay();
  return Math.max(0, dailyLimit() - (state.cardsToday || 0));
}

/* ---------------- геометрия ---------------- */

const R_EARTH = 6371000;
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;

function haversine(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 +
            Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.sqrt(s));
}

/** точка на расстоянии dist (м) по азимуту brg (0–360) от точки a */
function destination(a, dist, brg) {
  const dr = dist / R_EARTH, b = rad(brg);
  const lat1 = rad(a.lat), lng1 = rad(a.lng);
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(dr) +
                         Math.cos(lat1) * Math.sin(dr) * Math.cos(b));
  const lng2 = lng1 + Math.atan2(Math.sin(b) * Math.sin(dr) * Math.cos(lat1),
                                 Math.cos(dr) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: deg(lat2), lng: ((deg(lng2) + 540) % 360) - 180 };
}

function fmtDist(m) {
  return m >= 1000 ? (m / 1000).toFixed(2) + ' км' : Math.round(m) + ' м';
}

/* ---------------- DOM ---------------- */

const $ = id => document.getElementById(id);

const els = {
  statCards: $('stat-cards'),
  statWalks: $('stat-walks'),
  btnCollection: $('btn-collection'),
  walkScreen: $('walk-screen'),
  ringsSvg: $('rings-svg'),
  ringsFlash: $('rings-flash'),
  ringNum: $('ring-num'),
  ringSub: $('ring-sub'),
  rowWalked: $('row-walked'),
  rowCards: $('row-cards'),
  ringHint: $('ring-hint'),
  rowCap: $('row-cap'),
  dayStrip: $('day-strip'),
  btnGo: $('btn-go'),
  btnFinish: $('btn-finish'),
  btnClaim: $('btn-claim'),
  summary: $('summary'),
  summaryKm: $('summary-km'),
  summaryCards: $('summary-cards'),
  summaryLost: $('summary-lost'),
  btnSummaryOk: $('btn-summary-ok'),
  btnSummaryCont: $('btn-summary-cont'),
  btnAim: $('btn-aim'),
  aimOverlay: $('aim-overlay'),
  aimModes: $('aim-modes'),
  aimNote: $('aim-note'),
  aimPacks: $('aim-packs'),
  btnAimOk: $('btn-aim-ok'),
  cardOverlay: $('card-overlay'),
  cardShell: $('card-shell'),
  cardInner: $('card-inner'),
  cardFront: $('card-front'),
  cardScene: $('card-scene'),
  cardQuote: $('card-quote'),
  cardFrontDesc: $('card-front-desc'),
  cardBack: $('card-back'),
  cardNo: $('card-no'),
  cardImg: $('card-img'),
  cardName: $('card-name'),
  cardRarity: $('card-rarity'),
  btnCardOk: $('btn-card-ok'),
  cardHint: $('card-hint'),
  collection: $('collection'),
  collectionTitle: $('collection-title'),
  collectionGrid: $('collection-grid'),
  collectionProgress: $('collection-progress'),
  packsList: $('packs-list'),
  packView: $('pack-view'),
  btnCollectionBack: $('btn-collection-back'),
  btnCollectionClose: $('btn-collection-close'),
  btnBackup: $('btn-backup'),
  btnTest: $('btn-test'),
  btnRestore: $('btn-restore'),
  restoreFile: $('restore-file'),
  completeOverlay: $('complete-overlay'),
  rewardOverlay: $('reward-overlay'),
  rewardTitle: $('reward-title'),
  rewardRow: $('reward-row'),
  rewardHint: $('reward-hint'),
  btnRewardOk: $('btn-reward-ok'),
  btnCompleteOk: $('btn-complete-ok'),
  btnCardGift: $('btn-card-gift'),
  giftOverlay: $('gift-overlay'),
  giftConfirmView: $('gift-confirm-view'),
  giftShareView: $('gift-share-view'),
  giftCardname: $('gift-cardname'),
  giftWarn: $('gift-warn'),
  giftCodeName: $('gift-code-name'),
  giftNote: $('gift-note'),
  giftMsg: $('gift-msg'),
  btnGiftYes: $('btn-gift-yes'),
  btnGiftNo: $('btn-gift-no'),
  btnGiftShare: $('btn-gift-share'),
  cardLottie: $('card-lottie'),
  cardBackInner: $('card-back-inner'),
  cardNote: $('card-note'),
  cardDate: $('card-date'),
  fgBackInner: $('fg-back-inner'),
  fgNote: $('fg-note'),
  flowerGift: $('flower-gift'),
  fgTitle: $('fg-title'),
  fgSub: $('fg-sub'),
  fgShell: $('fg-shell'),
  fgInner: $('fg-inner'),
  fgFront: $('fg-front'),
  fgBack: $('fg-back'),
  fgNo: $('fg-no'),
  fgScene: $('fg-scene'),
  fgName: $('fg-name'),
  fgDesc: $('fg-desc'),
  fgRarity: $('fg-rarity'),
  fgHint: $('fg-hint'),
  btnFgTake: $('btn-fg-take'),
  giftStage: $('gift-stage'),
  gsHolder: $('gs-holder'),
  gsName: $('gs-name'),
  btnGsBack: $('btn-gs-back'),
  debug: $('debug'),
  btnSim350: $('btn-sim-350')
};

/* ---------------- геометрия колец ----------------
   Карты больше нет (v0.101, «карту фтопку»): экран прогулки — SVG-кольца,
   GPS работает в фоне и только копит метры. */

let openPackKey = null;     // какой пак открыт в галерее (null — список паков)

let me = null;              // {lat,lng,acc}
let simulate = false;       // включён ли симулятор
let lastTick = 0;
let watchId = null;

/* оформление колец: цвет внутр→внешн — выбор партнёра 2026-12-21 */
const RING_COLORS = ['#ffb020', '#3ecf8e', '#ff6b9d', '#7c5cff'];
const RING_RADII = [58, 76, 94, 112];       // накопительно: внутр = 250 м … внешн = 1000 м
const RING_C = 165;                          // центр SVG-холста 330×330

/* ---------------- геолокация ---------------- */

function startGeo() {
  if (geoStarted) return;
  geoStarted = true;
  if (!navigator.geolocation) {
    onGeoError({ code: 0, message: 'Браузер не поддерживает геолокацию' });
    return;
  }
  watchId = navigator.geolocation.watchPosition(onPosition, onGeoError, {
    enableHighAccuracy: true,
    maximumAge: 8000,
    timeout: 25000
  });
}

function onPosition(pos) {
  if (simulate) return;
  const c = pos.coords;
  me = { lat: c.latitude, lng: c.longitude, acc: c.accuracy };
  tick(true);
}

function onGeoError(err) {
  console.warn('geo error', err);
  if (!me && !state.active) {
    els.ringSub.textContent = 'Разреши геолокацию — кольца ждут тебя на улице';
    els.ringSub.classList.remove('ready');
  }
}

/* ---------------- Lottie-анимации (пак «Цветы») ----------------

   У карточек пака «Цветы» в img лежит .json — файл Lottie (живая
   анимация, как подарки в телеграме). Проигрыватель подключён в
   index.html (vendor/lottie-web). Обычные карточки — картинки. */

let activeLottie = [];        // все запущенные анимации на экране

function isLottieCard(card) { return !!(card.img && /\.json$/i.test(card.img)); }

/** Остановить и выгрузить все анимации (закрыли экран — батарея отдохнула). */
function destroyLotties() {
  activeLottie.forEach(a => { try { a.destroy(); } catch (e) {} });
  activeLottie = [];
}

function makeLottie(container, path) {
  const inst = lottie.loadAnimation({
    container: container, renderer: 'svg',
    loop: true, autoplay: true, path: path
  });
  activeLottie.push(inst);
  container._lottieInst = inst;
  return inst;
}

/** Остановить анимацию конкретного контейнера (переподмотать карточку). */
function destroyLottieIn(container) {
  if (!container || !container._lottieInst) return;
  const inst = container._lottieInst;
  try { inst.destroy(); } catch (e) {}
  activeLottie = activeLottie.filter(a => a !== inst);
  container._lottieInst = null;
}

/* Подложка лицевой стороны: у некоторых карточек свой цветовой тон
   (card.scene = 'pink' | 'pink2') — CSS-модификаторы .pink-scene/.pink2-scene */
const sceneClass = card =>
  card.scene === 'pink' ? ' pink-scene' :
  card.scene === 'pink2' ? ' pink2-scene' : '';

/* Открытка «Турист»: горизонтальная карточка (фото 1.89 + подпись снизу).
   Признак — поле shape у карточки (ставится в cards.js для пака 'turist'). */
const isPostcard = card => !!card && card.shape === 'postcard';

/* Номер на карточке: у открыток — свой номер в паке (card.no),
   у остальных — сквозной по CARDS. */
const cardNoText = card =>
  '№ ' + String(card.no || CARDS.indexOf(card) + 1).padStart(2, '0');

const flagHtml = card => card.flag && TURIST_FLAGS[card.flag]
  ? '<span class="flag"><svg viewBox="0 0 20 14" xmlns="http://www.w3.org/2000/svg">'
    + TURIST_FLAGS[card.flag] + '</svg></span>'
  : '';

/* Подпись открытки «Город.Страна» + флаг — одна на все экраны */
function postcardTitleHtml(card) {
  return '<span class="t">' + escHtml(card.name) + '</span>' +
         '<span class="c">.' + escHtml(card.country) + '</span>' + flagHtml(card);
}

/** Наполнить «сцену» карточки: цитата, картинка-файл или Lottie-анимация. */
function fillScene(container, card) {
  container.innerHTML = '';
  if (isQuoteCard(card)) {
    mountQuoteScene(container, card);
    return;
  }
  if (isLottieCard(card)) {
    const box = document.createElement('div');
    box.className = 'lottie-scene';
    container.appendChild(box);
    makeLottie(box, card.img);
  } else {
    const img = document.createElement('img');
    img.src = card.img; img.alt = ''; img.decoding = 'async';
    container.appendChild(img);
  }
}

/* ---------------- мудрость: цитатные карточки ----------------

   Карточки паков «Мотиваторы» — не картинка с подписью, а фото Эльбруса
   со скримом и цитатой в небе (верстка эталона otladka/mudrost, превью g04,
   коммиты ed03f04/68ca438). Сцена рисуется в «дизайн-коробке» 300×450 —
   ровно как в утвержденном превью — и вся целиком масштабируется
   transform'ом под реальный размер карточки, так что верстка совпадает
   с эталоном на любом экране. */

const QUOTE_DW = 300, QUOTE_DH = 450;   // дизайн-размер карточки эталона

const isQuoteCard = card => !!(card.quote || card.quoteText);

const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* замер ширины строки: реальный Cormorant 550 при 30px, как в эталоне g04 */
let qCtx = null;
const qWidth30 = t => {
  if (!qCtx) {
    qCtx = document.createElement('canvas').getContext('2d');
    if ('letterSpacing' in qCtx) qCtx.letterSpacing = '0.01em';
    qCtx.font = '550 30px Cormorant, Georgia, serif';
  }
  return qCtx.measureText(t).width;
};

/* сбалансированный перенос на k строк: DP, минимум макс-ширины строки
   (порт фильтера из groups.html — утвержденного превью) */
function qWrap(words, k) {
  const words2 = words.slice();
  for (let i = 1; i < words2.length; i++) if (words2[i] === '—') {
    words2[i - 1] += ' —'; words2.splice(i, 1); i--;
  }
  const n = words2.length, pref = [0];
  for (const w of words2) pref.push(pref[pref.length - 1] + qWidth30(w) + qWidth30(' '));
  const sp = qWidth30(' ');
  const seg = (i, j) => pref[j] - pref[i] - sp;
  const memo = new Map();
  function dp(i, used) {
    if (used === k - 1) return { max: seg(i, n), cuts: [i] };
    if (memo.has(i + ',' + used)) return memo.get(i + ',' + used);
    let best = null;
    for (let j = i + 1; j < n; j++) {
      const sub = dp(j, used + 1);
      if (!sub) continue;
      const cand = { max: Math.max(seg(i, j), sub.max), cuts: [i, ...sub.cuts] };
      if (!best || cand.max < best.max) best = cand;
    }
    memo.set(i + ',' + used, best);
    return best;
  }
  const res = dp(0, 0);
  if (!res) return null;
  const cuts = res.cuts, lines = [];
  for (let i = 0; i < cuts.length; i++) {
    const from = cuts[i], to = i + 1 < cuts.length ? cuts[i + 1] : n;
    lines.push(words2.slice(from, to).join(' '));
  }
  return lines;
}

/* Строки и стартовый кегль цитаты: ручные переносы (поле quote: пак 1,
   №61, №87) не перестраиваем; автотекст (quoteText) переносим фильтером */
function quoteLayout(card) {
  if (card.quote) {
    const maxlen = Math.max(...card.quote.map(l => l.length));
    const size = card.qs || Math.max(22, Math.min(34, Math.round(236 / (0.47 * maxlen))));
    return { lines: card.quote.slice(), size };
  }
  const words = String(card.quoteText).split(/\s+/);
  for (let k = 1; k <= 6; k++) {
    if (words.length < k) break;
    const lines = qWrap(words, k);
    if (!lines) continue;
    const max30 = Math.max(...lines.map(qWidth30));
    let size = Math.floor(240 * 30 * 0.97 / max30);
    if (size > 34) size = 34;
    if (size >= 22) return { lines, size };
  }
  // страховка: максимум строк, которые реально можно построить
  let lines = null, kk = Math.min(words.length, 5);
  for (; kk >= 2; kk--) { lines = qWrap(words, kk); if (lines) break; }
  return { lines: lines || [String(card.quoteText)], size: 22 };
}

const quoteMounted = [];   // {box, card} — нарисованные сцены (для пересчета)

/* Вписать дизайн-коробку в контейнер + уточнить кегль: если браузер все же
   перенес строку (замер канваса чуть врет) — кегль вниз, как в эталоне */
function fitQuoteScene(box, card, attempts) {
  const inner = box.querySelector('.quote-scene-in');
  const q = inner && inner.querySelector('.quote');
  if (!inner || !q) return;
  const w = box.clientWidth, h = box.clientHeight;
  if (w <= 0 || h <= 0) {
    if ((attempts || 0) > 5) return;   // контейнер невидим — не крутиться
    requestAnimationFrame(() => fitQuoteScene(box, card, (attempts || 0) + 1));
    return;
  }
  const s = Math.min(w / QUOTE_DW, h / QUOTE_DH);
  inner.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  const lay = quoteLayout(card);
  let size = lay.size, guard = 0;
  q.style.fontSize = size + 'px';
  while (guard++ < 12) {
    const n = lay.lines.length;
    if (q.clientHeight <= n * 1.2 * size + size * 0.6 || size <= 20) break;
    size -= 1;
    q.style.fontSize = size + 'px';
  }
}

/* Нарисовать цитатную сцену карточки в контейнере box */
function mountQuoteScene(box, card) {
  const [posx, zoom, origin] = card.crop || ['55%', 1.00, '50% 0%'];
  const zc = zoom !== 1 ? ' transform:scale(' + zoom + '); transform-origin:' + origin + ';' : '';
  const author = card.author ? '<div class="author">' + escHtml(card.author) + '</div>' : '';
  // высокий блок (6+ строк) придержим ниже эталонных 27%, чтобы он не
  // наезжал на номер карточки сверху (в эталоне номера не было)
  const nLines = quoteLayout(card).lines.length;
  const top = nLines > 6 ? '31%' : '27%';
  box.innerHTML =
    '<div class="quote-scene-in">' +
      '<img src="' + card.img + '" alt="" style="object-position:' + posx + ' 0%;' + zc + '">' +
      '<div class="scrim"></div>' +
      '<div class="qblock" style="top:' + top + '"><div class="quote">' +
        quoteLayout(card).lines.map(escHtml).join('<br>') +
      '</div>' + author + '</div>' +
    '</div>';
  const rec = quoteMounted.find(r => r.box === box);
  if (rec) rec.card = card; else quoteMounted.push({ box, card });
  requestAnimationFrame(() => fitQuoteScene(box, card));
}

// шрифты загрузились — замер стал честным, пересобрать нарисованные сцены
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    for (let i = quoteMounted.length - 1; i >= 0; i--) {
      const r = quoteMounted[i];
      if (!r.box.isConnected) { quoteMounted.splice(i, 1); continue; }
      fitQuoteScene(r.box, r.card);
    }
  });
}

/* ---------------- карточка ---------------- */

let currentCard = null;
let cardFromGallery = false;
let pendingComplete = false;   // собрана последняя карточка — показать поздравление после неё
let galleryList = [];          // карточки открытого пака в галерее — порядок как на экране
let galleryIndex = -1;         // какая из них показана в большом оверлее

function swipeGallery(step) {
  // листание по кругу: от последней — к первой и наоборот
  if (!cardFromGallery || !galleryList.length) return;
  galleryIndex = (galleryIndex + step + galleryList.length) % galleryList.length;
  showCard(galleryList[galleryIndex], true);
}

/* у каждого пака — своя рубашка: фон, узор и круглый знак задаёт CSS
   по data-pack. Надписей на рубашке нет. */

/** Показ большой карточки. fromGallery=true — открыт из коллекции (обычный просмотр) */
function showCard(card, fromGallery = false) {
  currentCard = card;
  cardFromGallery = fromGallery;
  if (fromGallery) galleryIndex = galleryList.indexOf(card);
  const pack = card.pack || 'gorod';

  els.cardBack.dataset.pack = pack;
  els.cardFront.dataset.pack = pack;
  // надпись-памятка на рубашке: только у карточек, принятых подарком с надписью
  setCardBackNote(els.cardBackInner, els.cardNote, state.giftNotes[encodeGiftCode(card)] || '');
  // дата и время сбора на рубашке: у карточек, собранных до появления учёта, её нет
  const collected = state.collectedAt[card.id] || 0;
  els.cardDate.textContent = fmtCollected(collected);
  els.cardDate.classList.toggle('hidden', !collected);

  // подпись карточки всегда на лицевой стороне: на обороте только знак
  const desc = card.desc || '';
  els.cardFrontDesc.textContent = desc;
  els.cardFrontDesc.classList.toggle('hidden', !desc);
  els.cardFront.classList.toggle('no-desc', !desc);

  els.cardFront.classList.toggle('rare', card.rarity === 'rare');
  els.cardFront.classList.toggle('pink-scene', card.scene === 'pink');
  els.cardFront.classList.toggle('pink2-scene', card.scene === 'pink2');
  // открытка «Турист»: горизонтальная оболочка и подпись «Город.Страна» + флаг
  const isP = isPostcard(card);
  els.cardShell.classList.toggle('postcard', isP);
  els.cardFront.classList.toggle('postcard', isP);
  // цитатная карточка (мудрость): фото + скрим + цитата вместо сцены и названия
  const isQ = isQuoteCard(card);
  els.cardFront.classList.toggle('quote-face', isQ);
  els.cardScene.classList.toggle('hidden', isQ);
  els.cardQuote.classList.toggle('hidden', !isQ);
  els.cardName.classList.toggle('hidden', isQ);
  if (isQ) {
    mountQuoteScene(els.cardQuote, card);
  } else {
    els.cardImg.src = card.img;
    els.cardImg.alt = card.name;
    // у Lottie-карточек вместо <img> играет анимация в своём контейнере
    destroyLottieIn(els.cardLottie);
    els.cardImg.classList.toggle('hidden', isLottieCard(card));
    els.cardLottie.classList.toggle('hidden', !isLottieCard(card));
    if (isLottieCard(card)) makeLottie(els.cardLottie, card.img);
  }
  if (isP) els.cardName.innerHTML = postcardTitleHtml(card);
  else els.cardName.textContent = card.name;
  const has = state.collection[card.id] || 0;
  els.cardRarity.textContent =
    (card.rarity === 'rare' ? '★ редкая' : 'обычная') +
    (fromGallery && has > 1 ? ' · есть ×' + has : '');
  els.cardNo.textContent = cardNoText(card);
  els.btnCardOk.textContent = fromGallery ? 'Вернуть в галерею' : 'Забрать';
  els.btnCardGift.classList.toggle('hidden', !fromGallery);
  els.cardHint.textContent = fromGallery
    ? 'Листай влево-вправо · тап — перевернуть'
    : 'Нажми на карточку — она перевернётся';
  els.cardInner.classList.remove('flipped');

  els.cardOverlay.classList.remove('hidden');
  els.cardShell.classList.remove('dropping');
  void els.cardShell.offsetWidth;   // перезапуск анимации
  els.cardShell.classList.add('dropping');
}

function hideCard() {
  els.cardOverlay.classList.add('hidden');
  destroyLottieIn(els.cardLottie);   // цветок остановился, пока карточка закрыта
  const fromGallery = cardFromGallery;
  currentCard = null;
  cardFromGallery = false;
  if (fromGallery) {
    // возвращаемся в галерею, на то же место
    els.collection.classList.remove('hidden');
  } else if (pendingComplete) {
    // это была последняя карточка — поздравляем
    pendingComplete = false;
    els.completeOverlay.classList.remove('hidden');
  }
}

/* ---------------- награда за прогулку: открытие карточек ---------------- */

/* Карточки падают по одной, рубашкой вверх, в большом размере.
   Первый тап — карточка переворачивается. Второй тап — улетает вверх,
   падает следующая. Последняя улетела — появляется «Забрать». */

function showRewards(cards, title) {
  let idx = 0;
  if (els.rewardTitle && title) els.rewardTitle.textContent = title;
  els.btnRewardOk.classList.add('hidden');
  els.rewardHint.textContent = 'Нажми на карточку — она откроется';
  els.rewardHint.classList.remove('hidden');
  els.rewardRow.classList.remove('mini');

  function renderCurrent() {
    const card = cards[idx];
    const pack = card.pack || 'gorod';
    const no = String(card.no || CARDS.indexOf(card) + 1).padStart(2, '0');
    const qFace = isQuoteCard(card);
    const isP = isPostcard(card);
    els.rewardRow.innerHTML = '';
    const shell = document.createElement('div');
    shell.className = 'reward-shell' + (isP ? ' postcard' : '');
    shell.innerHTML =
      '<div class="card-inner flipped">' +
        '<div class="face card-front' + (card.rarity === 'rare' ? ' rare' : '') + (qFace ? ' quote-face' : '') + (isP ? ' postcard' : '') + sceneClass(card) + '" data-pack="' + pack + '">' +
          '<span class="card-no">№ ' + no + '</span>' +
          '<div class="card-scene"></div>' +
          (qFace ? '' : '<div class="card-text">' + (isP ? postcardTitleHtml(card) : card.name) + '</div>') +
          '<span class="card-rarity">' + (card.rarity === 'rare' ? '★ редкая' : 'обычная') + '</span>' +
        '</div>' +
        '<div class="face card-back" data-pack="' + pack + '">' +
          '<div class="card-back-inner"><div class="card-back-mark"></div>' +
            '<div class="card-back-date">' + fmtCollected(state.collectedAt[card.id]) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    // цитата или картинка/Lottie-анимация, уникальная на каждую карточку
    fillScene(shell.querySelector('.card-scene'), card);
    shell.addEventListener('click', () => {
      // первый тап — открыть, второй тап — улетела
      if (!shell.classList.contains('opened')) {
        shell.classList.add('opened');
        shell.querySelector('.card-inner').classList.remove('flipped');
        els.rewardHint.textContent = 'Нажми ещё раз — она улетит';
        return;
      }
      shell.classList.add('fly-out');
      if (idx + 1 < cards.length) {
        idx++;
        setTimeout(renderCurrent, 500);
      } else {
        // все карточки выпали — показываем их горизонтальный ряд
        setTimeout(renderMiniRow, 500);
      }
    });
    els.rewardRow.appendChild(shell);
  }

  /* финал награды: маленькие карточки лицом вверх в ряд, падают по очереди */
  function renderMiniRow() {
    els.rewardRow.innerHTML = '';
    els.rewardRow.classList.add('mini');
    els.rewardHint.textContent = 'Прогулка принесла:';
    cards.forEach((card, i) => {
      const pack = card.pack || 'gorod';
      const no = String(card.no || CARDS.indexOf(card) + 1).padStart(2, '0');
      const qFace = isQuoteCard(card);
      const isP = isPostcard(card);
      const shell = document.createElement('div');
      shell.className = 'reward-mini' + (isP ? ' postcard' : '');
      shell.style.animationDelay = (i * 0.12).toFixed(2) + 's';
      shell.innerHTML =
        '<div class="card-inner">' +
          '<div class="face card-front' + (card.rarity === 'rare' ? ' rare' : '') + (qFace ? ' quote-face' : '') + (isP ? ' postcard' : '') + sceneClass(card) + '" data-pack="' + pack + '">' +
            '<span class="card-no">№ ' + no + '</span>' +
            '<div class="card-scene"></div>' +
            (qFace ? '' :
              '<div class="card-text">' + (isP ? postcardTitleHtml(card) : card.name) + '</div>' +
              '<span class="card-rarity">' + (card.rarity === 'rare' ? '★ редкая' : 'обычная') + '</span>') +
          '</div>' +
        '</div>';
      const sceneEl = shell.querySelector('.card-scene');
      // у цитатных мини-карт сцена = фото с цитатой во всю карточку
      if (isQuoteCard(card)) {
        mountQuoteScene(sceneEl, card);
      }
      // у цветочных мини-карт вместо анимации — статичный кадр (thumb)
      else if (card.thumb) {
        const img = document.createElement('img');
        img.src = card.thumb; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        shell.querySelector('.card-scene').appendChild(img);
      } else if (isLottieCard(card)) {
        // запасной вариант — застывший Lottie (превью не готово)
        const box = document.createElement('div');
        box.className = 'lottie-scene';
        shell.querySelector('.card-scene').appendChild(box);
        const inst = makeLottie(box, card.img);
        try { inst.stop(); } catch (e) {}
        try { inst.goToAndStop(Math.floor(Math.random() * 60), true); } catch (e) {}
      } else {
        // обычная картинка
        const img = document.createElement('img');
        img.src = card.img; img.loading = 'lazy'; img.alt = '';
        shell.querySelector('.card-scene').appendChild(img);
      }
      els.rewardRow.appendChild(shell);
    });
    // подгоняем шрифт названий: самое длинное слово должно влезать
    // в мини-карточку, уменьшаем шрифт пропорционально (максимум 11px, пол 6.5px)
    els.rewardRow.querySelectorAll('.reward-mini').forEach(m => {
      const t = m.querySelector('.card-text');
      if (!t) return;                    // цитатные мини-карты без названия
      if (m.classList.contains('postcard')) return;   // открытки в своей вёрстке
      const inner = t.clientWidth - 9;              // паддинги 2px 4px + запас
      if (inner < 20) return;
      const cs = getComputedStyle(t);
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-weight:' + cs.fontWeight + ';font-family:' + cs.fontFamily + ';font-size:11px';
      document.body.appendChild(probe);
      let maxW = 0;
      t.textContent.split(/\s+/).forEach(w => {
        probe.textContent = w;
        const wd = probe.getBoundingClientRect().width;
        if (wd > maxW) maxW = wd;
      });
      probe.remove();
      if (maxW > inner) t.style.fontSize = Math.max(6.5, Math.floor(11 * inner / maxW * 10) / 10) + 'px';
    });
    els.btnRewardOk.classList.remove('hidden');
  }

  renderCurrent();
  els.rewardOverlay.classList.remove('hidden');
}

function hideRewards() {
  els.rewardOverlay.classList.add('hidden');
  destroyLotties();
  if (state.active) renderWalk();          // вернулись к кольцам — свели счётчик
  if (pendingComplete) {
    // всё собрано — после награды показываем поздравление
    pendingComplete = false;
    els.completeOverlay.classList.remove('hidden');
  }
}

/* ---------------- коллекция ---------------- */

function packStats(key) {
  const cards = CARDS.filter(c => (c.pack || 'gorod') === key);
  const got = cards.filter(c => state.collection[c.id] > 0).length;
  return { total: cards.length, got };
}

function makeMiniCard(card) {
  const ownedCount = state.collection[card.id] || 0;
  const el = document.createElement('div');
  const isQ = isQuoteCard(card);
  const isP = isPostcard(card);
  el.className = 'mini-card' + (card.rarity === 'rare' ? ' rare' : '') +
                 (isP ? ' postcard' : '') + (isQ ? ' quote-mini' : '') + sceneClass(card);
  // открытка: фото-полоса + подпись «Город.Страна» + флаг
  // цитатная: фото с цитатой во всю карточку, названия нет
  el.innerHTML = `<div class="mini-scene"></div>` +
    (isP ? `<div class="mini-cap">${postcardTitleHtml(card)}</div>` :
           (isQ ? '' : `<div>${card.name}</div>`)) +
    `<small class="mini-no">${cardNoText(card)}</small>`;
  const scene = el.querySelector('.mini-scene');
  if (isQ) {
    mountQuoteScene(scene, card);
  } else if (card.thumb) {
    // в сетке галереи анимации не играют: статичный кадр (движение — в большой карточке)
    scene.innerHTML = `<img src="${card.thumb}" alt="" loading="lazy" decoding="async">`;
  } else if (isLottieCard(card)) {
    // запасной вариант — застывший Lottie (превью не готово)
    const box = document.createElement('div');
    box.className = 'lottie-scene';
    scene.appendChild(box);
    const inst = makeLottie(box, card.img);
    try { inst.goToAndStop(Math.floor(Math.random() * 60), true); } catch (e) {}
  } else {
    scene.innerHTML = `<img src="${card.img}" alt="" loading="lazy" decoding="async">`;
  }
  if (ownedCount > 1) {
    const badge = document.createElement('span');
    badge.className = 'mini-count';
    badge.textContent = '×' + ownedCount;
    el.appendChild(badge);
  }
  el.addEventListener('click', () => {
    els.collection.classList.add('hidden');
    showCard(card, true);
  });
  return el;
}

/** Экран 1: список коллекций (паков). */
function renderCollection() {
  const got = CARDS.filter(c => state.collection[c.id] > 0).length;
  els.collectionTitle.textContent = 'Коллекция';
  els.collectionProgress.textContent = `Собрано ${got} из ${CARDS.length}`;
  els.btnCollectionBack.classList.add('hidden');
  els.btnBackup.classList.remove('hidden');
  els.btnRestore.classList.remove('hidden');
  els.btnTest.classList.remove('hidden');
  setTestMode(TEST_MODE);               // подсветка 🧪 по текущему состоянию
  els.packView.classList.add('hidden');
  els.packsList.classList.remove('hidden');
  openPackKey = null;
  els.packsList.innerHTML = '';

  /* Лента «Последние собранные» (v0.106): карточки со свежим collectedAt
     за 48 ч, независимо от пака. Рисуем до плиток паков. Тап по карточке —
     стандартный клик makeMiniCard (большой оверлей); galleryList = лента,
     поэтому листание влево-вправо идёт по самой ленте. */
  let recentShown = [];
  if (SHOW_RECENT) {
    const now = Date.now();
    recentShown = Object.keys(state.collectedAt)
      .filter(id => state.collection[id] > 0 && CARD_BY_ID[id] &&
                    now - (state.collectedAt[id] || 0) <= RECENT_WINDOW)
      .sort((a, b) => (state.collectedAt[b] || 0) - (state.collectedAt[a] || 0))
      .slice(0, RECENT_MAX)
      .map(id => CARD_BY_ID[id]);
    if (recentShown.length) {
      galleryList = recentShown;      // листание в оверлее — по ленте
      const sec = document.createElement('div');
      sec.className = 'recent-col';
      sec.innerHTML = '<h3 class="recent-title">Последние собранные</h3>';
      const row = document.createElement('div');
      row.className = 'recent-row';
      recentShown.forEach(c => row.appendChild(makeMiniCard(c)));
      sec.appendChild(row);
      els.packsList.appendChild(sec);
    }
  }

  PACKS.forEach(p => {
    const s = packStats(p.key);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'pack-tile';
    tile.dataset.pack = p.key;
    tile.innerHTML =
      '<span class="pack-tile-back card-back" data-pack="' + p.key + '">' +
        '<span class="card-back-inner"><span class="card-back-mark"></span></span>' +
      '</span>' +
      '<span class="pack-tile-info">' +
        (p.brand ? '<small class="pack-brand">' + escHtml(p.brand) + '</small>' : '') +
        '<b>' + escHtml(p.title) + '</b>' +
        '<small>Собрано ' + s.got + ' из ' + s.total + '</small></span>' +
      '<span class="pack-tile-arrow" aria-hidden="true">›</span>';
    tile.addEventListener('click', () => openPack(p.key));
    els.packsList.appendChild(tile);
  });

  els.collection.scrollTop = 0;
}

/** Экран 2: собранные карточки одной коллекции. */
function openPack(key) {
  const info = PACK_BY_KEY[key];
  if (!info) return;

  const s = packStats(key);
  // у паков «Мотиваторы» — надзаголовок-бренд мелко над названием пака
  if (info.brand) {
    els.collectionTitle.innerHTML =
      '<small class="coll-brand">' + escHtml(info.brand) + '</small>' + escHtml(info.title);
  } else {
    els.collectionTitle.textContent = info.title;
  }
  els.collectionProgress.textContent = `Собрано ${s.got} из ${s.total}`;
  // пакам «Мотиваторы» (info.brand) — 2 карточки в ряд, крупнее и читаемее
  els.collectionGrid.classList.toggle('grid--2col', !!info.brand);
  // пакам-открыткам («Турист») — альбом: 1 колонка, полосы во всю ширину
  els.collectionGrid.classList.toggle('grid--1col',
    CARDS.some(c => (c.pack || 'gorod') === key && isPostcard(c)));
  els.btnCollectionBack.classList.remove('hidden');
  els.btnBackup.classList.add('hidden');
  els.btnRestore.classList.add('hidden');
  els.btnTest.classList.add('hidden');
  openPackKey = key;
  els.packsList.classList.add('hidden');
  els.packView.classList.remove('hidden');
  els.collectionGrid.innerHTML = '';

  // state.order хранит порядок получения. Показываем наоборот:
  // последняя выпавшая карточка — первой в верхнем ряду.
  const order = state.order
    .filter(id => CARD_BY_ID[id] && state.collection[id] > 0 &&
                  (CARD_BY_ID[id].pack || 'gorod') === key)
    .reverse();

  // список для листания влево-вправо в большом оверлее
  galleryList = order.map(id => CARD_BY_ID[id]);

  if (!order.length) {
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = 'Пока пусто. Выйди за круг — первая карточка твоя.';
    els.collectionGrid.appendChild(p);
  } else {
    order.forEach(id => els.collectionGrid.appendChild(makeMiniCard(CARD_BY_ID[id])));
  }

  els.collection.scrollTop = 0;
}

function renderStats() {
  els.statCards.textContent = Object.values(state.collection).reduce((a, b) => a + b, 0);
  els.statWalks.textContent = state.walks;
}

/* ---------------- бэкап / восстановление прогресса ---------------- */

/** Экспорт прогресса: JSON-файл через нативный шаринг (выбрать контакт/чат/Файлы)
    или, если шаринг файлов недоступен, обычное скачивание. */
function doBackup() {
  const exportState = Object.assign({}, state);   // копия: текущую не трогаем
  delete exportState.active;      // незавершённая прогулка в бэкап не едет
  const payload = {
    app: 'walk-cards',
    v: 1,
    exported: new Date().toISOString(),
    state: exportState
  };
  const str = JSON.stringify(payload);
  const name = 'walk_cards_backup_' + new Date().toISOString().slice(0, 10) + '.json';
  const file = new File([str], name, { type: 'application/json' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: 'Гуляю-собираю — бэкап прогресса' })
      .catch(() => {});           // отмена шаринга пользователем — не ошибка
  } else {
    const url = URL.createObjectURL(new Blob([str], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

/** Импорт: читает JSON-файл (свой формат с обёрткой {app,...,state} или сырой
    localStorage-JSON), после подтверждения полностью заменяет прогресс. */
function doRestore(file) {
  if (!file) return;
  const read = file.text ? file.text()
    : new Response(file).text();                  // старые браузеры без Blob.text()
  read.then(txt => {
    let data = JSON.parse(txt);                   // упавший JSON — в catch ниже
    if (data && typeof data === 'object' && data.app === 'walk-cards' && data.state) {
      data = data.state;                          // наш формат с обёрткой
    }
    const okShape = data && typeof data === 'object' &&
      typeof data.collection === 'object' && data.collection !== null &&
      !Array.isArray(data.collection);
    if (!okShape) throw new Error('shape');

    if (!confirm('Заменить весь прогресс на этом телефоне прогрессом из файла? ' +
                 'Текущая коллекция, прогулки и подарки будут утеряны.')) {
      return;
    }
    // заменяем целиком: в бэкапе нет ключей — берутся дефолтные, не старые
    state = Object.assign({
      collection: {},
      order: [],
      collectedAt: {},
      giftsAccepted: [],
      giftNotes: {},
      walks: 0,
      cardsToday: 0,
      day: '',
      active: null,
      aim: null
    }, data);
    state.active = null;            // прогулка с другого телефона не продолжится
    sanitizeState();
    save();
    renderStats();
    renderCollection();             // импорт доступен только в списке паков
    const got = CARDS.filter(c => state.collection[c.id] > 0).length;
    alert('Прогресс восстановлен: ' + got + ' карточек, ' + state.walks + ' прогулок.');
  })
    .catch(() => alert('Не удалось восстановить: файл не похож на бэкап «Гуляю-собираю».'));
}

/* ---------------- режим сбора «Что собираем?» ---------------- */

function aimModeInfo(key) {
  return CFG.AIM_MODES.find(m => m.key === key) || CFG.AIM_MODES[0];
}

// платный режим пока не продаётся — разблокировки нет; когда появится промо-код,
// проверка добавится только здесь
function aimUnlocked(key) {
  return !aimModeInfo(key).paid;
}

// цель для pickRewards: null («Случайно») или { packs: [пак на каждый слот] }
// слотов 1..3: ×1 — один слот из пака; в ×3 тапы плодят копии одного пака,
// а можно набрать до трёх разных паков — по слоту каждому
function aimForReward() {
  const a = state.aim;
  if (!a || !aimUnlocked(a.mode)) return null;
  const packs = (a.slots || []).filter(pk => PACK_BY_KEY[pk]);
  if (!packs.length) return null;
  return { packs };
}

// текст чипа на главном экране
function aimChipText() {
  const a = state.aim;
  if (!a) return 'Случайно';
  const uniq = [...new Set((a.slots || []).filter(pk => PACK_BY_KEY[pk]))];
  if (!uniq.length) return 'Случайно';
  // в ×3 показываем реальный множитель слотов, а не общее имя режима
  const label = a.mode === 'x3' ? 'Выбор ×' + (a.slots || []).length : aimModeInfo(a.mode).label;
  const allCollected = uniq.every(pk => { const s = packStats(pk); return s.got >= s.total; });
  if (allCollected) return label + ' · собран';
  const names = uniq.map(pk => PACK_BY_KEY[pk].title);
  const tail = uniq.length === 1 ? ' · ' + names[0]
    : ' · ' + names.slice(0, 2).join(' + ') + (uniq.length > 2 ? ' +1' : '');
  return label + tail;
}

function updateAimChip() {
  els.btnAim.textContent = aimChipText();
  els.btnAim.classList.remove('hidden');
}

// черновик выбора, пока оверлей открыт
let aimPick = null;

function openAimOverlay() {
  aimPick = { mode: state.aim ? state.aim.mode : 'random',
              slots: state.aim ? [...(state.aim.slots || [])] : [] };
  // сохранённые паки могли собраться — слоты без несобранных карточек выбрасываем;
  // не осталось ни одного — цель целиком сбрасывается в «Случайно»
  if (state.aim) {
    aimPick.slots = aimPick.slots.filter(pk => {
      const s = packStats(pk); return s.got < s.total;
    });
    if (!aimPick.slots.length) {
      state.aim = null;
      save();
      aimPick = { mode: 'random', slots: [] };
    }
  }
  renderAimModes();
  renderAimPacks();
  els.aimOverlay.classList.remove('hidden');
}

function renderAimModes() {
  els.aimModes.innerHTML = '';
  CFG.AIM_MODES.forEach(m => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = m.label;
    if (m.paid) btn.classList.add('locked');
    else if (aimPick.mode === m.key) btn.classList.add('selected');
    btn.addEventListener('click', () => {
      if (m.paid) {
        els.aimNote.textContent = m.label + ' — скоро, в платной версии.';
        return;
      }
      if (aimPick.mode === m.key) return;
      aimPick.mode = m.key;
      // «Случайно» — слотов нет; в ×1 хватает одного (лишние обрезаем)
      aimPick.slots = m.key === 'random' ? [] : (aimPick.slots || []).slice(0, 1);
      renderAimModes();
      renderAimPacks();
    });
    els.aimModes.appendChild(btn);
  });
  updateAimReady();
}

// список паков цели: только несобранные (в собранном паке карточек уже не добыть)
function renderAimPacks() {
  const need = aimPick.mode !== 'random';
  els.aimPacks.classList.toggle('hidden', !need);
  els.aimPacks.innerHTML = '';
  if (!need) { els.aimNote.textContent = aimRandomNote(); updateAimReady(); return; }

  const list = PACKS.filter(p => { const s = packStats(p.key); return s.got < s.total; });
  if (!list.length) {
    // собрано всё — цели нет, работает «Случайно» (дубли из любых карточек)
    aimPick = { mode: 'random', slots: [] };
    renderAimModes();
    els.aimNote.textContent = 'Все коллекции собраны — карточки падают из любых.';
    updateAimReady();
    return;
  }
  // выбранные паки, тем временем собравшиеся, из черновика выбрасываем
  aimPick.slots = (aimPick.slots || []).filter(pk => list.some(p => p.key === pk));
  const full = aimPick.slots.length >= 3;

  list.forEach(p => {
    const s = packStats(p.key);
    const copies = aimPick.slots.filter(pk => pk === p.key).length;
    const sel = copies > 0;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = sel ? 'selected' : '';
    // бейдж ×N = сколько слотов занято паком (в ×1 всегда ×1, в ×3 1..3)
    const mult = sel ? '<span class="aim-pack-mult">×' + copies + '</span>' : '';
    row.innerHTML =
      (p.brand ? '<small class="aim-pack-brand">' + escHtml(p.brand) + '</small>' : '') +
      '<b class="aim-pack-title">' + escHtml(p.title) + '</b>' + mult +
      '<span class="aim-pack-prog">Собрано ' + s.got + '/' + s.total + '</span>';
    row.addEventListener('click', () => {
      if (aimPick.mode === 'x1') {
        if (!sel) aimPick.slots = [p.key];        // тап по выбранному — выбор не сбрасывает
      } else {
        // ×3: тап по паку добавляет его слот (копии = тапы по одному паку ×1→×2→×3);
        // полный набор: тап по выбранному снимает его, по новому — подсказка
        if (sel) {
          if (aimPick.slots.length === copies) {
            // пак занимает все слоты: тапы плодят копии ×1→×2→×3, на ×3 — цикл в ×1
            if (copies < 3) aimPick.slots.push(p.key);
            else aimPick.slots = [p.key];
          } else if (full) {
            aimPick.slots = aimPick.slots.filter(pk => pk !== p.key);
          } else {
            aimPick.slots.push(p.key);
          }
        } else if (full) {
          els.aimNote.textContent =
            'Все 3 слота заняты — тапни по выбранному паку, чтобы освободить место.';
          updateAimReady();
          return;
        } else {
          aimPick.slots.push(p.key);
        }
      }
      renderAimPacks();
    });
    els.aimPacks.appendChild(row);
  });
  els.aimNote.textContent =
    aimPick.mode === 'x1'
      ? 'За прогулку: одна карточка из выбранного пака, остальные — как повезёт.'
      : 'Тапай по паку: ×1 — одна карточка из него, ×2 — две, ×3 — все три. ' +
        'Или выбери до трёх разных паков — по слоту каждому: первая карточка ' +
        'из первого, вторая из второго, третья из третьего. ' +
        'Кончился пак — его слот падает случайно.';
  updateAimReady();
}

function aimRandomNote() {
  return 'Карточки падают из любых несобранных паков.';
}

function updateAimReady() {
  els.btnAimOk.disabled = aimPick.mode !== 'random' && !(aimPick.slots || []).length;
}

function applyAim() {
  if (aimPick.mode === 'random' || !(aimPick.slots || []).length) state.aim = null;
  else state.aim = { mode: aimPick.mode, slots: [...aimPick.slots] };
  save();
  els.aimOverlay.classList.add('hidden');
  updateAimChip();
}

/* ---------------- экран прогулки: кольца ----------------
   Один экран на два состояния: покой (кольца пустые, кнопка «Вперед»)
   и прогулка (кольца наполняются метрами, кнопка «Забрать награду»).
   Карты больше нет — GPS работает в фоне и только копит метры. */

/** Готовые метки колец (SVG-элементы) — создаются один раз, дальше
    только меняется дуга (stroke-dashoffset) и классы. */
let ringEls = null;

function buildRings() {
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (name, attrs) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };
  els.ringsSvg.innerHTML = '';
  ringEls = [];
  for (let i = CFG.RING_MAX - 1; i >= 0; i--) {     // рисуем от внешнего к внутреннему
    const r = RING_RADII[i];
    const col = RING_COLORS[i % RING_COLORS.length];
    // серый контур = «цель», виден всегда
    const track = mk('circle', { cx: RING_C, cy: RING_C, r, fill: 'none',
                                 'stroke-width': 13, class: 'ring-track' });
    els.ringsSvg.appendChild(track);
    // цветная дуга прогресса; ringEls[i] = кольцо i (0 — внутреннее),
    // чтобы renderWalk совпадал с порядком массива, а не отрисовки
    const circ = 2 * Math.PI * r;
    const arc = mk('circle', { cx: RING_C, cy: RING_C, r, fill: 'none', stroke: col,
                               'stroke-width': 13, 'stroke-linecap': 'round',
                               'stroke-dasharray': circ, 'stroke-dashoffset': circ,
                               style: 'color:' + col,
                               transform: 'rotate(-90 ' + RING_C + ' ' + RING_C + ')' });
    els.ringsSvg.appendChild(arc);
    ringEls[i] = arc;
  }
}

/** Насколько колец набрано метрами и сколько из них ждут «Забрать». */
function ringCounts() {
  if (!state.active) return { full: 0, pending: 0 };
  const a = state.active;
  const full = Math.max(0, Math.min(CFG.RING_MAX, Math.floor(a.walked / CFG.RING_STEP)));
  const claimed = Math.max(0, Math.min(CFG.RING_MAX, a.claimed));
  return { full, pending: full - claimed };
}

/** Перерисовать весь экран (кольца, метки, кнопки). */
function renderWalk() {
  if (!ringEls) buildRings();
  const a = state.active;
  const walked = a ? Math.round(a.walked) : 0;
  const claimed = a ? a.claimed : 0;
  const { full, pending } = ringCounts();

  // дуги: у ещё не достигнутых колец дуга нулевая (только контур)
  for (let i = 0; i < ringEls.length; i++) {
    const ring = ringEls[i];              // i == 0 — внутреннее (250 м)
    const circ = 2 * Math.PI * RING_RADII[i];
    let cls = 'ring-arc', off = circ, extra = 'color:' + RING_COLORS[i];
    if (full >= i + 1) {
      if (i < claimed) {
        cls = 'ring-done'; off = 0;       // забранное — полное, мягкое свечение
      } else {
        cls = 'ring-pending'; off = 0;    // замкнуто, но не забрано — пульсирует
      }
    } else if (i === full && a) {
      // текущее: дуга = прогресс внутри кольца (от его нуля i*250 до (i+1)*250)
      const prog = (a.walked - i * CFG.RING_STEP) / CFG.RING_STEP;
      if (prog > 0.01) { cls = 'ring-cur'; off = circ * (1 - prog); }
    }
    ring.setAttribute('class', cls);
    ring.setAttribute('stroke-dashoffset', off);
    ring.setAttribute('style', extra);
  }

  // центральная метка и подсказка
  els.ringNum.innerHTML = (a ? walked : 0) + ' <small>м</small>';
  els.ringSub.classList.remove('ready');
  if (!a) {
    els.ringSub.textContent =
      'Тапни «Вперед» — гуляй и собирай карточки';
  } else if (pending > 0) {
    els.ringSub.textContent =
      (cardsLeftToday() <= 0
        ? 'замкнуто колец: ' + pending + ' — потолок дня ' + dailyLimit()
        : pending === 1 ? 'кольцо замкнуто — награда готова'
                        : 'замкнуто колец: ' + pending + ' — награда готова');
    els.ringSub.classList.add('ready');
  } else {
    const next = (full + 1) * CFG.RING_STEP;
    const need = Math.max(0, next - walked);
    els.ringSub.textContent = 'ещё ' + fmtDist(need) + ' до следующего кольца';
  }

  // ряды под кольцами
  els.rowWalked.textContent = fmtDist(walked);
  els.rowCards.textContent = claimed * CFG.RING_CARDS;
  if (els.rowCap) els.rowCap.textContent = dailyLimit();

  // лента дня: сколько колец забрано
  els.dayStrip.innerHTML = '';
  for (let i = 0; i < CFG.RING_MAX; i++) {
    const dot = document.createElement('i');
    dot.style.color = RING_COLORS[i];
    if (i < claimed) dot.classList.add('on');
    els.dayStrip.appendChild(dot);
  }

  /* чипы «🔥/🕑» удалены (v0.103): шапки экрана больше нет,
     собрано сегодня видно на плашке «Потолок дня — N» */

  // кнопки: «Вперед» (покой) или «Забрать»+«Закончить» (прогулка);
  // во время прогулки выбор сбора не нужен
  els.walkScreen.classList.toggle('walking', !!a);
  els.btnGo.classList.toggle('hidden', !!a);
  els.btnFinish.classList.toggle('hidden', !a);
  els.btnClaim.classList.toggle('hidden', !a);
  els.btnAim.classList.toggle('hidden', !!a);
  if (a) renderClaim(pending);
  if (!a && !me) {
    els.ringSub.textContent = 'Жду координаты GPS… включи геолокацию';
  }
}

/* Кнопка «Забрать награду»: тусклая с целью, яркая когда кольца замкнуты. */
function renderClaim(pending) {
  const btn = els.btnClaim;
  const left = cardsLeftToday();
  if (pending === 0) {
    btn.classList.remove('ready');
    btn.disabled = true;
    const next = (ringCounts().full + 1) * CFG.RING_STEP;
    btn.innerHTML = '<span class="dim">Кольцо не замкнуто · цель ' + fmtDist(next) + '</span>';
    return;
  }
  const n = Math.min(pending, Math.ceil(left / CFG.RING_CARDS)); // кольца, на которые хватает потолка
  if (left <= 0) {
    btn.classList.remove('ready');
    btn.disabled = true;
    btn.innerHTML = '<span class="dim">Потолок дня — ' + dailyLimit() +
      ' карточек · замкнуто колец: ' + pending + '</span>';
    return;
  }
  if (n === 0) {
    btn.classList.remove('ready');
    btn.disabled = true;
    btn.innerHTML = '<span class="dim">Дожди завтра — потолок дня ближе</span>';
    return;
  }
  btn.classList.add('ready');
  btn.disabled = false;
  if (n === 1) {
    btn.innerHTML = '<span>Забрать награду</span>' +
      '<span class="cards-ico"><i></i><i></i></span><span>3 карточки</span>';
  } else {
    btn.innerHTML = '<span>Забрать награду</span><span class="mult">×' + n + '</span>' +
      '<span>' + (n * CFG.RING_CARDS) + ' карточек</span>';
  }
}

function startWalk() {
  if (!me) {
    els.ringSub.textContent = 'Жду координаты GPS… включи геолокацию';
    return;
  }
  rollDay();
  state.active = {
    startedAt: Date.now(),
    start: { lat: me.lat, lng: me.lng },     // точка старта (для читера-фильтров не критична)
    walked: 0,                               // накопленные метры
    claimed: 0,                              // забрано колец
    prev: { lat: me.lat, lng: me.lng, t: Date.now() }  // прошлый замер (для скорости)
  };
  save();
  renderWalk();
  tick(true);
}

/* ---------------- копим метры по GPS ---------------- */

function tick(force) {
  const now = Date.now();
  if (!force && now - lastTick < CFG.TICK_MS) return;
  lastTick = now;
  if (!me) return;

  const a = state.active;
  if (!a) { if (!simulate) renderWalk(); return; }
  rollDay();

  if (!me.acc) me.acc = 999;
  const prev = a.prev || me;
  const dt = Math.max(0.5, (now - (prev.t || now)) / 1000);   // сек между замерами
  const step = haversine(prev, me);

  const accOk = me.acc <= CFG.ACC_MAX;
  const kmh = step / dt * 3.6;
  let added = 0;
  if (TEST_MODE || (accOk && kmh >= CFG.SPEED_MIN_MS * 3.6 && kmh <= CFG.SPEED_MAX_KMH)) {
    added = step;
    a.walked = Math.min(CFG.RING_MAX * CFG.RING_STEP, a.walked + step);
  }
  a.prev = { lat: me.lat, lng: me.lng, t: now };

  // кольцо замкнулось — «тук-тук» (iOS молчит, Android вибрирует)
  const { full } = ringCounts();
  const wasFull = Math.min(CFG.RING_MAX, Math.floor((a.walked - added) / CFG.RING_STEP));
  if (added > 0 && full > wasFull) {
    try { if (navigator.vibrate) navigator.vibrate([110, 100, 110]); } catch (e) {}
    flashRings();
  }

  save();
  renderWalk();
}

function flashRings() {
  const f = els.ringsFlash;
  if (!f) return;
  f.classList.remove('go');
  void f.offsetWidth;                 // перезапуск анимации
  f.classList.add('go');
}

/* ---------------- забрать награду кольца ---------------- */

function claimRings() {
  const a = state.active;
  if (!a) return;
  rollDay();
  const { pending } = ringCounts();
  const left = cardsLeftToday();
  const n = Math.min(pending, Math.ceil(left / CFG.RING_CARDS));
  if (n <= 0 || left <= 0) { renderWalk(); return; }
  const count = Math.min(left, n * CFG.RING_CARDS);   // сколько карточек реально капнет

  const wasComplete = CARDS.every(c => (state.collection[c.id] || 0) > 0);
  const cards = pickRewards('circle', 0, aimForReward(), count);   // с учётом «Выбор ×N»
  const collectedNow = Date.now();     // дата-время на рубашке — момент сбора
  cards.forEach(card => {
    state.collection[card.id] = (state.collection[card.id] || 0) + 1;
    state.collectedAt[card.id] = collectedNow;
    // последняя выпавшая карточка — всегда первая в галерее
    state.order = (state.order || []).filter(id => id !== card.id);
    state.order.push(card.id);
  });
  if (!wasComplete && CARDS.every(c => (state.collection[c.id] || 0) > 0)) {
    pendingComplete = true;
  }
  a.claimed = Math.min(CFG.RING_MAX, a.claimed + n);
  state.cardsToday = (state.cardsToday || 0) + cards.length;
  save();

  // «тук» + вспышка — кольцо перешло в «забранное»
  try { if (navigator.vibrate) navigator.vibrate([60, 60, 60]); } catch (e) {}
  renderWalk();
  renderStats();
  flashRings();
  showRewards(cards, 'Кольцо замкнуто!');
}

/* ---------------- закончить прогулку: сводка ---------------- */

function showSummary() {
  const a = state.active;
  if (!a) return;
  const { pending } = ringCounts();
  const km = (a.walked / 1000).toFixed(2).replace('.', ',');
  els.summaryKm.textContent = fmtDist(Math.round(a.walked)) + ' — ' + km + ' км';
  els.summaryCards.textContent = 'Забрано колец: ' + a.claimed + ' · карточек: ' +
    a.claimed * CFG.RING_CARDS;
  els.summaryLost.textContent = pending > 0
    ? 'Незабранных колец: ' + pending + ' — метры сгорят, тапни «Забрать награду» до выхода.'
    : '';
  els.summary.classList.remove('hidden');
}

function finishWalk() {
  state.walks += 1;
  state.active = null;
  save();
  renderStats();
  renderWalk();
  updateAimChip();
}

/* ---------------- симулятор ---------------- */

function simWalk(distM) {
  if (!me) me = { lat: CFG.DEFAULT_CENTER[0], lng: CFG.DEFAULT_CENTER[1], acc: 5 };
  simulate = true;
  if (!state.active) startWalk();
  const a = state.active;
  if (!a) return;
  a.walked = Math.min(CFG.RING_MAX * CFG.RING_STEP, a.walked + distM);
  save();
  renderWalk();
}

/* ---------------- подарок по ссылке ----------------

   Подарок дарится только ссылкой, никаких подарочных кодов.
   Внутри ссылка по-прежнему несёт код = «пак-номер-слово»
   (ЧУДИКИ-7-АИСТ): все карточки вшиты в cards.js на каждом телефоне,
   передаётся только номер. Получатель открывает ссылку — и подарок
   сразу в приложении (экран получателя ниже).
   Подарил — карточка ушла (collection -1, вплоть до нуля): пак с
   дыркой снова начинает выпадать, «заработай заново». */

const GIFT_WORD = {
  gorod:   { word: 'ЧУДИКИ', also: ['ГОРОД'] },
  lisa:    { word: 'ОСЕНЬ',  also: ['ЛИСА', 'ЛИСИЧКА'] },
  zima:    { word: 'ЗИМА',   also: ['ЗИМНИЙ'] },
  kot:     { word: 'КОТ',    also: ['КОШКА', 'КОТИК'] },
  flowers: { word: 'ЦВЕТЫ',  also: ['ЦВЕТ', 'БУКЕТ'] },
  /* Мотиваторы (мудрость) — СЛОВА НЕ УТВЕРЖДЕНЫ партнёром, предварительно */
  mudrost1:  { word: 'ПУТЬ',     also: ['ДОРОГА'] },
  mudrost2:  { word: 'ПОБЕДА',   also: ['ПОБЕДИ'] },
  mudrost3:  { word: 'МЕЧТА',    also: ['МЕЧТАЙ'] },
  mudrost4:  { word: 'ЦЕЛЬ',     also: ['УПОРСТВО'] },
  mudrost5:  { word: 'РАДОСТЬ',  also: ['СЧАСТЬЕ'] },
  mudrost6:  { word: 'МОЛОДЕЦ',  also: ['МОЛОДЦЫ'] },
  mudrost7:  { word: 'СЕЙЧАС',   also: ['МОМЕНТ'] },
  mudrost8:  { word: 'ТИШИНА',   also: ['ПОКОЙ'] },
  mudrost9:  { word: 'ЦЕННОСТЬ', also: ['ЦЕННОСТИ'] },
  mudrost10: { word: 'ДОБРОТА',  also: ['ДОБРО'] },
  /* Турист.Мир-1 (открытки) */
  turist:    { word: 'ТУРИСТ',   also: ['МИР'] }
};
const GIFT_CHECK = ['АИСТ', 'БОБР', 'ВОЛК', 'ГНОМ', 'ДЫНЯ', 'ЕРШ'];

const giftPackCards = key => CARDS.filter(c => (c.pack || 'gorod') === key);

/** Код карточки: пак-номер-контрольное слово. */
function encodeGiftCode(card) {
  const key = card.pack || 'gorod';
  const n = giftPackCards(key).indexOf(card) + 1;
  return GIFT_WORD[key].word + '-' + n + '-' + GIFT_CHECK[(CARDS.indexOf(card) + n) % 6];
}

/** Разбор кода: латинские двойники -> кириллица, номера и слова по отдельности. */
function decodeGiftCode(raw) {
  let s = String(raw || '').toUpperCase();
  const lat = { A: 'А', B: 'В', C: 'С', E: 'Е', H: 'Н', K: 'К', M: 'М',
                O: 'О', P: 'Р', T: 'Т', X: 'Х' };
  s = s.replace(/[ABCEHKMOPTX]/g, ch => lat[ch]);
  const words = [], nums = [];
  (s.match(/[А-ЯЁ]+|\d+/g) || []).forEach(t => {
    if (/^\d+$/.test(t)) nums.push(parseInt(t, 10)); else words.push(t);
  });
  if (!words.length || !nums.length)
    return { error: 'Не похоже на код. Спроси у друга ещё раз.' };
  if (words.length < 2)
    return { error: 'Добавь контрольное слово в конце — например: ЧУДИКИ-7-АИСТ.' };
  const key = Object.keys(GIFT_WORD).find(k =>
    GIFT_WORD[k].word === words[0] || GIFT_WORD[k].also.includes(words[0]));
  if (!key)
    return { error: 'Не знаю коллекцию «' + words[0] + '». Проверь первое слово.' };
  const n = nums[0];
  const inPack = giftPackCards(key);
  if (n < 1 || n > inPack.length)
    return { error: 'Такого номера нет в коллекции. Проверь код.' };
  const card = inPack[n - 1];
  const check = GIFT_CHECK[(CARDS.indexOf(card) + n) % 6];
  if (words[1] !== check)
    return { error: 'Код не сходится — проверь номер и слово.' };
  return { card };
}

let giftCard = null;   // карточка, которую уже подарили (ссылка ещё не отправлена)
let giftCodeStr = '';  // её внутренний код для ссылки

/** Надпись на рубашке: пробелы схлопнуть, не длиннее 60 знаков. */
const normalizeNote = raw => String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 60);

/** Показать/убрать надпись на рубашке одного из больших оверлеев. */
function setCardBackNote(innerEl, noteEl, text) {
  noteEl.textContent = text || '';
  noteEl.classList.toggle('hidden', !text);
  innerEl.classList.toggle('has-note', !!text);
}

function showGiftView(v) {
  els.giftConfirmView.classList.toggle('hidden', v !== 'confirm');
  els.giftShareView.classList.toggle('hidden', v !== 'share');
  els.giftOverlay.classList.remove('hidden');
}

function openGiftConfirm(card) {
  giftCard = null;
  els.giftCardname.textContent = '«' + card.name + '»';
  els.giftNote.value = '';          // чистое поле под новый подарок
  els.giftMsg.textContent = '';
  showGiftView('confirm');
}

/** Подарил = расстался: счётчик -1, при нуле карточка уходит и из галереи. */
function doGift(card) {
  const n = state.collection[card.id] || 0;
  if (n <= 1) {
    delete state.collection[card.id];
    state.order = (state.order || []).filter(id => id !== card.id);
  } else {
    state.collection[card.id] = n - 1;
  }
  save();
  giftCard = card;
  giftCodeStr = encodeGiftCode(card);
  els.giftCodeName.textContent = '«' + card.name + '»';
  els.giftMsg.textContent = '';
  showGiftView('share');
  try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {}
}

/** Закрыть обмен. Если карточка подарена — вернуть юзера в обновлённую галерею. */
function closeGift() {
  els.giftOverlay.classList.add('hidden');
  if (!giftCard) return;
  giftCard = null;
  els.cardOverlay.classList.add('hidden');
  currentCard = null;
  cardFromGallery = false;
  els.collection.classList.remove('hidden');
  if (openPackKey) openPack(openPackKey); else renderCollection();
  renderStats();
}

/** Ссылка-подарок: код + (если написана) надпись для рубашки получателя. */
function giftCardLink(code) {
  let link = location.origin + location.pathname + '?gift=' + encodeURIComponent(code);
  const note = normalizeNote(els.giftNote.value);
  if (note) link += '&msg=' + encodeURIComponent(note);
  return link;
}

function copyGiftLinkFallback(link) {
  const done = () => {
    els.btnGiftShare.textContent = 'Ссылка скопирована ✓';
    setTimeout(() => {
      els.btnGiftShare.textContent = 'Поделиться';
      closeGift();
    }, 1600);
  };
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = link;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    ta.remove();
  };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(link).then(done).catch(fallback);
  else fallback();
}

/** Поделиться подарком: нативное меню отправки, без него — копия ссылки. */
function giftShare() {
  if (!giftCard) return;
  const link = giftCardLink(giftCodeStr);
  const note = normalizeNote(els.giftNote.value);
  if (navigator.share) {
    navigator.share({
      title: 'Гуляю-собираю — подарок!',
      text: 'Дарю тебе «' + giftCard.name + '»!' + (note ? ' ' + note : ''),
      url: link
    }).then(() => closeGift()).catch(() => {});
  } else {
    copyGiftLinkFallback(link);
  }
}

/* ---------------- подарок по ссылке (экран получателя) ----------

   Ссылка вида ...?gift=КОД&from=ИМЯ открывает красивый экран:
   карточка рубашкой вверх → тап переворачивает, цветок оживает →
   ещё тап открывает анимацию во весь экран (момент «как в телеграме»).
   «Забрать» кладёт карточку в коллекцию получателя — на его телефоне.
   Геолокация у получателя не спрашивается и карты в его сценарии нет. */

let giftMode = false;     // открыты по подарочной ссылке — гостю GPS не нужен
let geoStarted = false;
let fgCard = null;        // карточка в подарке получателя
let fgMsg = '';           // надпись на рубашке из ссылки (&msg=...)
let gsLottie = null;      // анимация на полноэкранном «раскрытии»

function openGiftScreen(code) {
  const res = decodeGiftCode(code);
  if (res.error || !res.card) {
    // код из ссылки не читается — ручного ввода кодов больше нет:
    // открываем обычное приложение без параметров, подарок придёт новой ссылкой
    location.replace(location.pathname);
    return;
  }
  fgCard = res.card;
  els.fgTitle.textContent = 'Тебе подарок 🎁';
  const from = new URLSearchParams(location.search).get('from');
  // подпись только когда есть имя дарителя; без него — ничего
  els.fgSub.textContent = from ? 'Подарок от: ' + from : '';
  els.fgSub.classList.toggle('hidden', !from);
  els.fgFront.dataset.pack = fgCard.pack || 'flowers';
  // открытка «Турист»: горизонтальная оболочка и подпись «Город.Страна» + флаг
  const isP = isPostcard(fgCard);
  els.fgShell.classList.toggle('postcard', isP);
  els.fgFront.classList.toggle('postcard', isP);
  els.fgFront.classList.toggle('quote-face', isQuoteCard(fgCard));
  els.fgName.classList.toggle('hidden', isQuoteCard(fgCard));
  els.fgFront.classList.toggle('pink-scene', fgCard.scene === 'pink');
  els.fgFront.classList.toggle('pink2-scene', fgCard.scene === 'pink2');
  els.fgBack.dataset.pack = fgCard.pack || 'flowers';
  fgMsg = normalizeNote(new URLSearchParams(location.search).get('msg'));
  setCardBackNote(els.fgBackInner, els.fgNote, fgMsg);
  els.fgNo.textContent = cardNoText(fgCard);
  if (isP) els.fgName.innerHTML = postcardTitleHtml(fgCard);
  else els.fgName.textContent = fgCard.name;
  els.fgDesc.textContent = fgCard.desc || '';
  els.fgDesc.classList.toggle('hidden', !fgCard.desc);
  els.fgRarity.textContent = fgCard.rarity === 'rare' ? '★ редкая' : 'обычная';
  destroyLottieIn(els.fgScene);
  els.fgScene.innerHTML = '';
  els.fgInner.classList.add('flipped');          // стартуем с рубашки
  const canonical = encodeGiftCode(fgCard);
  const already = state.giftsAccepted.includes(canonical) && (state.collection[fgCard.id] || 0) > 0;
  els.btnFgTake.textContent = already ? 'Уже в твоей коллекции ✓' : 'Забрать';
  els.btnFgTake.classList.add('hidden');
  els.fgHint.textContent = 'Тапни по карточке — она распакуется';
  els.flowerGift.classList.remove('hidden');
}

/** Тап по подарочной карточке: рубашка ↔ лицо — как у обычной карты. */
function fgTap() {
  if (!fgCard) return;
  if (els.fgInner.classList.contains('flipped')) {
    // рубашка ушла — лицом
    els.fgInner.classList.remove('flipped');
    fillScene(els.fgScene, fgCard);              // цветок ожил
    try { if (navigator.vibrate) navigator.vibrate(50); } catch (e) {}
    els.btnFgTake.classList.remove('hidden');
    els.fgHint.textContent = 'Тапни ещё раз — вернётся рубашка';
  } else {
    // лицом ушла — вернулась рубашка
    els.fgInner.classList.add('flipped');
    destroyLottieIn(els.fgScene);                // цветок уснул за рубашкой
    els.fgHint.textContent = 'Тапни по карточке — она распакуется';
  }
}

function fgCloseStage() {
  els.giftStage.classList.add('hidden');
  els.gsHolder.innerHTML = '';
  if (gsLottie) { try { gsLottie.destroy(); } catch (e) {} gsLottie = null; }
}

/** Получатель забрал подарок: карточка в его коллекцию его же телефона. */
function fgAccept() {
  if (!fgCard) return;
  const canonical = encodeGiftCode(fgCard);
  if (!state.giftsAccepted.includes(canonical)) {
    state.collection[fgCard.id] = (state.collection[fgCard.id] || 0) + 1;
    state.collectedAt[fgCard.id] = Date.now();   // на рубашке — момент получения подарка
    state.order = (state.order || []).filter(id => id !== fgCard.id);
    state.order.push(fgCard.id);
    state.giftsAccepted.push(canonical);
  }
  // надпись сохраняем даже для «Уже в твоей коллекции» — она могла приехать в ссылке
  if (fgMsg) {
    state.giftNotes[canonical] = fgMsg;
    save();
  }
  renderStats();
  try { if (navigator.vibrate) navigator.vibrate([90, 80, 90]); } catch (e) {}
  els.flowerGift.classList.add('hidden');
  destroyLottieIn(els.fgScene);
  fgCloseStage();
  fgCard = null;
  // показать её букет: коллекция, пак «Цветы»
  renderCollection();
  openPack('flowers');
  els.collection.classList.remove('hidden');
  if (!geoStarted) startGeo();    // если останется гулять — спросят гео тут, а не при входе
}

/* ---------------- заставка ----------------

   Две заставки:
   v2 (#splash2) — новая «тропа рисуется» (по умолчанию);
   v1 (#splash) — прежняя, включается ?splash=1 или localStorage wc_splash=1
   (откат без потери кода). После испытаний удаляем ненужную. */

function initSplash() {
  const flag = new URLSearchParams(location.search).get('splash')
    || localStorage.getItem('wc_splash') || '2';
  const old = $('splash'), neo = $('splash2');
  const s = (flag === '1') ? old : neo;
  // неиспользуемый вариант убираем из DOM сразу
  if (old && old !== s) old.remove();
  if (neo && neo !== s) neo.remove();
  if (!s) return;
  const dur = (s === neo) ? 2500 : 2450;
  const debug = location.search.includes('debug') || localStorage.getItem('wc_debug') === '1';
  if (debug) { s.remove(); return; }
  // ?freeze — заставка стоит, пока её не тапнут (отладка анимации)
  const freeze = location.search.includes('freeze');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let faded = false;
  const skip = () => {
    if (faded) return;
    faded = true;
    s.classList.add('splash-done');
    setTimeout(() => { if (s.parentNode) s.remove(); }, 520);
  };
  s.addEventListener('click', skip);
  if (!freeze) {
    setTimeout(skip, reduce ? 400 : dur);
    // страховка: даже если что-то пошло не так, заставка исчезнет
    setTimeout(() => { if (s.parentNode) s.remove(); }, dur + 950);
  }
}

/* ---------------- запуск ---------------- */

function bindUi() {
  els.btnGo.addEventListener('click', startWalk);

  // «Что собираем?»: чип открывает оверлей, «Готово» сохраняет выбор
  els.btnAim.addEventListener('click', openAimOverlay);
  els.btnAimOk.addEventListener('click', applyAim);

  // прогулка: «Закончить» → сводка; из сводки — выйти или продолжить
  els.btnFinish.addEventListener('click', showSummary);
  els.btnSummaryOk.addEventListener('click', () => {
    els.summary.classList.add('hidden');
    finishWalk();
  });
  els.btnSummaryCont.addEventListener('click', () => els.summary.classList.add('hidden'));
  els.btnClaim.addEventListener('click', claimRings);

  els.cardInner.addEventListener('click', () => els.cardInner.classList.toggle('flipped'));
  els.btnCardOk.addEventListener('click', hideCard);

  // листание большой карточки свайпом влево-вправо (из галереи)
  let swipeX = null, swipeY = null;
  els.cardOverlay.addEventListener('touchstart', e => {
    const t = e.changedTouches[0];
    swipeX = t.clientX; swipeY = t.clientY;
  }, { passive: true });
  els.cardOverlay.addEventListener('touchend', e => {
    if (swipeX === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - swipeX, dy = t.clientY - swipeY;
    swipeX = null;
    if (!cardFromGallery) return;
    // короткий или вертикальный жест не считается: это тап или скролл
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    swipeGallery(dx < 0 ? 1 : -1);   // влево — следующая, вправо — предыдущая
  });
  // то же с клавиатуры, чтобы проверять на компе
  document.addEventListener('keydown', e => {
    if (els.cardOverlay.classList.contains('hidden') || !cardFromGallery) return;
    if (e.key === 'ArrowRight') swipeGallery(1);
    if (e.key === 'ArrowLeft') swipeGallery(-1);
  });
  els.btnRewardOk.addEventListener('click', hideRewards);

  els.btnCollection.addEventListener('click', () => {
    renderCollection();               // открываем со списка коллекций
    els.collection.classList.remove('hidden');
  });
  els.btnCollectionBack.addEventListener('click', renderCollection);
  els.btnCollectionClose.addEventListener('click', () => els.collection.classList.add('hidden'));
  // бэкап/восстановление прогресса
  els.btnBackup.addEventListener('click', doBackup);
  els.btnRestore.addEventListener('click', () => {
    els.restoreFile.value = '';   // чтобы повторно выбрать тот же файл
    els.restoreFile.click();
  });
  els.restoreFile.addEventListener('change', () => {
    doRestore(els.restoreFile.files && els.restoreFile.files[0]);
  });
  // тест-режим: тап по 🧪 в списке паков — лимиты дня и фильтры движения вкл/выкл
  els.btnTest.addEventListener('click', () => {
    setTestMode(!TEST_MODE);
    if (state.active) renderWalk();     // надписи о потолке обновить сразу
  });
  els.btnCompleteOk.addEventListener('click', () => els.completeOverlay.classList.add('hidden'));

  // подарок: подтверждение и отправка ссылкой
  els.btnCardGift.addEventListener('click', () => { if (currentCard) openGiftConfirm(currentCard); });
  els.btnGiftYes.addEventListener('click', () => { if (currentCard) doGift(currentCard); });
  els.btnGiftNo.addEventListener('click', closeGift);
  els.btnGiftShare.addEventListener('click', giftShare);

  // подарок по ссылке: экран получателя
  els.fgShell.addEventListener('click', fgTap);
  els.btnFgTake.addEventListener('click', fgAccept);
  els.btnGsBack.addEventListener('click', fgCloseStage);
  els.flowerGift.addEventListener('click', e => {
    // тап по фону экрана подарка не должен что-то ломать; закрывать нельзя —
    // подарок без «Забрать» не сохранится. Заглушка-перехватчик.
    if (e.target === els.flowerGift) e.stopPropagation();
  });
  // без нативного шаринга «Поделиться» просто копирует ссылку в буфер
  els.btnGiftShare.classList.remove('hidden');

  els.btnSim350.addEventListener('click', () => simWalk(350));
}

function init() {
  load();
  initSplash();
  bindUi();
  if (els.ringHint) els.ringHint.textContent =
    'За каждое кольцо ' + CFG.RING_STEP + ' м — получи ' + CFG.RING_CARDS + ' карточки';
  renderStats();
  renderWalk();                     // экран колец: покой или незавершённая прогулка

  // подарок пришёл ссылкой (?gift=ЦВЕТЫ-3-АИСТ&from=Коля) — экран получателя
  const giftParam = new URLSearchParams(location.search).get('gift');
  if (giftParam) {
    giftMode = true;
    openGiftScreen(giftParam);
  }

  // восстановить незавершённую прогулку
  if (state.active) {
    renderWalk();                   // незавершённая прогулка продолжается с накопленных метров
  } else if (!giftMode) {
    updateAimChip();   // чип «Что собираем?» виден на главном экране сразу
  }

  // отладка
  const debug = location.search.includes('debug') || localStorage.getItem('wc_debug') === '1';
  if (debug) {
    els.debug.classList.remove('hidden');
    if (!me) me = { lat: CFG.DEFAULT_CENTER[0], lng: CFG.DEFAULT_CENTER[1], acc: 5 };
  }

  // получатель подарка GPS не спрашивает — только после «Забрать»
  if (!giftMode) startGeo();

  // бейдж версии: на экране карты (левый нижний угол) и на заставке —
  // оба пишутся из одного BUILD (текст в index.html лишь начальный фолбэк)
  const mapBadge = document.createElement('div');
  mapBadge.id = 'build-badge';
  mapBadge.textContent = BUILD;
  document.body.appendChild(mapBadge);
  const spl = document.querySelector('.spl-ver');
  if (spl) spl.textContent = BUILD;

  if ('serviceWorker' in navigator) {
    // updateViaCache: 'none' — браузер проверяет sw.js всегда по сети,
    // минуя 10-минутный HTTP-кэш хостинга (без этого обновления шли
    // десятком перезапусков: пуш → 10 минут телефон тянет старый sw.js)
    navigator.serviceWorker
      .register('sw.js', { updateViaCache: 'none' }).catch(() => {});
    // когда обновлённый сервис-воркер перехватывает управление —
    // перезагружаемся один раз, новая версия живёт сразу
    if (navigator.serviceWorker.controller) {
      let swReloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (swReloaded) return;
        swReloaded = true;
        location.reload();
      });
    }
  }
}

init();
