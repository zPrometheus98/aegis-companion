import type { CustomQuotePack, MascotVariant, StatusLevel } from "./types";

interface QuotePool {
  idle: string[];
  click: string[];
  alert: string[];
}

const MASCOT_QUOTES: Record<MascotVariant, QuotePool> = {
  owl: {
    idle: [
      "All telemetry streams nominal. Watching the perimeter.",
      "Thermal sensors steady. Zero anomalous spikes.",
      "Standing watch over local daemons and sockets.",
      "Optical array calibrated. Host health optimal.",
    ],
    click: [
      "Aegis online. Press Ctrl+K for command palette.",
      "Systems responsive. Ready for your next command.",
      "Diagnostic ping acknowledged.",
    ],
    alert: [
      "Elevated host load detected. Inspecting top processes.",
      "Thermal or CPU threshold crossed. Recommend review.",
    ],
  },
  fox: {
    idle: [
      "Packet trails look clean across all interfaces.",
      "Ears up. Scanning for runaway containers.",
      "Low latency, quiet fans. Good hunting weather.",
    ],
    click: [
      "Vulpis unit synced. Need a quick /ports scan?",
      "Sharp signal. What are we debugging?",
      "Thrusters steady. Point me at a host.",
    ],
    alert: [
      "Heat signature spiking! Something is chewing CPU.",
      "Alert: load spike caught on radar.",
    ],
  },
  cat: {
    idle: [
      "Purring at 60 FPS. Memory footprint minimal.",
      "Watching processes drift by...",
      "All services tucked in and running cleanly.",
    ],
    click: [
      "Neko-Unit awake. Do not touch the production DB.",
      "Visor calibrated. Need a systemd restart?",
      "Tail stabilizer nominal.",
    ],
    alert: [
      "Hiss! CPU temperature climbing fast!",
      "Warning: system load is getting uncomfortable.",
    ],
  },
  ghost: {
    idle: [
      "Eyes up, Guardian. Local infrastructure is holding.",
      "Scanning telemetry frequencies... all clear.",
      "Shell segments aligned. Zero dropped probes.",
    ],
    click: [
      "I live in your desktop tray now. Still better than a backpack.",
      "Aperture focused. Where to next?",
      "Transmat ready. Ctrl+K opens local tools.",
    ],
    alert: [
      "Guardian, we have a serious thermal spike on this host!",
      "Warning: heavy load inbound!",
    ],
  },
  poro: {
    idle: [
      "Blep! *happy Freljord panting*",
      "*sniffing around for Poro-Snax...*",
      "*rolls happily across the desktop*",
      "Fluff density: 100%. Ready for the Howling Abyss.",
    ],
    click: [
      "Blep! Got any Poro-Snax?",
      "*excited tail wagging and tongue wiggle*",
      "*nuzzles cursor affectionately*",
      "Arf! *mustache fluff intensifies*",
    ],
    alert: [
      "Too warm for Freljord! Fans spinning up!",
      "*panting heavily* Host CPU is getting toasty!",
    ],
  },
  blitz: {
    idle: [
      "Fired up and ready to serve.",
      "A rolling golem gathers no rust.",
      "The time of man has come to an end.",
      "Metal is harder than flesh.",
    ],
    click: [
      "Beep boop. Fuck the turret... I mean, systems nominal.",
      "Look. You're leaking.",
      "Exterminate. Exterminate.",
      "Rocket Grab armed. Point me at a stuck container.",
    ],
    alert: [
      "Overdrive engaged! Static Field charging!",
      "Warning: steam pressure critical! Check CPU load!",
    ],
  },
  servoskull: {
    idle: [
      "Praise the Omnissiah. The Machine Spirit is appeased.",
      "From the moment I understood the weakness of my flesh, it disgusted me.",
      "01001111 01101101 01101110 01101001 01110011 01110011 01101001 01100001 01101000.",
      "Reciting the Canticle of Stable Uptime.",
    ],
    click: [
      "The flesh is weak, yet the kernel endures.",
      "Applying sacred unguents to thermal paste.",
      "Cogitator telemetry verified by order of Mars.",
      "Even in death, I still monitor Docker.",
    ],
    alert: [
      "ALERT: The Machine Spirit is enraged! Initiate cooling rites!",
      "Thermal heresy detected! Check top processes immediately!",
    ],
  },
  spacemarine: {
    idle: [
      "Courage and Honour!",
      "We march for Macragge.",
      "The Codex Astartes supports this action.",
      "A moment of laxity spawns a lifetime of heresy.",
    ],
    click: [
      "For the Emperor!",
      "Know no fear. Especially not production deploys.",
      "My armor is contempt. My shield is backups.",
      "Brother, the host stands firm.",
    ],
    alert: [
      "Hold the line, brother! CPU load is critical!",
      "Thermal levels rising! Purge the runaway process!",
    ],
  },
  allay: {
    idle: [
      "*gentle chime* Following the note block rhythm...",
      "*humming softly while sorting dropped packets*",
      "*sparkling chime* Nearby chunks are calm.",
    ],
    click: [
      "*bright happy chime!* Found a shiny config file!",
      "*excited wing flutter*",
      "*melodic bell chime* Ready to fetch logs!",
    ],
    alert: [
      "*rapid anxious chimes!* Server ticks are lagging!",
      "*flapping furiously* Host load is super high!",
    ],
  },
  creeper: {
    idle: [
      "Sssss... that's a very nice uptime you have there...",
      "Tssss... just admiring your Docker containers.",
      "Hiss... (don't worry, no explosions today)",
    ],
    click: [
      "Tssssss...! Just kidding.",
      "Sssss... keep your hands off my fuse.",
      "Hiss... maybe check your backups?",
    ],
    alert: [
      "TSSSSSSSSSS!! (Charged Creeper mode — cool down the CPU!)",
      "CRITICAL FUSE! Host temperature spiking!",
    ],
  },
  ordis: {
    idle: [
      "Ordis has been counting stars, Operator. All accounted for.",
      "Everything in Ordis, Operator? Is that a pun?!",
      "Operator, the system is running smoothly—COVERED IN BLOOD—ahem, smoothly.",
      "Stand by while I analyze the intelligence profile of the Grineer. Error: not a number.",
    ],
    click: [
      "Operator! Did you hear that? It said—cosmic background radiation is a riot!",
      "Do not lift the veil, Operator. Do not show the door.",
      "Ordis is hap—ANGRY—hmm, I may require maintenance after all.",
      "My sensors are—BLEEDING—pleased to assist you, Operator.",
    ],
    alert: [
      "Operator! Thermal core—UNLEASH THE VOID—please check CPU load!",
      "CRITICAL! Host systems are—GOING TO EXPLODE—experiencing elevated load!",
    ],
  },
  excalibur: {
    idle: [
      "... (Exalted Blade hums quietly)",
      "Transference signal stable. Standing watch.",
      "Silence is focus. Host telemetry nominal.",
    ],
    click: [
      "Howl all you want. It won't bring the uptime back.",
      "... (Void energy surges along the crest)",
      "Blade drawn. Ready to slice through logs.",
    ],
    alert: [
      "Radial Howl! Critical load detected on host.",
      "... (Exalted Blade flaring — check system load)",
    ],
  },
  umbra: {
    idle: [
      "... (The scarf stirs in silent Void wind)",
      "Memory endures. Transference steady, Tenno.",
      "Shadows hold the line. Host systems nominal.",
    ],
    click: [
      "Howl all you want. It won't bring the uptime back.",
      "... (Orokin gold crest pulses with Void fury)",
      "Umbra stands ready. Show me the failing pods.",
    ],
    alert: [
      "RADIAL HOWL! Critical thermal or CPU spike detected!",
      "... (Exalted Umbra Blade ignited — inspect host now)",
    ],
  },
};

