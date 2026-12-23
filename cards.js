/* =========================================================
   Карточки «Гуляю-собираю»
   ---------------------------------------------------------
   Чтобы добавить нового чудика:
   1) положи его картинку в img/ (лучше SVG или WebP — лёгкие)
   2) добавь запись ниже; поле pack: 'gorod' | 'lisa' | 'zima' | 'kot'
   Идентификатор (id) должен быть уникальным.
   Поле desc необязательное: если его нет, карточка показывает
   только название и редкость.
   ========================================================= */

const CARDS = [
  /* --- ПАК 1: городской, рисунки SVG --- */
  {
    id: 'letopisets',
    name: 'Летописец двора',
    img: 'img/1_letopisets_dvora.svg',
    pack: 'gorod',
    rarity: 'common',
    desc: 'Записывает всё, что происходит во дворе с 1987 года.'
  },
  {
    id: 'smotritel',
    name: 'Ночной смотритель фонарей',
    img: 'img/2-nochnoy_smotritel_fonarey.svg',
    pack: 'gorod',
    rarity: 'common',
    desc: 'Знает, какой фонарь погаснет первым.'
  },
  {
    id: 'pirozhkov',
    name: 'Инспектор пирожков',
    img: 'img/3_inspektor_pirozhkov.svg',
    pack: 'gorod',
    rarity: 'common',
    desc: 'Проверяет начинку и следит за хрустом.'
  },

  /* --- редкие версии тех же персонажей (золотая рамка) --- */
  {
    id: 'letopisets-rare',
    name: 'Летописец двора',
    img: 'img/1_letopisets_dvora.svg',
    pack: 'gorod',
    rarity: 'rare',
    desc: 'Первый лист его летописи. Говорят, приносит удачу в поисках.'
  },
  {
    id: 'smotritel-rare',
    name: 'Ночной смотритель фонарей',
    img: 'img/2-nochnoy_smotritel_fonarey.svg',
    pack: 'gorod',
    rarity: 'rare',
    desc: 'Единственный, кто видел, как зажигается самый первый фонарь.'
  },
  {
    id: 'pirozhkov-rare',
    name: 'Инспектор пирожков',
    img: 'img/3_inspektor_pirozhkov.svg',
    pack: 'gorod',
    rarity: 'rare',
    desc: 'Золотой значок за безупречную проверку 10 000 пирожков.'
  },

  /* --- ПАК 2 «Лисичка.Осень»: рисунки иллюстратора (WebP),
         без описаний — только названия --- */
  {
    id: 'borovik',
    name: 'Боровик-молчун',
    img: 'img/lisa/01_borovik.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'shapka-lisichka',
    name: 'Шапка-лисичка',
    img: 'img/lisa/02_shapka_lisichka.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'lisa-ryaninushka',
    name: 'Лиса-рябинушка',
    img: 'img/lisa/03_lisa_ryaninushka.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'progulshchitsa',
    name: 'Прогульщица',
    img: 'img/lisa/04_progulshchitsa.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'zheludekhranitelnitsa',
    name: 'Жёлудехранительница',
    img: 'img/lisa/05_zheludekhranitelnitsa.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'kruzhka-dlya-dvoih',
    name: 'Кружка для двоих',
    img: 'img/lisa/06_kruzhka_dlya_dvoih.webp',
    pack: 'lisa',
    rarity: 'rare'
  },
  {
    id: 'tykolub',
    name: 'Тыколюб',
    img: 'img/lisa/07_tykolub.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'sbortsitca-nalivnyh',
    name: 'Сборщица наливных',
    img: 'img/lisa/08_sbortsitca_nalivnyh.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'hodoka-pod-goroshek',
    name: 'Ходока под горошек',
    img: 'img/lisa/09_hodoka_pod_goroshek.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'sviter-domik',
    name: 'Свитер-домик',
    img: 'img/lisa/10_sviter_domik.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'tykvenny-vsadnik',
    name: 'Тыквенный всадник',
    img: 'img/lisa/11_tykvenny_vsadnik.webp',
    pack: 'lisa',
    rarity: 'rare'
  },
  {
    id: 'zont-v-goroshek',
    name: 'Зонт в горошек',
    img: 'img/lisa/12_zont_v_goroshek.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'buketodarka',
    name: 'Букетодарка',
    img: 'img/lisa/13_buketodarka.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'chitatel-pod-pledom',
    name: 'Читатель под пледом',
    img: 'img/lisa/14_chitatel_pod_pledom.webp',
    pack: 'lisa',
    rarity: 'rare'
  },
  {
    id: 'fonarshchitsa-s-ryabinoi',
    name: 'Фонарщица с рябиной',
    img: 'img/lisa/15_fonarshchitsa_s_ryabinoi.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'gerbarii',
    name: 'Осенний гербарий',
    img: 'img/lisa/16_gerbarii.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'gurman-degustator',
    name: 'Гурман-дегустатор',
    img: 'img/lisa/17_gurman_degustator.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'sapogi-poprygunyi',
    name: 'Сапоги-попрыгуньи',
    img: 'img/lisa/18_sapogi_poprygunyi.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'kokon-so-vkusom',
    name: 'Кокон со вкусом',
    img: 'img/lisa/19_kokon_so_vkusom.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'luzheprohodets',
    name: 'Лужепроходец',
    img: 'img/lisa/20_luzheprohodets.webp',
    pack: 'lisa',
    rarity: 'rare'
  },
  {
    id: 'ryabinovyi-adres',
    name: 'Рябиновый адрес',
    img: 'img/lisa/21_ryabinovyi_adres.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'kudryavaya-tykva',
    name: 'Кудрявая тыква',
    img: 'img/lisa/22_kudryavaya_tykva.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'gribnaya-kurerka',
    name: 'Грибная курьерка',
    img: 'img/lisa/23_gribnaya_kurerka.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'sviter-obnimashka',
    name: 'Свитер-обнимашка',
    img: 'img/lisa/24_sviter_obnimashka.webp',
    pack: 'lisa',
    rarity: 'common'
  },
  {
    id: 'masteritsa',
    name: 'Мастерица-лисичка',
    img: 'img/lisa/25_masteritsa.webp',
    pack: 'lisa',
    rarity: 'rare'
  },

  /* --- ПАК 3 «Лис.Зима»: тот же герой-лис, мужские имена,
         без описаний — только названия --- */
  {
    id: 'elochny-naryadchik',
    name: 'Ёлочный нарядчик',
    img: 'img/zima/01_elochny_naryadchik.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'termos-sogrevatel',
    name: 'Термос-согреватель',
    img: 'img/zima/02_termos_sogrevatel.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'elochny-verholaz',
    name: 'Ёлочный верхолаз',
    img: 'img/zima/03_elochny_verholaz.webp',
    pack: 'zima',
    rarity: 'rare'
  },
  {
    id: 'pled-kokon',
    name: 'Плед-кокон',
    img: 'img/zima/04_pled_kokon.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'pervy-led',
    name: 'Первый лёд',
    img: 'img/zima/05_pervy_led.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'podarkonosets',
    name: 'Подарконосец',
    img: 'img/zima/06_podarkonosets.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'sharik-zateynik',
    name: 'Шарик-затейник',
    img: 'img/zima/07_sharik_zateynik.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'podarok-fonarik',
    name: 'Подарок-фонарик',
    img: 'img/zima/08_podarok_fonarik.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'elkonosets',
    name: 'Ёлконосец',
    img: 'img/zima/09_elkonosets.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'snegovikov-drug',
    name: 'Снеговиков друг',
    img: 'img/zima/10_snegovikov_drug.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'figurist-lis',
    name: 'Фигурист-лис',
    img: 'img/zima/11_figurist_lis.webp',
    pack: 'zima',
    rarity: 'rare'
  },
  {
    id: 'snegouborshchik',
    name: 'Снегоуборщик',
    img: 'img/zima/12_snegouborshchik.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'snezhny-kurier',
    name: 'Снежный курьер',
    img: 'img/zima/13_snezhny_kurier.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'chitatel-u-fonarya',
    name: 'Читатель у фонаря',
    img: 'img/zima/14_chitatel_u_fonarya.webp',
    pack: 'zima',
    rarity: 'rare'
  },
  {
    id: 'snezhny-plyasun',
    name: 'Снежный плясун',
    img: 'img/zima/15_snezhny_plyasun.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'pryanichny-stol',
    name: 'Пряничный стол',
    img: 'img/zima/16_pryanichny_stol.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'drovonos',
    name: 'Дровонос',
    img: 'img/zima/17_drovonos.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'hozyain-kresla',
    name: 'Хозяин кресла',
    img: 'img/zima/18_hozyain_kresla.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'drug-batarei',
    name: 'Друг батареи',
    img: 'img/zima/19_drug_batarei.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'lyzhnik-lis',
    name: 'Лыжник-лис',
    img: 'img/zima/20_lyzhnik_lis.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'lovets-snezhinok',
    name: 'Ловец снежинок',
    img: 'img/zima/21_lovets_snezhinok.webp',
    pack: 'zima',
    rarity: 'common'
  },
  {
    id: 'snezhny-angel',
    name: 'Снежный ангел',
    img: 'img/zima/22_snezhny_angel.webp',
    pack: 'zima',
    rarity: 'rare'
  },
  {
    id: 'nablyudatel-u-okna',
    name: 'Наблюдатель у окна',
    img: 'img/zima/23_nablyudatel_u_okna.webp',
    pack: 'zima',
    rarity: 'rare'
  },
  {
    id: 'passazhir-s-kakao',
    name: 'Пассажир с какао',
    img: 'img/zima/24_passazhir_s_kakao.webp',
    pack: 'zima',
    rarity: 'common'
  },

  /* --- ПАК 4 «Озорной кот»: домашний кот и его проделки,
         без описаний — только названия --- */
  {
    id: 'domashniy-abazhur',
    name: 'Домашний абажур',
    img: 'img/kot/01_domashniy_abazhur.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'razbivatel-servizov',
    name: 'Разбиватель сервизов',
    img: 'img/kot/02_razbivatel_servizov.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'kot-v-korobke',
    name: 'Хозяин коробки',
    img: 'img/kot/03_kot_v_korobke.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'shtornyy-pirat',
    name: 'Шторный пират',
    img: 'img/kot/04_shtornyy_pirat.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'inspektor-akvariuma',
    name: 'Инспектор аквариума',
    img: 'img/kot/05_inspektor_akvariuma.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'master-puhovyh-bur',
    name: 'Мастер пуховых бурь',
    img: 'img/kot/06_master_puhovyh_bur.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'schastlivyy-rybolov',
    name: 'Счастливый рыболов',
    img: 'img/kot/07_schastlivyy_rybolov.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'pobeditel-podushek',
    name: 'Победитель подушек',
    img: 'img/kot/08_pobeditel_podushek.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'gurman-iz-vedra',
    name: 'Гурман из ведра',
    img: 'img/kot/09_gurman_iz_vedra.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'mumiya-nevidimka',
    name: 'Мумия-невидимка',
    img: 'img/kot/10_mumiya_nevidimka.webp',
    pack: 'kot',
    rarity: 'rare'
  },
  {
    id: 'uznik-klubka',
    name: 'Узник клубка',
    img: 'img/kot/11_uznik_klubka.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'zhertva-banana',
    name: 'Жертва банана',
    img: 'img/kot/12_zhertva_banana.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'domashnyaya-girlyanda',
    name: 'Домашняя гирлянда',
    img: 'img/kot/13_domashnyaya_girlyanda.webp',
    pack: 'kot',
    rarity: 'rare'
  },
  {
    id: 'sadovnik-pod-gorshkom',
    name: 'Садовник под горшком',
    img: 'img/kot/14_sadovnik_pod_gorshkom.webp',
    pack: 'kot',
    rarity: 'common'
  },
  {
    id: 'korol-pylesosov',
    name: 'Король пылесосов',
    img: 'img/kot/15_korol_pylesosov.webp',
    pack: 'kot',
    rarity: 'rare'
  },
  {
    id: 'otpusk-v-tazu',
    name: 'Отпуск в тазу',
    img: 'img/kot/16_otpusk_v_tazu.webp',
    pack: 'kot',
    rarity: 'rare'
  },
  {
    id: 'banochnyy-perepoloh',
    name: 'Баночный переполох',
    img: 'img/kot/17_banochnyy_perepoloh.webp',
    pack: 'kot',
    rarity: 'common'
  },

  /* ПАК 5 «Цветы» — возвращён 2026-11-23 на новых фото-карточках (букеты).
     Старые анимационные (01–13) по-прежнему в C:\Users\ADMIN\Documents\ai_moi\
     walk_cards_flowers_anim\ (блок для возврата — cards_flowers_anim.js). */
  {
    id: 'pastelnyi-buket',
    name: 'Пастельный букет',
    img: 'img/flowers/14_pastel_buket.webp',
    pack: 'flowers',
    rarity: 'common'
  },
  {
    id: 'tyulpany-i-rozy',
    name: 'Тюльпаны и розы',
    img: 'img/flowers/15_tulips_roses.webp',
    pack: 'flowers',
    rarity: 'common'
  },
  {
    id: 'persikovyi-buket',
    name: 'Персиковый букет',
    img: 'img/flowers/16_peach_roses.webp',
    pack: 'flowers',
    rarity: 'rare'
  },
  {
    id: 'rozy-i-lilii',
    name: 'Розы и лилии',
    img: 'img/flowers/17_lilies_roses.webp',
    pack: 'flowers',
    rarity: 'rare'
  },
  {
    id: 'buket-s-kallami',
    name: 'Букет с каллами',
    img: 'img/flowers/18_buket_s_kallami.webp',
    pack: 'flowers',
    rarity: 'rare'
  },
  {
    id: 'buket-v-upakovke',
    name: 'Букет в упаковке',
    img: 'img/flowers/19_buket_v_upakovke.webp',
    pack: 'flowers',
    rarity: 'rare',
    scene: 'pink'
  },
  {
    id: 'buket-prazdnichny',
    name: 'Праздничный букет',
    img: 'img/flowers/20_buket_prazdnichny.webp',
    pack: 'flowers',
    rarity: 'rare',
    scene: 'pink2'
  },
  {
    id: 'liliy-belye',
    name: 'Белые лилии',
    img: 'img/flowers/21_liliy_belye.webp',
    pack: 'flowers',
    rarity: 'common'
  },
  {
    id: 'buket-georgin',
    name: 'Букет с георгинами',
    img: 'img/flowers/22_buket_georgin.webp',
    pack: 'flowers',
    rarity: 'common'
  },
  {
    id: 'buket-pastelnyi',
    name: 'Пастельный букет',
    img: 'img/flowers/23_buket_pastelnyi.webp',
    pack: 'flowers',
    rarity: 'rare',
    scene: 'pink2'
  },
  {
    id: 'buket-yarkiy',
    name: 'Яркий букет',
    img: 'img/flowers/24_buket_yarkiy.webp',
    pack: 'flowers',
    rarity: 'common'
  },

  /* --- ПАК «Турист.Мир-1»: открытки (горизонтальные карточки) ---
     Необычная форма: фото-окно 1.89 во всю ширину, подпись
     «Город.Страна» + флаг страны. Поля:
       thumb   — маленькое фото для сетки коллекции;
       country — страна (для подписи и флага);
       flag    — ключ флага из TURIST_FLAGS;
       no      — номер открытки внутри пака (1..24). */
  {
    id: 'turist-01', name: 'Дивеево', img: 'img/turist/01_diveevo.webp',
    thumb: 'img/turist/thumbs/01_diveevo.webp', pack: 'turist', rarity: 'common',
    country: 'Россия', flag: 'ru', no: 1,
    desc: 'Свято-Троицкий собор и Канавка: сюда идут тысячи паломников к Серафиму Саровскому.'
  },
  {
    id: 'turist-02', name: 'Москва', img: 'img/turist/02_moskva.webp',
    thumb: 'img/turist/thumbs/02_moskva.webp', pack: 'turist', rarity: 'rare',
    country: 'Россия', flag: 'ru', no: 2,
    desc: 'Собор Василия Блаженного и Спасская башня утром: город ещё спит, а Кремль уже проснулся.'
  },
  {
    id: 'turist-03', name: 'Санкт-Петербург', img: 'img/turist/03_peterburg.webp',
    thumb: 'img/turist/thumbs/03_peterburg.webp', pack: 'turist', rarity: 'common',
    country: 'Россия', flag: 'ru', no: 3,
    desc: 'Пётр на коне ведёт взглядом к Исаакию: рассветный час на Исаакиевской площади.'
  },
  {
    id: 'turist-04', name: 'Анталия', img: 'img/turist/04_antalya.webp',
    thumb: 'img/turist/thumbs/04_antalya.webp', pack: 'turist', rarity: 'common',
    country: 'Турция', flag: 'tr', no: 4,
    desc: 'Море, пальмы и горы Тавра одним взглядом: панорама города с высоты прогулочного холма.'
  },
  {
    id: 'turist-05', name: 'Голубая мечеть', img: 'img/turist/05_blue_mosque.webp',
    thumb: 'img/turist/thumbs/05_blue_mosque.webp', pack: 'turist', rarity: 'rare',
    country: 'Турция', flag: 'tr', no: 5,
    desc: 'Шесть минаретов и каскад куполов: мечеть Султанахмет над водами Босфора.'
  },
  {
    id: 'turist-06', name: 'Стамбул', img: 'img/turist/06_istanbul.webp',
    thumb: 'img/turist/thumbs/06_istanbul.webp', pack: 'turist', rarity: 'common',
    country: 'Турция', flag: 'tr', no: 6,
    desc: 'Мечеть Сулеймание на холме, паромы у причани: Золотой Рог встречает день.'
  },
  {
    id: 'turist-07', name: 'Каир', img: 'img/turist/07_cairo.webp',
    thumb: 'img/turist/thumbs/07_cairo.webp', pack: 'turist', rarity: 'common',
    country: 'Египет', flag: 'eg', no: 7,
    desc: 'Нил рассекает город надвое: мосты, Каирская башня и купола мечетей — всё с высоты, как на ладони.'
  },
  {
    id: 'turist-08', name: 'Пирамиды Гизы', img: 'img/turist/08_pyramids.webp',
    thumb: 'img/turist/thumbs/08_pyramids.webp', pack: 'turist', rarity: 'rare',
    country: 'Египет', flag: 'eg', no: 8,
    desc: 'Сфикс сторожит пирамиду Хеопса: единственное чудо света, дожившее до наших дней.'
  },
  {
    id: 'turist-09', name: 'Шарм-эль-Шейх', img: 'img/turist/09_sharm.webp',
    thumb: 'img/turist/thumbs/09_sharm.webp', pack: 'turist', rarity: 'common',
    country: 'Египет', flag: 'eg', no: 9,
    desc: 'Бирюза Красного моря, соломенные зонты и горы над бухтой: катера ждут, пока сплывут по ветру.'
  },
  {
    id: 'turist-10', name: 'Бангкок', img: 'img/turist/10_bangkok.webp',
    thumb: 'img/turist/thumbs/10_bangkok.webp', pack: 'turist', rarity: 'common',
    country: 'Таиланд', flag: 'th', no: 10,
    desc: 'Байок-Тауэр на краю, а внизу — развязка скоростных магистралей: город, который никогда не останавливается.'
  },
  {
    id: 'turist-11', name: 'Паттая', img: 'img/turist/11_pattaya.webp',
    thumb: 'img/turist/thumbs/11_pattaya.webp', pack: 'turist', rarity: 'common',
    country: 'Таиланд', flag: 'th', no: 11,
    desc: 'Сиамский залив, катера у причала и линия высоток за городом: курорт растянулся вдоль кромки воды.'
  },
  {
    id: 'turist-12', name: 'Храм рассвета', img: 'img/turist/12_wat_arun.webp',
    thumb: 'img/turist/thumbs/12_wat_arun.webp', pack: 'turist', rarity: 'rare',
    country: 'Таиланд', flag: 'th', no: 12,
    desc: 'Ват Арун — «Храм восходящего солнца»: золотой кхмерский пранг и четыре спутника на берегу Чаопхраи.'
  },
  {
    id: 'turist-13', name: 'Нячанг', img: 'img/turist/13_nyachang.webp',
    thumb: 'img/turist/thumbs/13_nyachang.webp', pack: 'turist', rarity: 'common',
    country: 'Вьетнам', flag: 'vn', no: 13,
    desc: 'Пляж тянется вдоль залива, город встал у подножия гор: курорт, выросший на глазах у моря.'
  },
  {
    id: 'turist-14', name: 'Халонг', img: 'img/turist/14_halong.webp',
    thumb: 'img/turist/thumbs/14_halong.webp', pack: 'turist', rarity: 'rare',
    country: 'Вьетнам', flag: 'vn', no: 14,
    desc: 'Зелёные карстовые скалы, лодки и деревни на воде: залив Халонг в последнем свете.'
  },
  {
    id: 'turist-15', name: 'Ханой', img: 'img/turist/15_hanoi.webp',
    thumb: 'img/turist/thumbs/15_hanoi.webp', pack: 'turist', rarity: 'common',
    country: 'Вьетнам', flag: 'vn', no: 15,
    desc: 'Красный мост над озером, город зажигает окна к ночи: Ханой на закате.'
  },
  {
    id: 'turist-16', name: 'Барселона', img: 'img/turist/16_barcelona.webp',
    thumb: 'img/turist/thumbs/16_barcelona.webp', pack: 'turist', rarity: 'common',
    country: 'Испания', flag: 'es', no: 16,
    desc: 'Черепица, шпили и море в одном кадре: город, который виден целиком — от горы до порта.'
  },
  {
    id: 'turist-17', name: 'Саграда Фамилиа', img: 'img/turist/17_sagrada.webp',
    thumb: 'img/turist/thumbs/17_sagrada.webp', pack: 'turist', rarity: 'rare',
    country: 'Испания', flag: 'es', no: 17,
    desc: 'Витражный лес застыл в камне: собор, который Гауди строил как живое.'
  },
  {
    id: 'turist-18', name: 'Ибица', img: 'img/turist/18_ibiza.webp',
    thumb: 'img/turist/thumbs/18_ibiza.webp', pack: 'turist', rarity: 'common',
    country: 'Испания', flag: 'es', no: 18,
    desc: 'Белые стены, черепичные крыши и лодки в бухте: старый город у самой кромки воды.'
  },
  {
    id: 'turist-19', name: 'Берлин', img: 'img/turist/19_berlin.webp',
    thumb: 'img/turist/thumbs/19_berlin.webp', pack: 'turist', rarity: 'common',
    country: 'Германия', flag: 'de', no: 19,
    desc: 'Шпиль телебашни над Шпрее: старые кварталы, купола и каменный мост в одном кадре.'
  },
  {
    id: 'turist-20', name: 'Гамбург', img: 'img/turist/20_hamburg.webp',
    thumb: 'img/turist/thumbs/20_hamburg.webp', pack: 'turist', rarity: 'common',
    country: 'Германия', flag: 'de', no: 20,
    desc: 'Кирпичные амбары, портовые краны и волнистая крыша концертного зала: город на воде.'
  },
  {
    id: 'turist-21', name: 'Нойшвайнштайн', img: 'img/turist/21_neuschwanstein.webp',
    thumb: 'img/turist/thumbs/21_neuschwanstein.webp', pack: 'turist', rarity: 'rare',
    country: 'Германия', flag: 'de', no: 21,
    desc: 'Замок короля Людвига II на скале над озером Альпзее — тот самый, что стал прототипом замка Disney.'
  },
  {
    id: 'turist-22', name: 'Лиссабон', img: 'img/turist/22_lisboa.webp',
    thumb: 'img/turist/thumbs/22_lisboa.webp', pack: 'turist', rarity: 'common',
    country: 'Португалия', flag: 'pt', no: 22,
    desc: 'Жёлтые аркады площади Терру ду Пау, купола старого города и Тежу внизу: Лиссабон с холма.'
  },
  {
    id: 'turist-23', name: 'Порту', img: 'img/turist/23_porto.webp',
    thumb: 'img/turist/thumbs/23_porto.webp', pack: 'turist', rarity: 'common',
    country: 'Португалия', flag: 'pt', no: 23,
    desc: 'Река Дору, цветные дома Рибейры и винные лодки на воде: старый город напротив нового.'
  },
  {
    id: 'turist-24', name: 'Дворец Пена', img: 'img/turist/24_pena.webp',
    thumb: 'img/turist/thumbs/24_pena.webp', pack: 'turist', rarity: 'rare',
    country: 'Португалия', flag: 'pt', no: 24,
    desc: 'Жёлтый дворец на скале над океаном: романтический замок XIX века — самый посещаемый в Португалии.'
  }
];