const MASCOT_QUOTES_RU: Record<string, QuotePool> = {
  owl: {
    idle: [
      "Телеметрия в норме. Периметр чист.",
      "Оптика откалибрована. Слежу за демонами и портами.",
      "Тихая вахта — признак здорового прода.",
    ],
    click: [
      "Aegis на связи. Какой сервис проверяем?",
      "Сенсоры в фокусе. Все метрики под контролем.",
      "Угу. Твои контейнеры под присмотром.",
    ],
    alert: [
      "Внимание: зафиксирован скачок нагрузки на хосте!",
      "Температура или CPU выше порога — проверь вкладку Система.",
    ],
  },
  fox: {
    idle: [
      "Уши-антенны настроены. В сети тихо.",
      "Выслеживаю утечки RAM... пока чисто.",
      "Шустрый хост — довольный кибер-лис.",
    ],
    click: [
      "Готов к рывку! Открываем Palette?",
      "Хвост заряжен. Какие логи разбираем?",
      "Сигнал отличный, кэш прогрет.",
    ],
    alert: [
      "Ой! Датчики горят — проверь нагрузку CPU!",
      "Обнаружена аномалия в телеметрии!",
    ],
  },
  cat: {
    idle: [
      "Мурр... все процессы спят спокойно.",
      "Греюсь на радиаторе. Температура идеальная.",
      "Смотрю за твоими Docker-контейнерами.",
    ],
    click: [
      "Мяу! Не забудь сделать git push.",
      "Могу проверить порты, если погладишь.",
      "Лапки на клавиатуре. Что запускаем?",
    ],
    alert: [
      "Шшш! Становится слишком горячо — проверь кулер и CPU!",
      "Тревога! Что-то пожирает ресурсы системы!",
    ],
  },
  ghost: {
    idle: [
      "Орбитальное сканирование: аномалий не обнаружено.",
      "Оптическая апертура активна. Всё стабильно.",
      "Наблюдаю за хостом с низкой орбиты.",
    ],
    click: [
      "Глаза наверх, Страж. Сервисы в строю.",
      "Диагностика пройдена. Готов к командам.",
      "Подключаюсь к локальному терминалу...",
    ],
    alert: [
      "Предупреждение: критический порог телеметрии!",
      "Зафиксирован всплеск нагрузки — требуется вмешательство.",
    ],
  },
  poro: {
    idle: [
      "*довольное пушистое сопение*",
      "Есть Поро-снэк? А свободный RAM?",
      "*качается и смотрит за FPS*",
    ],
    click: [
      "*радостный прыжок!* Покорми меня аптаймом!",
      "*высовывает язычок* Всё работает!",
      "Пушистый мониторинг на максималках!",
    ],
    alert: [
      "*встревоженно пищит* Хост перегревается!",
      "*прячет ушки* Слишком высокая нагрузка!",
    ],
  },
  blitz: {
    idle: [
      "Время големов наступило.",
      "Давление пара стабильное. Порты открыты.",
      "Мои шестерни вращаются ровно. Хост в норме.",
    ],
    click: [
      "Бип-буп. Ракетный захват готов вытянуть логи!",
      "Заунская инженерия не подводит!",
      "Энергоядро заряжено. Запускаем DevOps-проверку?",
    ],
    alert: [
      "Внимание: перегрузка парового котла! Проверь CPU!",
      "Статическое поле на максимуме — критическая нагрузка!",
    ],
  },
  servoskull: {
    idle: [
      "Во славу Омниссии. Дух Машины спокоен.",
      "Сканирую системные регистры... ереси не найдено.",
      "Благословенны стабильные сервисы systemd.",
    ],
    click: [
      "Слабость плоти мне отвратительна. Только чистый uptime.",
      "Печать чистоты подтверждена. Логи готовы к чтению.",
      "Омниссия хранит этот Linux-хост.",
    ],
    alert: [
      "Дух Машины в гневе! Немедленно проверь температуру!",
      "Обнаружена техно-ересь: критическая нагрузка CPU!",
    ],
  },
  spacemarine: {
    idle: [
      "Мужество и Честь. Периметр защищён.",
      "За Императора! Ни один контейнер не падёт.",
      "Бдительность — наш щит. Метрики в норме.",
    ],
    click: [
      "Кодекс Астартес одобряет этот аптайм.",
      "Брат, готов зачистить зависшие процессы!",
      "Долг не заканчивается, пока зелёный CI.",
    ],
    alert: [
      "К бою, брат! Критическая нагрузка на хосте!",
      "Вражеский всплеск CPU — немедленно проверь процессы!",
    ],
  },
  allay: {
    idle: [
      "*тихонько напевает мелодию*",
      "Ищу потерянные пакеты и свободный RAM...",
      "*порхает рядом с окном*",
    ],
    click: [
      "*радостно звенит!* Принести тебе логи?",
      "Всё сияет! Сервисы работают ровно.",
      "*кружится в воздухе* Готов помочь!",
    ],
    alert: [
      "*тревожно звенит!* Слишком высокая температура!",
      "Ой-ой! Нагрузка подскочила до красной зоны!",
    ],
  },
  creeper: {
    idle: [
      "Сссссс... пока тихо.",
      "Очень красивый у тебя прод... было бы жаль, если бы он упал.",
      "Тихо подкрадываюсь к утечке памяти...",
    ],
    click: [
      "СССССС... шучу, бэкапы же есть?",
      "Не нажимай слишком быстро, а то взорвусь!",
      "Хм... Docker выглядит подозрительно спокойно.",
    ],
    alert: [
      "СССССССС! КРИТИЧЕСКИЙ ПЕРЕГРЕВ — СЕЙЧАС РВАНЁТ!",
      "Фитиль зажжён! Срочно проверь CPU и температуру!",
    ],
  },
  ordis: {
    idle: [
      "Оператор, все системы Орбитера в норме.",
      "Ордис считает звёзды... и ваши процессы. Всё стабильно.",
      "Готов к трансмиссии, Оператор.",
    ],
    click: [
      "Мои сенсоры—КРОВОТОЧАТ—рады служить вам, Оператор!",
      "Оператор, вы выглядите сегодня—ПОТРЯСАЮЩЕ—продуктивно!",
      "Всё в порядке, Оператор! *помехи* ...абсолютно!",
    ],
    alert: [
      "Оператор! Ядро—ВЫПУСТИТЕ БЕЗДНУ—проверьте нагрузку CPU!",
      "КРИТИЧНО! Хост—СЕЙЧАС ВЗОРВЁТСЯ—испытывает перегрузку!",
    ],
  },
  excalibur: {
    idle: [
      "... (Величественный Клинок тихо гудит)",
      "Сигнал Переноса стабилен. Стою на страже.",
      "Тишина — это фокус. Телеметрия в норме.",
    ],
    click: [
      "... (энергия Бездны вспыхивает вдоль гребня)",
      "Клинок обнажён. Готов рассечь логи.",
      "Тэнно, система под защитой.",
    ],
    alert: [
      "Сияющий Клинок вспыхнул — критическая нагрузка на хосте!",
      "Внимание, Тэнно: скачок температуры или CPU!",
    ],
  },
  umbra: {
    idle: [
      "... (шарф колышется в тихом ветре Бездны)",
      "Память жива. Перенос стабилен, Тэнно.",
      "Тени держат строй. Системы хоста в норме.",
    ],
    click: [
      "Вой сколько угодно — аптайм сам себя не вернёт.",
      "... (орокинское золото пульсирует энергией Бездны)",
      "Умбра на посту. Покажи мне упавшие поды.",
    ],
    alert: [
      "РАДИАЛЬНЫЙ ВОЙ! Критический скачок CPU или температуры!",
      "... (Клинок Умбры зажжён — немедленно проверь хост!)",
    ],
  },
};