/* Флаги стран пака «Турист.Мир-1» — маленькие SVG 20x14.
   Эмодзи-флаги на Windows не рисуются, поэтому рисуем флаг вручную. */
const TURIST_FLAGS = {
  ru: '<rect width="20" height="14" fill="#fff"/><rect y="4.67" width="20" height="4.66" fill="#0039A6"/><rect y="9.33" width="20" height="4.67" fill="#D52B1E"/>',
  tr: '<rect width="20" height="14" fill="#E30A17"/><circle cx="8.2" cy="7" r="3.2" fill="#fff"/><circle cx="9.3" cy="7" r="2.56" fill="#E30A17"/><polygon fill="#fff" points="13,5.4 13.38,6.48 14.52,6.51 13.61,7.2 13.94,8.29 13,7.64 12.06,8.29 12.39,7.2 11.48,6.51 12.62,6.48"/>',
  eg: '<rect width="20" height="14" fill="#CE1126"/><rect y="4.67" width="20" height="4.66" fill="#fff"/><rect y="9.33" width="20" height="4.67" fill="#000"/><path fill="#C09300" d="M10 5.6c.42 0 .74.26.86.6.32-.2.7-.24 1.04-.12-.28.18-.48.44-.56.74.4-.1.8-.04 1.14.16-.36.1-.66.32-.86.6.18.08.33.24.42.44-.42-.06-.8-.02-1.14.16-.12.24-.4.4-.86.4s-.74-.16-.86-.4c-.34-.18-.72-.22-1.14-.16.09-.2.24-.36.42-.44-.2-.28-.5-.5-.86-.6.34-.2.74-.26 1.14-.16-.08-.3-.28-.56-.56-.74.34-.12.72-.08 1.04.12.12-.34.44-.6.86-.6z"/>',
  th: '<rect width="20" height="14" fill="#A51931"/><rect y="2.33" width="20" height="2.34" fill="#fff"/><rect y="4.67" width="20" height="4.66" fill="#2D2A4A"/><rect y="9.33" width="20" height="2.34" fill="#fff"/>',
  vn: '<rect width="20" height="14" fill="#DA251D"/><polygon fill="#FFFF00" points="10,2.6 11.42,5.6 14.7,5.6 12.22,7.44 13.18,10.6 10,8.7 6.82,10.6 7.78,7.44 5.3,5.6 8.58,5.6"/>',
  es: '<rect width="20" height="14" fill="#AA151B"/><rect y="4.67" width="20" height="4.66" fill="#F1BF00"/>',
  de: '<rect width="20" height="14" fill="#000000"/><rect y="4.67" width="20" height="4.66" fill="#DD0000"/><rect y="9.33" width="20" height="4.67" fill="#FFCE00"/>',
  pt: '<rect width="8" height="14" fill="#046A38"/><rect x="8" width="12" height="14" fill="#DA291C"/>'
};

/* Открытки — горизонтальный формат карточки: признак shape = 'postcard',
   по нему app.js/стили переключают вёрстку (фото 1.89 во всю ширину). */
CARDS.forEach(c => { if (c.pack === 'turist') c.shape = 'postcard'; });

/* === MUDROST-CARDS START (генератор: tools/mudrost_cards_gen.py) === */
/* Мудрость «Мотиваторы»: 10 паков, 97 фраз. Сгенерировано
   tools/mudrost_cards_gen.py — руками в этом блоке не править.
   Ручные переносы: поле quote (пак 1, №61, №87); у остальных
   quoteText — строки строит фиттер приложения по ширине шрифта.
   из прогулок падают по общему правилу дропа. */
CARDS.push(
  {
    id: "mud1",
    name: "Дорогу осилит идущий",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Дорогу осилит", "идущий"],
    qs: 34,
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud2",
    name: "Чтобы дойти до цели, надо пре…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Чтобы дойти до цели,", "надо прежде всего идти."],
    qs: 22,
    author: "Оноре де Бальзак",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud3",
    name: "Когда достигаешь цели, понима…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Когда достигаешь цели,", "понимаешь, что путь", "и был целью."],
    qs: 23,
    author: "Поль Валери",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud4",
    name: "Не оборачивается тот, кто уст…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Не оборачивается", "тот, кто устремлен", "к звездам."],
    qs: 28,
    author: "Леонардо да Винчи",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud5",
    name: "Начало — самая сложная часть…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Начало — самая", "сложная часть", "любой работы."],
    qs: 34,
    author: "Платон",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud6",
    name: "Ты никогда не будешь «достато…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Ты никогда не будешь", "«достаточно» готов.", "Так что просто начни."],
    qs: 24,
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud7",
    name: "Самый эффективный способ что…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Самый эффективный", "способ что-либо", "сделать — сделать это."],
    qs: 23,
    author: "Амелия Эрхарт",
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud8",
    name: "Два секрета успеха: 1. Начать…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Два секрета успеха:", "1. Начать", "2. Довести до конца"],
    qs: 26,
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud9",
    name: "Делай, что можешь, с тем, что…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Делай, что можешь,", "с тем, что имеешь,", "там, где ты есть."],
    qs: 28,
    author: "Теодор Рузвельт",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud10",
    name: "Из тысячи тех, кто говорит кр…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Из тысячи тех, кто", "говорит красиво,", "я выберу того,", "кто молча делает дела."],
    qs: 23,
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud11",
    name: "Неудачная попытка в 100 раз л…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Неудачная попытка", "в 100 раз лучше", "бездействия."],
    qs: 30,
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud12",
    name: "Ничто так сильно не разрушает…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Ничто так сильно", "не разрушает человека,", "как продолжительное", "бездействие."],
    qs: 23,
    author: "Аристотель",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud13",
    name: "Боишься — не делай! Делаешь —…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Боишься — не делай!", "Делаешь — не бойся!"],
    qs: 26,
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud14",
    name: "Страх останавливает действие…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Страх останавливает", "действие. Действие", "останавливает страх."],
    qs: 25,
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud15",
    name: "Раз уж начал — побеждай!",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Раз уж начал —", "побеждай!"],
    qs: 34,
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud16",
    name: "Кто не стучится — тому не отк…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Кто не стучится —", "тому не открывают.", "Кто не пробует —", "у того не получается."],
    qs: 24,
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud17",
    name: "Неудача — это просто возможно…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Неудача — это", "просто возможность", "начать снова.", "Но уже более мудро."],
    qs: 26,
    author: "Генри Форд",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud18",
    name: "Успех — это когда ты девять р…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Успех — это когда", "ты девять раз упал,", "но десять раз поднялся"],
    qs: 23,
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud19",
    name: "Капля точит камень не силой…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Капля точит камень", "не силой,", "а частым падением."],
    qs: 28,
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud20",
    name: "Тот, который передвигает горы…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Тот, который", "передвигает горы,", "сначала убирает", "маленькие камешки"],
    qs: 30,
    author: "Конфуций",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud21",
    name: "Целым овладевают по частям",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Целым овладевают", "по частям"],
    qs: 31,
    author: "Луций Анней Сенека",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud22",
    name: "Если нет ветра, беритесь за в…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Если нет ветра,", "беритесь за вёсла"],
    qs: 30,
    author: "латинская пословица",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud23",
    name: "Кто сильно желает подняться н…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Кто сильно желает", "подняться наверх,", "тот придумает лестницу"],
    qs: 23,
    author: "японская пословица",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud24",
    name: "Не опускай руки. Так сложнее…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Не опускай руки.", "Так сложнее", "дотянуться до вершин"],
    qs: 25,
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud25",
    name: "Делай сегодня то, что другие…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost1",
    rarity: "common",
    quote: ["Делай сегодня то,", "что другие не хотят.", "Завтра будешь жить так,", "как другие не могут."],
    qs: 22,
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud26",
    name: "Если хочешь добиться успеха…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Если хочешь добиться успеха, продолжай верить в себя и тогда, когда в тебя уже никто не верит.",
    author: "Авраам Линкольн",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud27",
    name: "Победи себя и победишь тысячи…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Победи себя и победишь тысячи битв",
    author: "Будда",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud28",
    name: "Тот может, кто думает, что мо…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Тот может, кто думает, что может.",
    author: "Будда",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud29",
    name: "Если хочешь изменить мир, изм…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Если хочешь изменить мир, изменись сам.",
    author: "Махатма Ганди",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud30",
    name: "Дисциплина — это решение дела…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Дисциплина — это решение делать то, чего очень не хочется, чтобы достичь того, чего очень хочется.",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud31",
    name: "За 21 день формируется привыч…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "За 21 день формируется привычка",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud32",
    name: "Тренируйся. Не ищи отговорок…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Тренируйся. Не ищи отговорок. Единственный человек, мешающий тебе — это ты сам.",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud33",
    name: "Тренировка — лучшее место, чт…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Тренировка — лучшее место, чтобы привести мысли в порядок.",
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud34",
    name: "Нужно быть лучше, чем вчера…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Нужно быть лучше, чем вчера. А не лучше, чем другие.",
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud35",
    name: "Не сравнивай свое начало с чь…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Не сравнивай свое начало с чьей-то серединой",
    author: "Джон Эйкафф",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud36",
    name: "Построй себя сам. Развивайся…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Построй себя сам. Развивайся. Это всех раздражает",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud37",
    name: "Побеждает в этой жизни только…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost2",
    rarity: "common",
    quoteText: "Побеждает в этой жизни только тот, кто победил самого себя. Кто победил свой страх, свою лень и свою неуверенность.",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud38",
    name: "Только те, кто предпринимают…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Только те, кто предпринимают абсурдные попытки, смогут достичь невозможного.",
    author: "Альберт Эйнштейн",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud39",
    name: "Пока выбор не сделан, все на…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Пока выбор не сделан, все на свете возможно.",
    author: "«Господин Никто»",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud40",
    name: "Никогда не поздно стать тем…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Никогда не поздно стать тем, кем тебе хочется.",
    author: "Джордж Элиот",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud41",
    name: "Если что-то и стоит делать, т…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Если что-то и стоит делать, то только то, что принято считать невозможным.",
    author: "Оскар Уайльд",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud42",
    name: "Бедный человек не тот, у кото…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Бедный человек не тот, у которого нет ни гроша в кармане, а тот, у которого нет мечты.",
    author: "Сократ",
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud43",
    name: "Если вы можете об этом мечтат…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Если вы можете об этом мечтать, значит и сделать это тоже сможете!",
    author: "Уолт Дисней",
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud44",
    name: "Если вы не строите свою мечту…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Если вы не строите свою мечту, кто-нибудь обязательно наймет вас строить свою",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud45",
    name: "Глупо, когда у тебя есть шанс…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Глупо, когда у тебя есть шанс все изменить, а ты боишься.",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud46",
    name: "Не бойся перемен. Иначе мечты…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Не бойся перемен. Иначе мечты так и останутся мечтами",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud47",
    name: "Сделай свои мечты сильнее сво…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Сделай свои мечты сильнее своих страхов",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud48",
    name: "Никогда не отказывайтесь от т…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost3",
    rarity: "common",
    quoteText: "Никогда не отказывайтесь от того, что заставляет ваши глаза сиять.",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud49",
    name: "Когда вам покажется, что цель…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Когда вам покажется, что цель недостижима, не изменяйте цель — изменяйте свой план действий",
    author: "Конфуций",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud50",
    name: "Найди цель, ресурсы найдутся",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Найди цель, ресурсы найдутся",
    author: "Махатма Ганди",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud51",
    name: "Жизнь задыхается без цели.",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Жизнь задыхается без цели.",
    author: "Фёдор Михайлович Достоевский",
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud52",
    name: "Если план не работает — помен…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Если план не работает — поменяй план. Но никогда не меняй цель.",
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud53",
    name: "Поставь себе цель и добейся е…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Поставь себе цель и добейся ее за 60 дней",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud54",
    name: "Есть желание — будут возможно…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Есть желание — будут возможности. Будут действия — появится результат.",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud55",
    name: "Ты никогда не проигрываешь. Т…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Ты никогда не проигрываешь. Ты либо побеждаешь, либо учишься.",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud56",
    name: "Жизнь — это задача, которую н…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Жизнь — это задача, которую никто не решил без ошибок.",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud57",
    name: "Чем упорнее ты работаешь, тем…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost4",
    rarity: "common",
    quoteText: "Чем упорнее ты работаешь, тем удачливей ты становишься.",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud58",
    name: "Искусство быть счастливым зак…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quoteText: "Искусство быть счастливым заключается в способности находить счастье в простых вещах",
    author: "Генри Уорд Бичер",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud59",
    name: "Не гоняйся за счастьем. Оно в…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quoteText: "Не гоняйся за счастьем. Оно всегда находится в тебе самом.",
    author: "Пифагор",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud60",
    name: "Если каждое утро вы будете пр…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quoteText: "Если каждое утро вы будете просыпаться с мыслью о том, что сегодня обязательно произойдет что-то хорошее, так и будет.",
    author: "Уилл Смит",
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud61",
    name: "7 чудес света: 1. Видеть 2. С…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quote: ["7 чудес света:", "1. Видеть", "2. Слышать", "3. Говорить", "4. Чувствовать", "5. Думать", "6. Радоваться", "7. Любить"],
    qs: 24,
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud62",
    name: "А ведь из маленьких радостей…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quoteText: "А ведь из маленьких радостей можно сколотить вполне приличное счастье.",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud63",
    name: "Делай то, что любишь. Люби то…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quoteText: "Делай то, что любишь. Люби то, что делаешь",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud64",
    name: "Радуйся всему, что у тебя ест…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quoteText: "Радуйся всему, что у тебя есть и стремись к лучшему",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud65",
    name: "Счастье не приходит. Приходит…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost5",
    rarity: "common",
    quoteText: "Счастье не приходит. Приходит умение его видеть.",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud66",
    name: "Ты — молодец! Даже если никто…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost6",
    rarity: "common",
    quoteText: "Ты — молодец! Даже если никто тебе этого не сказал.",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud67",
    name: "У тебя все получится!",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost6",
    rarity: "common",
    quoteText: "У тебя все получится!",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud68",
    name: "Ты лучший из лучших — ты сдел…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost6",
    rarity: "common",
    quoteText: "Ты лучший из лучших — ты сделал это!",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud69",
    name: "Цели достигнуты! Я благодарю…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost6",
    rarity: "common",
    quoteText: "Цели достигнуты! Я благодарю себя за это.",
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud70",
    name: "Надеюсь, ты выиграешь в той в…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost6",
    rarity: "common",
    quoteText: "Надеюсь, ты выиграешь в той войне, о которой никому не говоришь.",
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud71",
    name: "Время не любит, когда его тра…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost7",
    rarity: "common",
    quoteText: "Время не любит, когда его тратят впустую.",
    author: "Генри Форд",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud72",
    name: "Человек находит время для все…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost7",
    rarity: "common",
    quoteText: "Человек находит время для всего, что он действительно хочет.",
    author: "Фёдор Михайлович Достоевский",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud73",
    name: "Все приходит в свое время для…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost7",
    rarity: "common",
    quoteText: "Все приходит в свое время для тех, кто умеет ждать.",
    author: "Оноре де Бальзак",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud74",
    name: "Каждое мгновение жизни — это…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost7",
    rarity: "common",
    quoteText: "Каждое мгновение жизни — это возможность.",
    author: "Габриэль Гарсиа Маркес",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud75",
    name: "Будущее — сумма того, как ты…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost7",
    rarity: "common",
    quoteText: "Будущее — сумма того, как ты проводишь каждый свой день в настоящем",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud76",
    name: "Стремись не к тому, чтобы доб…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost8",
    rarity: "common",
    quoteText: "Стремись не к тому, чтобы добиться успеха, а к тому, чтобы твоя жизнь имела смысл.",
    author: "Альберт Эйнштейн",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud77",
    name: "Счастливая жизнь начинается с…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost8",
    rarity: "common",
    quoteText: "Счастливая жизнь начинается со спокойствия ума.",
    author: "Марк Туллий Цицерон",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud78",
    name: "Стяжи дух мирен, и вокруг теб…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost8",
    rarity: "common",
    quoteText: "Стяжи дух мирен, и вокруг тебя спасутся тысячи",
    author: "Серафим Саровский",
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud79",
    name: "Природа никогда не спешит, но…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost8",
    rarity: "common",
    quoteText: "Природа никогда не спешит, но всегда успевает.",
    author: "Лао-Цзы",
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud80",
    name: "Не засоряйте свою память обид…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost8",
    rarity: "common",
    quoteText: "Не засоряйте свою память обидами, а то там может просто не остаться места для прекрасных мгновений.",
    author: "Фёдор Михайлович Достоевский",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud81",
    name: "Когда внутри тебя тишина, то…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost8",
    rarity: "common",
    quoteText: "Когда внутри тебя тишина, то шум снаружи не имеет значения.",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud82",
    name: "Есть преступления хуже, чем с…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Есть преступления хуже, чем сжигать книги. Например — не читать их.",
    author: "Рэй Брэдбери",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud83",
    name: "Чтение делает человека знающи…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Чтение делает человека знающим. Беседа — находчивым, а привычка записывать — точным.",
    author: "Фрэнсис Бэкон",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud84",
    name: "Любить чтение — это обмениват…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Любить чтение — это обменивать часы скуки, неизбежные в жизни, на часы большого наслаждения",
    author: "Цицерон",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud85",
    name: "Как же ты меркантилен, мой др…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Как же ты меркантилен, мой друг. Запомни: все, что можно купить за деньги — уже дешево!",
    author: "Джордж Бернард Шоу",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud86",
    name: "Опустоши свой кошелек, чтобы…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Опустоши свой кошелек, чтобы наполнить голову. И она наполнит твой кошелек многократно.",
    author: "персидская пословица",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud87",
    name: "Найди потребность и удовлетво…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quote: ["Найди потребность", "и удовлетвори ее:", "5 слов, которые", "сделают тебя богатым"],
    qs: 25,
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud88",
    name: "Можешь ударить меня правдой…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Можешь ударить меня правдой. Но никогда не жалей меня ложью.",
    author: "Джек Николсон",
    crop: ["47%", 1.08, "50% 0%"]
  },
  {
    id: "mud89",
    name: "Учись говорить нет",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Учись говорить нет",
    crop: ["62%", 1.14, "50% 0%"]
  },
  {
    id: "mud90",
    name: "Не говори может быть, если хо…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost9",
    rarity: "common",
    quoteText: "Не говори может быть, если хочешь сказать нет.",
    crop: ["34%", 1.06, "50% 100%"]
  },
  {
    id: "mud91",
    name: "Если Бог будет на первом мест…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost10",
    rarity: "common",
    quoteText: "Если Бог будет на первом месте, то все остальное будет на своем.",
    author: "Блаж. Августин",
    crop: ["55%", 1.0, "50% 0%"]
  },
  {
    id: "mud92",
    name: "Если вы хотите осчастливить в…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost10",
    rarity: "common",
    quoteText: "Если вы хотите осчастливить весь мир, идите домой и любите свою семью.",
    author: "Мать Тереза",
    crop: ["30%", 1.16, "50% 0%"]
  },
  {
    id: "mud93",
    name: "Если ребенок в беде, закрой р…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost10",
    rarity: "common",
    quoteText: "Если ребенок в беде, закрой рот и раскрой объятия.",
    author: "итальянская пословица",
    crop: ["70%", 1.0, "50% 0%"]
  },
  {
    id: "mud94",
    name: "Сделай жизнь вокруг себя крас…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost10",
    rarity: "common",
    quoteText: "Сделай жизнь вокруг себя красивой. И пусть каждый человек почувствует, что встреча с тобой — это дар.",
    author: "Ошо",
    crop: ["55%", 1.22, "50% 0%"]
  },
  {
    id: "mud95",
    name: "Сколько в человеке доброты, с…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost10",
    rarity: "common",
    quoteText: "Сколько в человеке доброты, столько в нем и жизни.",
    author: "Ральф Уолдо Эмерсон",
    crop: ["24%", 1.0, "50% 0%"]
  },
  {
    id: "mud96",
    name: "Одно доброе слово может согре…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost10",
    rarity: "common",
    quoteText: "Одно доброе слово может согревать три зимних месяца",
    author: "японская пословица",
    crop: ["66%", 1.2, "50% 0%"]
  },
  {
    id: "mud97",
    name: "Ты можешь изменить мир, заста…",
    img: "img/mudrost/elbrus.webp",
    pack: "mudrost10",
    rarity: "common",
    quoteText: "Ты можешь изменить мир, заставив другого человека улыбнуться. Может, не весь мир, но его мир — точно.",
    crop: ["47%", 1.08, "50% 0%"]
  }
);
/* === MUDROST-CARDS END === */