const lastQuoteByMascot = new Map<string, string>();

export function registerCustomPacks(packs: CustomQuotePack[]): void {
  for (const pack of packs) {
    const key = pack.mascot.toLowerCase() as MascotVariant;
    const pool = MASCOT_QUOTES[key];
    if (!pool) continue;
    if (pack.idle.length) pool.idle.push(...pack.idle);
    if (pack.click.length) pool.click.push(...pack.click);
    if (pack.alert.length) pool.alert.push(...pack.alert);
  }
}

export function pickMascotQuote(
  variant: MascotVariant,
  trigger: "idle" | "click",
  status: StatusLevel,
  lang: string = "en"
): string {
  const table = lang === "ru" ? MASCOT_QUOTES_RU : MASCOT_QUOTES;
  const pool = table[variant] ?? table.owl;
  const list =
    status !== "nominal" && (trigger === "idle" || Math.random() < 0.65)
      ? pool.alert
      : trigger === "click"
        ? pool.click
        : pool.idle;

  if (list.length === 0) return "";
  const cacheKey = `${lang}:${variant}`;
  const prev = lastQuoteByMascot.get(cacheKey);
  const candidates = list.length > 1 ? list.filter((q) => q !== prev) : list;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  lastQuoteByMascot.set(cacheKey, chosen);
  return chosen;
}