/* Коллекции (паки) в порядке показа в галерее. */
/* === MUDROST-PACKS START === */
const PACKS = [
  { key: 'gorod',   title: 'Чудики' },
  { key: 'lisa',    title: 'Лисичка.Осень' },
  { key: 'zima',    title: 'Лис.Зима' },
  { key: 'kot',     title: 'Озорной кот' },
  { key: 'flowers', title: 'Цветы' },
  { key: 'mudrost1', title: "Дорогу осилит идущий", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost2', title: "Победи себя", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost3', title: "Мечтай смело", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost4', title: "Цель и упорство", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost5', title: "Простые радости", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost6', title: "Ты — молодец", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost7', title: "Здесь и сейчас", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost8', title: "Тишина в себе", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost9', title: "Ценности", brand: 'МОТИВАТОРЫ' },
  { key: 'mudrost10', title: "Доброта рядом", brand: 'МОТИВАТОРЫ' },
  { key: 'turist',   title: 'Турист.Мир-1' },
];
/* === MUDROST-PACKS END === */
const PACK_BY_KEY = Object.fromEntries(PACKS.map(p => [p.key, p]));

const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

/**
 * Награда за прогулку — до 3 карточек.
 * mode: 'circle' | 'point' | 'route'
 * frac: насколько далеко ушёл от минимума (0..1) — чем дальше, тем выше шанс редкой
 * aim: null («Случайно») или { packs: [пак на каждый слот, 1..3] } — «Выбор ×N»:
 *      карточка слота i — из пака packs[i]; кончился пак (или собран) —
 *      его слот уходит в общий случайный пул.
 *
 * Правила:
 *  - собранный пак («Коллекция собрана») больше не выпадает вообще — дублей нет;
 *  - недособранных паков 3 → падают 3 карточки, меньше → падает столько же;
 *  - когда собраны ВСЕ паки — падают сразу 3 любые карточки (дубли);
 *  - при цели: собранный целевой пак игнорируется (работает как «Случайно»),
 *    если несобранных меньше слотов — недостающие уходят в общий пул;
 *  - в одном заборе без дублей (кроме ветки «всё собрано»);
 *  - внутри пака карточка случайная, шанс редкой зависит от mode:
 *    'route' — всегда редкая, 'point' — 15–50 % по frac, иначе обычная.
 *
 * count: сколько карточек выпадет (v0.101: кольцо = 3, несколько колец
 * забираются пачкой; по умолчанию 3 — как в старой прогулке).
 */
function pickRewards(mode, frac = 0, aim = null, count = 3) {
  const owns = (typeof state !== 'undefined' && state.collection) || {};
  const notOwned = c => !(owns[c.id] > 0);

  let rareChance = 0;
  if (mode === 'point') rareChance = 0.15 + 0.35 * frac;   // 15–50 %
  if (mode === 'route') rareChance = 1;                     // маршрут — всегда редкая

  const packUnowned = pack => CARDS.filter(c => (c.pack || 'gorod') === pack && notOwned(c));
  // карточка из пака, не совпадающая с уже выпавшими в этой прогулке; null — пак кончился
  const taken = new Set();
  const pickFromPack = pack => {
    const inPack = packUnowned(pack).filter(c => !taken.has(c.id));
    if (!inPack.length) return null;
    const commons = inPack.filter(c => c.rarity === 'common');
    const rares   = inPack.filter(c => c.rarity === 'rare');
    let pool = (Math.random() < rareChance) ? rares : commons;
    if (!pool.length) pool = rares.length ? rares : commons;
    const card = pool[Math.floor(Math.random() * pool.length)];
    taken.add(card.id);
    return card;
  };

  // паки, где остались несобранные карточки, в случайном порядке
  const packs = [...new Set(CARDS.map(c => c.pack || 'gorod'))]
    .filter(p => packUnowned(p).length)
    .sort(() => Math.random() - 0.5);

  const out = [];
  let remain = Math.max(1, count | 0);

  // «Выбор ×N»: слот i — из пака aim.packs[i]; пак кончился или собран —
  // слот не так просто пропадает: его заполняет добор из случайных паков ниже
  const aimPacks = aim && Array.isArray(aim.packs)
    ? aim.packs.filter(pk => PACK_BY_KEY[pk]) : null;
  if (aimPacks && aimPacks.length) {
    for (const pk of aimPacks) {
      if (!remain) break;
      const card = pickFromPack(pk);
      if (card) { out.push(card); remain--; }
    }
    // добор: освободившиеся и недостающие слоты — из случайных паков
    const others = packs.filter(p => !aimPacks.includes(p));
    for (const p of others) {
      if (!remain) break;
      const card = pickFromPack(p);
      if (card) { out.push(card); remain--; }
    }
  } else {
    // без цели — по одному из случайных паков, пока не наберём remain
    for (const p of packs) {
      if (out.length >= remain) break;
      const card = pickFromPack(p);
      if (card) out.push(card);
    }
  }

  // всё собрано — дубли из любых
  if (!out.length) {
    for (let i = 0; i < remain; i++) {
      out.push(CARDS[Math.floor(Math.random() * CARDS.length)]);
    }
  }
  return out;
}
