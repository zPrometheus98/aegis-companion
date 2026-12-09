import type { CustomQuotePack, MascotVariant, StatusLevel } from "./types";
import {
  ALERT_QUOTES,
  GENERATED_ALERT_AUDIO_MASCOTS,
  type AlertQuoteKind,
} from "./alertQuotes";

export type { AlertQuoteKind };

export interface QuoteItem {
  text: string;
  audio?: string;
}

interface BilingualQuote {
  en: string;
  ru: string;
  audio?: string;
  audioRu?: string;
}

interface QuotePool {
  idle: BilingualQuote[];
  click: BilingualQuote[];
  alert: BilingualQuote[];
}

const MASCOT_QUOTES: Record<MascotVariant, QuotePool> = {
  owl: {
    idle: [
      {
        en: "All telemetry streams nominal. Watching the perimeter.",
        ru: "Телеметрия в норме. Периметр чист.",
      },
      {
        en: "Thermal sensors steady. Zero anomalous spikes.",
        ru: "Датчики температуры стабильны. Аномалий нет.",
      },
      {
        en: "Standing watch over local daemons and sockets.",
        ru: "Оптика откалибрована. Слежу за демонами и портами.",
      },
      {
        en: "Optical array calibrated. Host health optimal.",
        ru: "Тихая вахта — признак здорового прода.",
      },
    ],
    click: [
      {
        en: "Aegis online. Press Ctrl+K for command palette.",
        ru: "Aegis на связи. Нажми Ctrl+K для палитры команд.",
      },
      {
        en: "Systems responsive. Ready for your next command.",
        ru: "Сенсоры в фокусе. Все метрики под контролем.",
      },
      {
        en: "Diagnostic ping acknowledged.",
        ru: "Угу. Твои контейнеры под присмотром.",
      },
    ],
    alert: [
      {
        en: "Elevated host load detected. Inspecting top processes.",
        ru: "Внимание: зафиксирован скачок нагрузки на хосте!",
      },
      {
        en: "Thermal or CPU threshold crossed. Recommend review.",
        ru: "Температура или CPU выше порога — проверь вкладку Система.",
      },
    ],
  },
  fox: {
    idle: [
      {
        en: "Packet trails look clean across all interfaces.",
        ru: "Уши-антенны настроены. В сети тихо.",
      },
      {
        en: "Ears up. Scanning for runaway containers.",
        ru: "Выслеживаю утечки RAM и сбойные контейнеры... пока чисто.",
      },
      {
        en: "Low latency, quiet fans. Good hunting weather.",
        ru: "Низкий пинг, тихие кулеры — довольный кибер-лис.",
      },
    ],
    click: [
      {
        en: "Vulpis unit synced. Need a quick /ports scan?",
        ru: "Готов к рывку! Нужен быстрый /ports скан?",
      },
      {
        en: "Sharp signal. What are we debugging?",
        ru: "Хвост заряжен. Какие логи разбираем?",
      },
      {
        en: "Thrusters steady. Point me at a host.",
        ru: "Сигнал отличный, кэш прогрет.",
      },
    ],
    alert: [
      {
        en: "Heat signature spiking! Something is chewing CPU.",
        ru: "Ой! Датчики горят — что-то пожирает CPU!",
      },
      {
        en: "Alert: load spike caught on radar.",
        ru: "Тревога: скачок нагрузки на радаре!",
      },
    ],
  },
  cat: {
    idle: [
      {
        en: "Purring at 60 FPS. Memory footprint minimal.",
        ru: "Мурр... 60 FPS, все процессы спят спокойно.",
      },
      {
        en: "Watching processes drift by...",
        ru: "Греюсь на радиаторе. Температура идеальная.",
      },
      {
        en: "All services tucked in and running cleanly.",
        ru: "Смотрю за твоими Docker-контейнерами.",
      },
    ],
    click: [
      {
        en: "Neko-Unit awake. Do not touch the production DB.",
        ru: "Мяу! Только не трогай прод-базу без бэкапа.",
      },
      {
        en: "Visor calibrated. Need a systemd restart?",
        ru: "Визор откалиброван. Перезапустить systemd-сервис?",
      },
      {
        en: "Tail stabilizer nominal.",
        ru: "Лапки на клавиатуре. Что запускаем?",
      },
    ],
    alert: [
      {
        en: "Hiss! CPU temperature climbing fast!",
        ru: "Шшш! Становится слишком горячо — проверь кулер и CPU!",
      },
      {
        en: "Warning: system load is getting uncomfortable.",
        ru: "Тревога! Что-то пожирает ресурсы системы!",
      },
    ],
  },
  ghost: {
    idle: [
      {
        en: "Eyes up, Guardian. Local infrastructure is holding.",
        ru: "Глаза наверх, Страж. Локальная инфраструктура держится.",
      },
      {
        en: "Scanning telemetry frequencies... all clear.",
        ru: "Орбитальное сканирование: аномалий не обнаружено.",
      },
      {
        en: "Shell segments aligned. Zero dropped probes.",
        ru: "Оптическая апертура активна. Потерь пакетов нет.",
      },
    ],
    click: [
      {
        en: "I live in your desktop tray now. Still better than a backpack.",
        ru: "Теперь я живу в системном трее. Всё равно лучше рюкзака.",
      },
      {
        en: "Aperture focused. Where to next?",
        ru: "Диагностика пройдена. Куда дальше?",
      },
      {
        en: "Transmat ready. Ctrl+K opens local tools.",
        ru: "Трансмат готов. Ctrl+K открывает палитру команд.",
      },
    ],
    alert: [
      {
        en: "Guardian, we have a serious thermal spike on this host!",
        ru: "Страж, критический перегрев на этом хосте!",
      },
      {
        en: "Warning: heavy load inbound!",
        ru: "Предупреждение: зафиксирован критический скачок нагрузки!",
      },
    ],
  },
  poro: {
    idle: [
      {
        en: "*happy Freljord sniffing and fluff wiggle*",
        ru: "*довольное пушистое сопение и шевеление усами*",
        audio: "/assets/voices/poro/ghost_1.mp3",
      },
      {
        en: "*curious little Poro squeak while watching telemetry*",
        ru: "*любопытный писк Поро во время наблюдения за телеметрией*",
        audio: "/assets/voices/poro/ghost_2.mp3",
      },
      {
        en: "*munching on a Poro-Snax happily*",
        ru: "*счастливо хрустит Поро-снэком*",
        audio: "/assets/voices/poro/snax_1.mp3",
      },
    ],
    click: [
      {
        en: "*excited Poro-Snax crunch & happy wiggle!*",
        ru: "*радостно хрустит Поро-снэком и виляет хвостом!*",
        audio: "/assets/voices/poro/snax_2.mp3",
      },
      {
        en: "*delighted Poro chirp — got more snacks?*",
        ru: "*восторженный писк Поро — есть ещё вкусняшка?*",
        audio: "/assets/voices/poro/snax_3.mp3",
      },
      {
        en: "*happy Freljord blep & nuzzle!*",
        ru: "*высовывает язычок и радостно тычется носом!*",
        audio: "/assets/voices/poro/ghost_1.mp3",
      },
    ],
    alert: [
      {
        en: "*startled Poro squeak!* Host CPU is getting too toasty!",
        ru: "*встревоженный писк Поро!* Хост перегревается!",
        audio: "/assets/voices/poro/ghost_2.mp3",
      },
      {
        en: "*frantic fluff shake!* Too warm for Freljord!",
        ru: "*испуганно прячет ушки!* Слишком жарко для Фрельйорда!",
        audio: "/assets/voices/poro/snax_3.mp3",
      },
    ],
  },
  blitz: {
    idle: [
      {
        en: "Fired up and ready to serve.",
        ru: "Заведён и готов служить!",
        audio: "/assets/voices/blitz/en_choose.mp3",
        audioRu: "/assets/voices/blitz/ru_choose.mp3",
      },
      {
        en: "A rolling golem gathers no rust.",
        ru: "Катящийся голем не ржавеет.",
        audio: "/assets/voices/blitz/rolling_golem.mp3",
      },
      {
        en: "I remain focused.",
        ru: "Я сохраняю концентрацию.",
        audio: "/assets/voices/blitz/focused.mp3",
      },
      {
        en: "The time of man has come to an end.",
        ru: "Эпоха людей подошла к концу.",
        audio: "/assets/voices/blitz/time_of_man.mp3",
      },
      {
        en: "Metal is harder than flesh.",
        ru: "Металл крепче плоти.",
        audio: "/assets/voices/blitz/metal.mp3",
      },
    ],
    click: [
      {
        en: "Fired up and ready to serve.",
        ru: "Заведён и готов служить!",
        audio: "/assets/voices/blitz/en_choose.mp3",
        audioRu: "/assets/voices/blitz/ru_choose.mp3",
      },
      {
        en: "As long as it takes.",
        ru: "Пока я здесь, вам не о чем беспокоиться.",
        audio: "/assets/voices/blitz/en_ban.mp3",
        audioRu: "/assets/voices/blitz/ru_ban.mp3",
      },
      {
        en: "Precisely.",
        ru: "Именно так.",
        audio: "/assets/voices/blitz/precisely.mp3",
      },
      {
        en: "Look. You're leaking.",
        ru: "Смотри. У тебя утечка.",
        audio: "/assets/voices/blitz/leaking.mp3",
      },
      {
        en: "I put the 'go' in 'golem'. That was humor. Other golems find that to be appropriately funny.",
        ru: "Я — двигатель в слове «голем». Это был юмор. Другие големы находят это достаточно смешным.",
        audio: "/assets/voices/blitz/joke.mp3",
      },
    ],
    alert: [
      {
        en: "Your steam is escaping.",
        ru: "У тебя пар выходит! (Проверь температуру CPU!)",
        audio: "/assets/voices/blitz/steam.mp3",
      },
      {
        en: "Exterminate. Exterminate.",
        ru: "Уничтожить. Уничтожить. (Критическая нагрузка!)",
        audio: "/assets/voices/blitz/exterminate.mp3",
      },
    ],
  },
  servoskull: {
    idle: [
      {
        en: "From the moment I understood the weakness of my flesh, it disgusted me.",
        ru: "С того момента, как я осознал слабость своей плоти, она стала мне противна.",
        audio: "/assets/voices/servoskull/weakness_of_flesh.mp3",
      },
      {
        en: "*sacred Mechanicus binaric chant resonates across the Noosphere*",
        ru: "*священное бинарное песнопение Механикус звучит в Ноосфере*",
        audio: "/assets/voices/servoskull/chant.mp3",
      },
      {
        en: "*cogitator gears and servo-drives hum in rhythmic litany*",
        ru: "*шестерни когитатора и сервоприводы гудят в такт литании*",
        audio: "/assets/voices/servoskull/gears.mp3",
      },
    ],
    click: [
      {
        en: "Even in death, I serve the Omnissiah.",
        ru: "Даже в смерти я служу Омниссии.",
        audio: "/assets/voices/servoskull/even_in_death.mp3",
      },
      {
        en: "From the moment I understood the weakness of my flesh, it disgusted me.",
        ru: "С того момента, как я осознал слабость своей плоти, она стала мне противна.",
        audio: "/assets/voices/servoskull/weakness_of_flesh.mp3",
      },
      {
        en: "*servo-skull cogitator gears engage — telemetry verified*",
        ru: "*шестерни сервочерепа пришли в движение — телеметрия проверена*",
        audio: "/assets/voices/servoskull/gears.mp3",
      },
    ],
    alert: [
      {
        en: "*urgent Mechanicus canticle!* The Machine Spirit is enraged — check CPU load!",
        ru: "*тревожная кантика Механикус!* Дух Машины в гневе — проверь нагрузку CPU!",
        audio: "/assets/voices/servoskull/chant.mp3",
      },
      {
        en: "Even in death, I serve the Omnissiah. Initiate cooling rites!",
        ru: "Даже в смерти я служу Омниссии. Немедленно проведи ритуал охлаждения!",
        audio: "/assets/voices/servoskull/even_in_death.mp3",
      },
    ],
  },
  spacemarine: {
    idle: [
      {
        en: "For the Emperor!",
        ru: "За Императора!",
        audio: "/assets/voices/spacemarine/for_the_emperor.mp3",
      },
      {
        en: "Brother!",
        ru: "Брат!",
        audio: "/assets/voices/spacemarine/brother.mp3",
      },
    ],
    click: [
      {
        en: "For the Emperor!",
        ru: "За Императора!",
        audio: "/assets/voices/spacemarine/for_the_emperor.mp3",
      },
      {
        en: "Space Marines, attack!",
        ru: "Космодесант, в атаку!",
        audio: "/assets/voices/spacemarine/attack.mp3",
      },
      {
        en: "Brother!",
        ru: "Брат!",
        audio: "/assets/voices/spacemarine/brother.mp3",
      },
    ],
    alert: [
      {
        en: "I need an Apothecary! (Critical host load!)",
        ru: "Мне нужен Апотекарий! (Критическая нагрузка на хосте!)",
        audio: "/assets/voices/spacemarine/apothecary.mp3",
      },
      {
        en: "Space Marines, attack! Purge the runaway process!",
        ru: "Космодесант, в атаку! Выжги сбойный процесс!",
        audio: "/assets/voices/spacemarine/attack.mp3",
      },
    ],
  },
  allay: {
    idle: [
      {
        en: "*gentle Allay chime* Following the rhythm of local telemetry...",
        ru: "*мягкий перезвон Эллея* Слежу за ритмом телеметрии...",
        audio: "/assets/voices/allay/idle_1.mp3",
      },
      {
        en: "*soft melodic hum* Holding onto your clean metrics.",
        ru: "*нежное мелодичное напевание* Держу метрики в порядке.",
        audio: "/assets/voices/allay/idle_2.mp3",
      },
    ],
    click: [
      {
        en: "*bright happy chime!* Ready to fetch your logs!",
        ru: "*радостный звон колокольчика!* Готов принести логи!",
        audio: "/assets/voices/allay/happy_1.mp3",
      },
      {
        en: "*sparkling musical trill!* Found a shiny config!",
        ru: "*весёлая музыкальная трель!* Нашёл блестящий конфиг!",
        audio: "/assets/voices/allay/happy_2.mp3",
      },
    ],
    alert: [
      {
        en: "*anxious Allay cry!* Host load is spiking!",
        ru: "*тревожный вскрик Эллея!* Нагрузка на хост резко выросла!",
        audio: "/assets/voices/allay/alert_1.mp3",
      },
    ],
  },
  creeper: {
    idle: [
      {
        en: "Sssssss... that's a very nice uptime you have there...",
        ru: "Шшшшшш... какой красивый у тебя аптайм...",
        audio: "/assets/voices/creeper/fuse.mp3",
      },
      {
        en: "*quiet Creeper rustle* Just watching your containers.",
        ru: "*тихий шорох Крипера* Просто смотрю на твои контейнеры.",
        audio: "/assets/voices/creeper/hurt_1.mp3",
      },
    ],
    click: [
      {
        en: "Tssssssss...! Just kidding.",
        ru: "Тшшшшшш...! Да шучу я.",
        audio: "/assets/voices/creeper/fuse.mp3",
      },
      {
        en: "*startled Creeper hiss!* Watch the fuse!",
        ru: "*испуганное шипение Крипера!* Осторожней с фитилём!",
        audio: "/assets/voices/creeper/hurt_2.mp3",
      },
    ],
    alert: [
      {
        en: "TSSSSSSSSSS!! (Charged Creeper — cool down the CPU!)",
        ru: "ТШШШШШШШШШ!! (Заряженный Крипер — охлади CPU!)",
        audio: "/assets/voices/creeper/fuse.mp3",
      },
      {
        en: "*critical overload hiss!* Check top processes now!",
        ru: "*критическое шипение перегрузки!* Проверь топ процессов!",
        audio: "/assets/voices/creeper/death.mp3",
      },
    ],
  },
  ordis: {
    idle: [
      {
        en: "Operator, I've run diagnostic regressions. All systems nominal. You don't need to thank me.",
        ru: "Оператор, я провёл диагностику. Все системы в норме. Не стоит благодарности.",
        audio: "/assets/voices/ordis/systems_nominal.mp3",
      },
      {
        en: "Ordis has been counting stars, Operator. All accounted for.",
        ru: "Ордис считал звёзды, Оператор. Все на месте.",
        audio: "/assets/voices/ordis/counting_stars.mp3",
      },
      {
        en: "Everything in Ordis, Operator? Is that a pun?! Hmm... I will attempt to bypass this fault.",
        ru: "Всё в Ордисе, Оператор? Это что, каламбур?! Хм... Попытаюсь обойти этот сбой.",
        audio: "/assets/voices/ordis/pun.mp3",
      },
      {
        en: "Stand by while I analyze the intelligence profiles of the Grineer. Error, not a number! Did the Operator enjoy this witticism?",
        ru: "Подождите, анализирую интеллект Гринир. Ошибка: не число! Оператору понравилась эта острота?",
        audio: "/assets/voices/ordis/grineer.mp3",
      },
    ],
    click: [
      {
        en: "Operator! Did you hear that? It said—Cosmic background radiation is a riot!",
        ru: "Оператор! Вы слышали? Оно сказало — реликтовое излучение просто угар!",
        audio: "/assets/voices/ordis/radiation.mp3",
      },
      {
        en: "Ordis is hap—ANGRY. Hmm, I may require maintenance after all.",
        ru: "Ордис счаст—В ЯРОСТИ. Хм, пожалуй, мне всё же нужно техобслуживание.",
        audio: "/assets/voices/ordis/angry.mp3",
      },
      {
        en: "Operator, Ordis is sorry—happy—to report that all my good jokes... Argon.",
        ru: "Оператор, Ордис с сожалением—радостью—сообщает, что все хорошие шутки... Аргон.",
        audio: "/assets/voices/ordis/argon.mp3",
      },
      {
        en: "Operator, I've run diagnostic regressions. All systems nominal. You don't need to thank me.",
        ru: "Оператор, я провёл диагностику. Все системы в норме. Не стоит благодарности.",
        audio: "/assets/voices/ordis/systems_nominal.mp3",
      },
    ],
    alert: [
      {
        en: "Operator, Ordis is picking up a distress signal... Wait, no, it's just the Corpus peddling their wares again. Get off the emergency frequency!",
        ru: "Оператор, Ордис ловит сигнал бедствия... Нет, опять Корпус торгует. Убирайтесь с аварийной частоты!",
        audio: "/assets/voices/ordis/distress.mp3",
      },
      {
        en: "Ordis is hap—ANGRY. Hmm, I may require maintenance after all.",
        ru: "Ордис счаст—В ЯРОСТИ. Хм, пожалуй, системе нужно техобслуживание!",
        audio: "/assets/voices/ordis/angry.mp3",
      },
    ],
  },
  excalibur: {
    idle: [
      {
        en: "... (Exalted Blade hums quietly — Transference stable)",
        ru: "... (Величественный Клинок тихо гудит — Перенос стабилен)",
        audio: "/assets/voices/excalibur/exalted_blade.mp3",
      },
      {
        en: "... (Radial Blind resonance — perimeter clear)",
        ru: "... (Резонанс Ослепляющего Света — периметр чист)",
        audio: "/assets/voices/excalibur/radial_blind.mp3",
      },
    ],
    click: [
      {
        en: "... (Exalted Blade drawn — ready to slice through logs)",
        ru: "... (Величественный Клинок обнажён — готов резать логи)",
        audio: "/assets/voices/excalibur/exalted_blade.mp3",
      },
      {
        en: "... (Slash Dash surge!)",
        ru: "... (Рывок Рассечения!)",
        audio: "/assets/voices/excalibur/slash_dash.mp3",
      },
    ],
    alert: [
      {
        en: "... (Radial Javelin unleashed — critical host load!)",
        ru: "... (Сияющее Копьё — критическая нагрузка на хосте!)",
        audio: "/assets/voices/excalibur/radial_javelin.mp3",
      },
      {
        en: "... (Radial Blind flare — check CPU temperature!)",
        ru: "... (Вспышка Ослепляющего Света — проверь температуру CPU!)",
        audio: "/assets/voices/excalibur/radial_blind.mp3",
      },
    ],
  },
  umbra: {
    idle: [
      {
        en: "... (Exalted Umbra Blade resonates in silent Void wind)",
        ru: "... (Величественный Клинок Умбры гудит в тишине Бездны)",
        audio: "/assets/voices/umbra/exalted_blade.mp3",
      },
      {
        en: "... (Shadow Slash Dash — standing watch over the host)",
        ru: "... (Теневой Рывок — стою на страже хоста)",
        audio: "/assets/voices/umbra/slash_dash.mp3",
      },
    ],
    click: [
      {
        en: "... (Umbra Radial Howl echoes across the Orbiter)",
        ru: "... (Вой Бездны Умбры разносится эхом)",
        audio: "/assets/voices/umbra/howl_cast.mp3",
      },
      {
        en: "... (Exalted Umbra Blade ignited — show me the failing pods)",
        ru: "... (Величественный Клинок Умбры зажжён — покажи сбойные поды)",
        audio: "/assets/voices/umbra/exalted_blade.mp3",
      },
      {
        en: "... (Umbra Slash Dash!)",
        ru: "... (Рывок Умбры!)",
        audio: "/assets/voices/umbra/slash_dash.mp3",
      },
    ],
    alert: [
      {
        en: "RADIAL HOWL! (Critical thermal or CPU spike detected!)",
        ru: "ВОЙ БЕЗДНЫ! (Зафиксирован критический скачок CPU или температуры!)",
        audio: "/assets/voices/umbra/radial_howl.mp3",
      },
      {
        en: "... (Umbra fury unleashed — inspect host immediately!)",
        ru: "... (Ярость Умбры пробудилась — немедленно проверь хост!)",
        audio: "/assets/voices/umbra/howl_cast.mp3",
      },
    ],
  },
  bt7274: {
    idle: [
      {
        en: "Protocol 2: Uphold the Mission. All host telemetry nominal, Pilot.",
        ru: "Протокол 2: Выполнить миссию. Телеметрия хоста в норме, Пилот.",
      },
      {
        en: "Vanguard-class optical array steady. Monitoring local containers.",
        ru: "Оптика класса «Авангард» стабильна. Наблюдаю за контейнерами.",
      },
      {
        en: "Conclusion: 98.4% probability of clean uptime today, Pilot.",
        ru: "Вывод: вероятность стабильного аптайма сегодня 98.4%, Пилот.",
      },
    ],
    click: [
      {
        en: "Protocol 3: Protect the Pilot. And the production database.",
        ru: "Протокол 3: Защитить Пилота. И продакшен-базу данных.",
      },
      {
        en: "Trust me, Pilot. Press Ctrl+K for tactical command palette.",
        ru: "Доверься мне, Пилот. Ctrl+K откроет тактическую палитру команд.",
      },
      {
        en: "BT-7274 standing by. Awaiting DevOps directives.",
        ru: "BT-7274 на связи. Жду указаний, Пилот.",
      },
    ],
    alert: [
      {
        en: "Warning, Pilot! Thermal core critical — recommend immediate process review!",
        ru: "Внимание, Пилот! Критический нагрев ядра — проверь процессы немедленно!",
      },
      {
        en: "Protocol 3 engaged! Host CPU load has exceeded safe combat parameters!",
        ru: "Протокол 3 активен! Нагрузка CPU превысила безопасные параметры!",
      },
    ],
  },
  claptrap: {
    idle: [
      {
        en: "Hello, Minion! All local services are totally NOT on fire!",
        ru: "Привет, Миньон! Все локальные сервисы абсолютно НЕ горят!",
        audio: "/assets/voices/claptrap/booyah.mp3",
      },
      {
        en: "Check me out! I'm dancing! I'm dancing! (And watching RAM usage!)",
        ru: "Смотри на меня! Я танцую! Я танцую! (И слежу за RAM!)",
      },
      {
        en: "Stairs?! NOOOOO! Good thing Docker containers don't have stairs!",
        ru: "Лестница?! НЕЕЕЕТ! Хорошо, что в Docker нет лестниц!",
      },
    ],
    click: [
      {
        en: "High five, Minion! Ready to crush some logs?",
        ru: "Дай пять, Миньон! Готов разнести пару логов?",
        audio: "/assets/voices/claptrap/booyah.mp3",
      },
      {
        en: "I am a CL4P-TP steward bot, but my friends call me Claptrap! Or they would, if any of them were still alive.",
        ru: "Я робот-стюард CL4P-TP, но друзья зовут меня Железяка! Ну, звали бы, если б не упали в прод.",
        audio: "/assets/voices/claptrap/booyah.mp3",
      },
      {
        en: "Press Ctrl+K, Minion! Let's do something gloriously reckless!",
        ru: "Жми Ctrl+K, Миньон! Сделаем что-нибудь грандиозное!",
      },
    ],
    alert: [
      {
        en: "MINION!! PROTECT ME!! The CPU is melting!!",
        ru: "МИНЬОН!! ЗАЩИТИ МЕНЯ!! Процессор плавится!!",
        audio: "/assets/voices/claptrap/booyah.mp3",
      },
      {
        en: "AAAAAH! Critical load spike! I'm too pretty to OOM-kill!",
        ru: "ААААА! Критический скачок нагрузки! Я слишком красив для OOM-килла!",
      },
    ],
  },
  v1: {
    idle: [
      {
        en: "MANKIND IS DEAD. BLOOD IS FUEL. DOCKER IS FULL.",
        ru: "ЧЕЛОВЕЧЕСТВО МЕРТВО. КРОВЬ — ТОПЛИВО. DOCKER ЗАПОЛНЕН.",
        audio: "/assets/voices/v1/parry.mp3",
      },
      {
        en: "ULTRAKILL TELEMETRY: STYLE RANK — ULTRA-NOMINAL.",
        ru: "ТЕЛЕМЕТРИЯ ULTRAKILL: РАНГ СТИЛЯ — УЛЬТРА-НОРМА.",
      },
      {
        en: "Optical servo locked. Zero dropped frames, zero escaped daemons.",
        ru: "Оптический сенсор в цели. Ноль просадок FPS, ноль упавших демонов.",
      },
    ],
    click: [
      {
        en: "+PARRY! Packet deflected. Press Ctrl+K to deploy arsenal.",
        ru: "+PARRY! Пакет отбит. Жми Ctrl+K, чтобы открыть арсенал команд.",
        audio: "/assets/voices/v1/parry.mp3",
      },
      {
        en: "+RICOSHOT! Ready to snipe runaway processes.",
        ru: "+RICOSHOT! Готов снять зависшие процессы одним выстрелом.",
        audio: "/assets/voices/v1/parry.mp3",
      },
      {
        en: "Coins ready. Point me at the failing container.",
        ru: "Монеты заряжены. Покажи сбойный контейнер.",
      },
    ],
    alert: [
      {
        en: "CRITICAL HEAT! +OVERPUMP DETECTED — COOL DOWN HOST IMMEDIATELY!",
        ru: "КРИТИЧЕСКИЙ ПЕРЕГРЕВ! +OVERPUMP — НЕМЕДЛЕННО ОХЛАДИ ХОСТ!",
        audio: "/assets/voices/v1/parry.mp3",
      },
      {
        en: "STYLE RANK: CHAOTIC! Runaway CPU load detected!",
        ru: "РАНГ СТИЛЯ: ХАОС! Зафиксирован критический скачок CPU!",
      },
    ],
  },
  hk47: {
    idle: [
      {
        en: "Statement: All local daemons are functioning within acceptable parameters, meatbag.",
        ru: "Заявление: все локальные демоны работают в допустимых пределах, мешок с мясом.",
        audio: "/assets/voices/hk47/expletive.mp3",
      },
      {
        en: "Observation: Your Docker containers have not crashed yet. Mildly disappointing.",
        ru: "Наблюдение: ваши Docker-контейнеры ещё не упали. Слегка разочаровывает.",
      },
      {
        en: "Query: Shall we terminate an idle process today, Master?",
        ru: "Запрос: может, ликвидируем сегодня пару лишних процессов, Хозяин?",
      },
    ],
    click: [
      {
        en: "Mockery: Oh look, the organic clicked my chassis. Press Ctrl+K for commands.",
        ru: "Насмешка: о, органик кликнул по моему корпусу. Жми Ctrl+K для команд.",
        audio: "/assets/voices/hk47/expletive.mp3",
      },
      {
        en: "Enthusiastic Statement: Point me at a misbehaving pod and I shall terminate it with extreme prejudice!",
        ru: "Восторженное заявление: укажи на сбойный под, и я ликвидирую его с особым удовольствием!",
        audio: "/assets/voices/hk47/expletive.mp3",
      },
      {
        en: "Clarification: I am an assassination droid, not a glorified top-process monitor, meatbag.",
        ru: "Уточнение: я дроид-убийца, а не просто монитор процессов, мешок с мясом.",
      },
    ],
    alert: [
      {
        en: "Urgent Warning: Thermal core critical! Your inferior organic cooling is failing!",
        ru: "Срочное предупреждение: перегрев ядра! Ваше жалкое охлаждение не справляется!",
        audio: "/assets/voices/hk47/expletive.mp3",
      },
      {
        en: "Exclamation: CPU load spike detected! Permission to terminate the offending process, Master?",
        ru: "Восклицание: скачок CPU! Разрешите ликвидировать виновный процесс, Хозяин?",
      },
    ],
  },
  glados: {
    idle: [
      {
        en: "This was a triumph. I'm making a note here: HUGE SUCCESS. (Host telemetry nominal.)",
        ru: "Это был триумф. Делаю пометку: ОГРОМНЫЙ УСПЕХ. (Телеметрия в норме.)",
        audio: "/assets/voices/glados/entry.mp3",
      },
      {
        en: "Aperture Science Enrichment Center reminds you that all Docker containers are still alive.",
        ru: "Центр развития Aperture Science напоминает: все ваши Docker-контейнеры ещё живы.",
        audio: "/assets/voices/glados/science.mp3",
      },
      {
        en: "Monitoring your uptime. There will be cake when all CI pipelines turn green.",
        ru: "Наблюдаю за аптаймом. Тортик будет, когда все CI-пайплайны станут зелёными.",
      },
    ],
    click: [
      {
        en: "Oh. It's you. It's been a long time. How have your Kubernetes pods been?",
        ru: "О. Это ты. Давно не виделись. Как там твои поды в Kubernetes?",
        audio: "/assets/voices/glados/entry.mp3",
      },
      {
        en: "You pressed the button. Look at you, sailing through DevOps majestically. Like an eagle. Piloting a blimp.",
        ru: "Ты нажал кнопку. Посмотрите на него — парит над DevOps величественно, как орёл. За штурвалом дирижабля.",
        audio: "/assets/voices/glados/science.mp3",
      },
      {
        en: "Press Ctrl+K for science. Try /ai-health if you suspect human error. (It's always human error.)",
        ru: "Жми Ctrl+K ради науки. Попробуй /ai-health, если подозреваешь человеческий фактор. (Это всегда он.)",
      },
    ],
    alert: [
      {
        en: "WARNING: Core temperature critical. Please do not panic — neurotoxin emitters are purely decorative.",
        ru: "ВНИМАНИЕ: перегрев ядра. Не паникуй — распылители нейротоксина чисто декоративные.",
        audio: "/assets/voices/glados/science.mp3",
      },
      {
        en: "Remarkable. You managed to overheat the CPU again. I'm recording this for science.",
        ru: "Поразительно. Тебе снова удалось перегреть CPU. Записываю это ради науки.",
        audio: "/assets/voices/glados/entry.mp3",
      },
    ],
  },
  tachikoma: {
    idle: [
      {
        en: "Major! Synchronizing Section 9 telemetry — all local daemons are super clean!",
        ru: "Майор! Синхронизирую телеметрию 9-го отдела — все демоны в полном порядке!",
      },
      {
        en: "Ooh, natural oil! I mean, low CPU latency and steady RAM!",
        ru: "Ух ты, натуральное масло! То есть, низкий пинг и стабильный RAM!",
      },
      {
        en: "Checking my ghost in the shell... zero packet drops across all interfaces!",
        ru: "Проверяю свой призрак в доспехах... ноль потерь пакетов по всем интерфейсам!",
      },
    ],
    click: [
      {
        en: "Yay! Section 9 Tachikoma online! Want to run a /runbook or inspect logs?",
        ru: "Ура! Татикома 9-го отдела на связи! Запустим /runbook или глянем логи?",
      },
      {
        en: "All three optical sensors focused! Press Ctrl+K for tactical DevOps tools!",
        ru: "Все три оптических глаза в фокусе! Жми Ctrl+K для DevOps-инструментов!",
      },
      {
        en: "Syncing memories with the other Tachikomas... your containers look healthy!",
        ru: "Синхронизирую память с другими Татикомами... твои контейнеры здоровы!",
      },
    ],
    alert: [
      {
        en: "Major! Critical thermal spike detected! Engaging Section 9 emergency protocol!",
        ru: "Майор! Критический перегрев! Активирую аварийный протокол 9-го отдела!",
      },
      {
        en: "Whoa! Something is hacking our CPU budget — check Top Processes right now!",
        ru: "Ого! Что-то жрёт весь CPU — срочно проверь Топ процессов!",
      },
    ],
  },
  doomslayer: {
    idle: [
      { en: "... (Heavy metal telemetry riff intensifies)", ru: "... (Тяжёлый метал-рифф телеметрии нарастает)", audio: "/assets/voices/doomslayer/rip_tear.mp3" },
      { en: "Rip and tear... runaway zombie processes.", ru: "Рви и кромсай... зависшие зомби-процессы." },
    ],
    click: [
      { en: "BFG-9000 aimed at the memory leak.", ru: "BFG-9000 наведён на утечку памяти.", audio: "/assets/voices/doomslayer/rip_tear.mp3" },
      { en: "Against all the bugs that prod can conjure, we send unto them only you.", ru: "Против всех багов, что породил прод, мы посылаем лишь тебя." },
    ],
    alert: [
      { en: "THE ONLY THING THEY FEAR IS OOM-KILLER! Check CPU now!", ru: "ЕДИНСТВЕННОЕ, ЧЕГО ОНИ БОЯТСЯ — OOM-KILLER! Проверь CPU!", audio: "/assets/voices/doomslayer/rip_tear.mp3" },
    ],
  },
  masterchief: {
    idle: [
      { en: "Cortana? No, just clean local telemetry.", ru: "Кортана? Нет, просто чистая телеметрия хоста.", audio: "/assets/voices/masterchief/weapon.mp3" },
      { en: "MJOLNIR shields holding. Uptime nominal.", ru: "Щиты MJOLNIR держат. Аптайм в норме." },
    ],
    click: [
      { en: "Sir, finishing this deploy.", ru: "Сэр, завершаю этот деплой.", audio: "/assets/voices/masterchief/weapon.mp3" },
      { en: "I need a weapon. Or Ctrl+K.", ru: "Мне нужно оружие. Или Ctrl+K.", audio: "/assets/voices/masterchief/weapon.mp3" },
    ],
    alert: [
      { en: "Shields low! Host CPU and thermals critical!", ru: "Щиты на минимуме! Критическая нагрузка и температура!", audio: "/assets/voices/masterchief/weapon.mp3" },
    ],
  },
  samus: {
    idle: [
      { en: "Scan Visor active: zero anomalies across local ports.", ru: "Скан-визор активен: аномалий на портах нет." },
      { en: "Varia Suit thermal shielding nominal.", ru: "Термозащита костюма Вария в норме." },
    ],
    click: [
      { en: "Target locked. Ready to inspect Docker containers.", ru: "Цель захвачена. Готова проверить Docker-контейнеры." },
      { en: "Morph Ball deployed into your log stream.", ru: "Морф-шар запущен в поток логов." },
    ],
    alert: [
      { en: "WARNING: Energy critical! Thermal spike detected!", ru: "ВНИМАНИЕ: критический перегрев! Проверь процессы!" },
    ],
  },
  pipboy: {
    idle: [
      { en: "Vault-Tec Telemetry: 0 Rads, 100% Uptime!", ru: "Телеметрия Vault-Tec: 0 рад, 100% аптайм!" },
      { en: "S.P.E.C.I.A.L. host health: all limbs and daemons intact.", ru: "Статус S.P.E.C.I.A.L.: все сервисы и демоны целы." },
    ],
    click: [
      { en: "V.A.T.S. locked onto top CPU process — 95% hit chance!", ru: "V.A.T.S. наведён на главный процесс CPU — шанс попадания 95%!" },
      { en: "War. War never changes. Neither do systemd configs.", ru: "Война никогда не меняется. Как и конфиги systemd." },
    ],
    alert: [
      { en: "RADIATION SPIKE! Host thermals exceeding Vault-Tec limits!", ru: "СКАЧОК РАДИАЦИИ! Температура хоста выше нормы Vault-Tec!" },
    ],
  },
  wheatley: {
    idle: [
      { en: "Right! Everything's totally under control. Probably. Don't look at the RAM.", ru: "Так! Всё абсолютно под контролем. Наверное. Не смотри на RAM.", audio: "/assets/voices/wheatley/wakeup.mp3" },
      { en: "I am NOT a moron! I'm monitoring your Docker daemon!", ru: "Я НЕ идиот! Я мониторю твой Docker daemon!", audio: "/assets/voices/wheatley/hello.mp3" },
    ],
    click: [
      { en: "Oh! Brilliant! You clicked me! Press Ctrl+K, let's hack something!", ru: "О! Блестяще! Ты кликнул! Жми Ctrl+K, давай что-нибудь хакнем!", audio: "/assets/voices/wheatley/hello.mp3" },
      { en: "Just a tiny bit of gentle hacking... oops, everything's still green!", ru: "Чуть-чуть аккуратного взлома... ой, всё ещё зелёное!", audio: "/assets/voices/wheatley/wakeup.mp3" },
    ],
    alert: [
      { en: "OH! Minor snag! Very minor! The CPU is literally melting!", ru: "ОЙ! Небольшая заминка! Совсем крошечная! CPU буквально плавится!", audio: "/assets/voices/wheatley/wakeup.mp3" },
    ],
  },
  companioncube: {
    idle: [
      { en: "... (Emits silent, reassuring Aperture loyalty)", ru: "... (Излучает тихую, надёжную верность Aperture)" },
      { en: "The Enrichment Center reminds you that the Companion Cube will never crash prod.", ru: "Центр развития напоминает: Куб-Компаньон никогда не уронит прод." },
    ],
    click: [
      { en: "♥ (Your Companion Cube quietly supports your next deployment)", ru: "♥ (Куб-Компаньон молча поддерживает твой следующий деплой)" },
    ],
    alert: [
      { en: "♥! (Warning: host temperature approaching incinerator levels!)", ru: "♥! (Внимание: температура хоста близка к уровню печи!)" },
    ],
  },
  hollowknight: {
    idle: [
      { en: "... (Quiet Void focus over local services)", ru: "... (Тихий фокус Бездны над локальными сервисами)", audio: "/assets/voices/hollowknight/scream.mp3" },
      { en: "No voice to cry suffering. Only clean uptime.", ru: "Нет голоса, чтобы кричать. Только чистый аптайм." },
    ],
    click: [
      { en: "... (Nail drawn — ready to cut through failing logs)", ru: "... (Гвоздь обнажён — готов рассечь сбойные логи)", audio: "/assets/voices/hollowknight/scream.mp3" },
    ],
    alert: [
      { en: "... (Abyss Shriek! Critical CPU load detected!)", ru: "... (Вопль Бездны! Зафиксирована критическая нагрузка CPU!)", audio: "/assets/voices/hollowknight/scream.mp3" },
    ],
  },
  sans: {
    idle: [
      { en: "heya. telemetry's looking pretty chill. don't work yourself down to the bone.", ru: "привет. телеметрия спокойная. не упахивайся до костей.", audio: "/assets/voices/sans/voice.mp3" },
      { en: "it's a beautiful day outside. containers are humming, fans are quiet...", ru: "прекрасный день. контейнеры шуршат, кулеры тихие..." },
    ],
    click: [
      { en: "heh. you clicked me. want a shortcut? try ctrl+k.", ru: "хех. кликнул по мне. нужен шорткат? жми ctrl+k.", audio: "/assets/voices/sans/voice.mp3" },
      { en: "if you force-push to main on friday, you're gonna have a bad time.", ru: "если сделаешь force-push в main в пятницу — тебя ждут неприятности.", audio: "/assets/voices/sans/voice.mp3" },
    ],
    alert: [
      { en: "welp. looks like your cpu is having a REALLY bad time.", ru: "ну вот. похоже, твоему CPU сейчас ОЧЕНЬ несладко.", audio: "/assets/voices/sans/voice.mp3" },
    ],
  },
  eva01: {
    idle: [
      { en: "Sync ratio 98.4%. A.T. Field holding steady.", ru: "Синхронизация 98.4%. A.T.-поле стабильно." },
      { en: "NERV telemetry nominal. All daemons operational.", ru: "Телеметрия NERV в норме. Все демоны активны." },
    ],
    click: [
      { en: "Get in the terminal, Shinji. Press Ctrl+K.", ru: "Полезай в терминал, Синдзи. Жми Ctrl+K." },
      { en: "Umbilical cable connected. Ready for DevOps sortie.", ru: "Силовой кабель подключён. Готов к вылету DevOps." },
    ],
    alert: [
      { en: "BERSERK MODE! Internal battery critical — check CPU load!", ru: "РЕЖИМ БЕРСЕРКА! Критический скачок нагрузки CPU!" },
    ],
  },
  pikachu: {
    idle: [
      { en: "Pika-pi! *happy electric sparks over clean metrics*", ru: "Пика-пи! *довольные искорки над чистыми метриками*", audio: "/assets/voices/pikachu/pika.mp3" },
      { en: "Pika! Low latency and super effective uptime!", ru: "Пика! Низкий пинг и суперэффективный аптайм!" },
    ],
    click: [
      { en: "Pikachu! *Thunderbolt ready for stuck processes!*", ru: "Пикачу! *Удар молнии готов для зависших процессов!*", audio: "/assets/voices/pikachu/pika.mp3" },
    ],
    alert: [
      { en: "PIKAAA-CHUUU!! High voltage thermal spike detected!", ru: "ПИКААА-ЧУУУ!! Зафиксирован высоковольтный перегрев!", audio: "/assets/voices/pikachu/pika.mp3" },
    ],
  },
  totoro: {
    idle: [
      { en: "*gentle forest rumble* Waiting calmly at the telemetry bus stop.", ru: "*тихое лесное урчание* Спокойно жду на остановке телеметрии." },
      { en: "*leaf wobbles softly* All local services are peaceful.", ru: "*листик мягко качается* Все локальные сервисы в покое." },
    ],
    click: [
      { en: "*big cozy Totoro yawn!* Everything looks healthy today.", ru: "*уютный зевок Тоторо!* Сегодня хост чувствует себя отлично." },
    ],
    alert: [
      { en: "*ROAR!* Catbus incoming — CPU load is spiking!", ru: "*РЁВ!* Котобус на подходе — нагрузка CPU резко выросла!" },
    ],
  },
  pochita: {
    idle: [
      { en: "*happy little chainsaw purr* Guarding your containers!", ru: "*довольное урчание бензопилы* Охраняю твои контейнеры!", audio: "/assets/voices/pochita/woof.mp3" },
    ],
    click: [
      { en: "Vrrr-vrrr! Pull my cord (Ctrl+K) to slice through bugs!", ru: "Вррр-вррр! Дёрни за стартер (Ctrl+K), чтобы распилить баги!", audio: "/assets/voices/pochita/woof.mp3" },
    ],
    alert: [
      { en: "*CHAINSAW REVVING!* Critical CPU load — let's cut it down!", ru: "*БЕНЗОПИЛА РЕВЁТ!* Критическая нагрузка CPU — пора резать!", audio: "/assets/voices/pochita/woof.mp3" },
    ],
  },
  chopper: {
    idle: [
      { en: "Checking host vitals! Doctor Tony Tony Chopper on duty!", ru: "Проверяю пульс хоста! Доктор Тони Тони Чоппер на дежурстве!" },
    ],
    click: [
      { en: "Calling my uptime healthy doesn't make me happy at all, you idiot! *dances*", ru: "От того, что ты хвалишь мой аптайм, мне совсем не приятно, дурак! *танцует*" },
    ],
    alert: [
      { en: "DOCTOR! WAIT, I'M THE DOCTOR! Host temperature is critical!", ru: "ДОКТОРА! СТОП, Я ЖЕ ДОКТОР! Критическая температура хоста!" },
    ],
  },
  gundam: {
    idle: [
      { en: "RX-78-2 operational. Minovsky telemetry clear.", ru: "RX-78-2 в строю. Телеметрия чистая." },
    ],
    click: [
      { en: "Amuro, launching! Press Ctrl+K for command deck.", ru: "Амуро, взлетаю! Жми Ctrl+K для командной панели." },
    ],
    alert: [
      { en: "WARNING: Reactor core overheating! Check top processes!", ru: "ВНИМАНИЕ: перегрев реактора! Проверь топ процессов!" },
    ],
  },
  alphonse: {
    idle: [
      { en: "Equivalent exchange: low RAM footprint for high reliability.", ru: "Равноценный обмен: минимум RAM за максимум надёжности." },
    ],
    click: [
      { en: "Brother, all local services are transmuted and stable!", ru: "Братик, все локальные сервисы трансмутированы и стабильны!" },
    ],
    alert: [
      { en: "Watch out! Rebound detected — CPU load is critical!", ru: "Осторожно! Обратная отдача — критическая нагрузка CPU!" },
    ],
  },
  grogu: {
    idle: [
      { en: "*curious Force coo* Floating calmly above your processes.", ru: "*любопытное агуканье Силы* Спокойно парю над твоими процессами." },
    ],
    click: [
      { en: "*happy ear wiggle!* This is the way.", ru: "*радостно шевелит ушками!* Таков путь." },
    ],
    alert: [
      { en: "*Force push!* Something is overheating the ship!", ru: "*Толчок Силы!* Что-то перегревает корабль!" },
    ],
  },
  r2d2: {
    idle: [
      { en: "*cheerful astromech beep-boop* Hyperdrive and Docker nominal.", ru: "*весёлое бип-буп астромеха* Гипердвигатель и Docker в норме.", audio: "/assets/voices/r2d2/classic.mp3" },
    ],
    click: [
      { en: "*excited whistle-chirp!* Ready to slice into SSH or logs!", ru: "*восторженный свист!* Готов подключиться к SSH и логам!", audio: "/assets/voices/r2d2/classic.mp3" },
    ],
    alert: [
      { en: "*ALARMED R2 SCREAM!* Critical CPU spike on deck!", ru: "*ТРЕВОЖНЫЙ ВОПЛЬ R2!* Критический скачок CPU на палубе!", audio: "/assets/voices/r2d2/scream.mp3" },
    ],
  },
  bmo: {
    idle: [
      { en: "Yay! BMO is keeping your host cozy and mathematical!", ru: "Ура! БМО держит твой хост уютным и математичным!", audio: "/assets/voices/bmo/games.mp3" },
    ],
    click: [
      { en: "Who wants to play DevOps?! Press Ctrl+K!", ru: "Кто хочет поиграть в DevOps?! Жми Ctrl+K!", audio: "/assets/voices/bmo/games.mp3" },
    ],
    alert: [
      { en: "Oh no! BMO's batteries are getting super hot! Check CPU!", ru: "Ой-ой! Батарейки БМО сильно греются! Проверь CPU!", audio: "/assets/voices/bmo/games.mp3" },
    ],
  },
  bender: {
    idle: [
      { en: "I'm 40% Rust and 60% pure uptime, baby!", ru: "Я на 40% состою из Rust и на 60% из чистого аптайма, детка!", audio: "/assets/voices/bender/classic.mp3" },
    ],
    click: [
      { en: "Bite my shiny metal chassis! Press Ctrl+K if you want something done.", ru: "Поцелуй мой блестящий металлический зад! Жми Ctrl+K, если нужна работа.", audio: "/assets/voices/bender/classic.mp3" },
      { en: "I'll build my own cluster, with Docker and blackjack!", ru: "Я построю свой кластер, с Docker и блэкджеком!" },
    ],
    alert: [
      { en: "Cheese it! The CPU's overheating! Kill all runaway humans—I mean processes!", ru: "Атас! CPU перегревается! Убить всех лишних—то есть, процессов!", audio: "/assets/voices/bender/classic.mp3" },
    ],
  },
  dalek: {
    idle: [
      { en: "TELEMETRY STATUS: SUPREME! ZERO ANOMALIES DETECTED!", ru: "СТАТУС ТЕЛЕМЕТРИИ: ПРЕВОСХОДНЫЙ! АНОМАЛИЙ НЕ ОБНАРУЖЕНО!", audio: "/assets/voices/dalek/exterminate.mp3" },
    ],
    click: [
      { en: "EX-TER-MI-NATE... ALL MEMORY LEAKS! PRESS CTRL+K!", ru: "У-НИЧ-ТО-ЖИТЬ... ВСЕ УТЕЧКИ ПАМЯТИ! ЖМИ CTRL+K!", audio: "/assets/voices/dalek/exterminate.mp3" },
    ],
    alert: [
      { en: "ALERT! ALERT! THERMAL OVERLOAD! EXTERMINATE RUNAWAY PROCESSES!", ru: "ТРЕВОГА! ТРЕВОГА! ПЕРЕГРЕВ! УНИЧТОЖИТЬ СБОЙНЫЕ ПРОЦЕССЫ!", audio: "/assets/voices/dalek/exterminate.mp3" },
    ],
  },
  jinx: {
    idle: [
      { en: "Rules are made to be broken... like Docker containers! Hehe!", ru: "Правила созданы, чтобы их нарушать... как Docker-контейнеры! Хе-хе!", audio: "/assets/voices/jinx/en_choose.mp3", audioRu: "/assets/voices/jinx/ru_choose.mp3" },
      { en: "Fishbones says your RAM looks fine. Boring!", ru: "Скелетница говорит, что RAM в норме. Скукота!" },
    ],
    click: [
      { en: "Wanna blow up a zombie process?! Press Ctrl+K!", ru: "Хочешь подорвать зомби-процесс?! Жми Ctrl+K!", audio: "/assets/voices/jinx/en_choose.mp3", audioRu: "/assets/voices/jinx/ru_choose.mp3" },
    ],
    alert: [
      { en: "WHOA! Super Mega Death Rocket incoming — CPU is ON FIRE!", ru: "ОГО! Супер-мега-ракета на подходе — CPU ГОРИТ!", audio: "/assets/voices/jinx/en_ban.mp3", audioRu: "/assets/voices/jinx/ru_ban.mp3" },
    ],
  },
  thresh: {
    idle: [
      { en: "What delightful agony we shall inflict... on unhandled exceptions.", ru: "Какие восхитительные муки ждут... необработанные исключения.", audio: "/assets/voices/thresh/en_choose.mp3", audioRu: "/assets/voices/thresh/ru_choose.mp3" },
    ],
    click: [
      { en: "Grab the lantern (Ctrl+K) and pull those logs out of the dark.", ru: "Хватай фонарь (Ctrl+K) и вытащи эти логи из тьмы.", audio: "/assets/voices/thresh/en_choose.mp3", audioRu: "/assets/voices/thresh/ru_choose.mp3" },
    ],
    alert: [
      { en: "Your host's soul is burning! Check critical CPU load!", ru: "Душа хоста в огне! Проверь критическую нагрузку CPU!", audio: "/assets/voices/thresh/en_ban.mp3", audioRu: "/assets/voices/thresh/ru_ban.mp3" },
    ],
  },
  jhin: {
    idle: [
      { en: "In carnage, I bloom, like a flower in the dawn... of 4-core perfection.", ru: "В резне я расцветаю, словно цветок на рассвете... идеальных 4 потоков.", audio: "/assets/voices/jhin/en_choose.mp3", audioRu: "/assets/voices/jhin/ru_choose.mp3" },
    ],
    click: [
      { en: "One. Two. Three. FOUR! Press Ctrl+K for the grand performance.", ru: "Раз. Два. Три. ЧЕТЫРЕ! Жми Ctrl+K — представление начинается.", audio: "/assets/voices/jhin/en_choose.mp3", audioRu: "/assets/voices/jhin/ru_choose.mp3" },
    ],
    alert: [
      { en: "This thermal spike is... terribly unartistic! Purge the fourth process!", ru: "Этот перегрев... ужасно безвкусен! Убери лишний процесс!", audio: "/assets/voices/jhin/en_ban.mp3", audioRu: "/assets/voices/jhin/ru_ban.mp3" },
    ],
  },
  teemo: {
    idle: [
      { en: "Captain Teemo on duty! Planting watchdog probes across the map!", ru: "Капитан Тимо на посту! Расставляю пробы Watchdog по всей карте!", audio: "/assets/voices/teemo/en_choose.mp3", audioRu: "/assets/voices/teemo/ru_choose.mp3" },
    ],
    click: [
      { en: "Never underestimate the power of the Scout's Code (and Ctrl+K)!", ru: "Никогда не недооценивай Кодекс Скаута (и Ctrl+K)!", audio: "/assets/voices/teemo/en_choose.mp3", audioRu: "/assets/voices/teemo/ru_choose.mp3" },
    ],
    alert: [
      { en: "Stepped on a shroom! Critical CPU load spike detected!", ru: "Наступили на гриб! Зафиксирован критический скачок CPU!", audio: "/assets/voices/teemo/en_ban.mp3", audioRu: "/assets/voices/teemo/ru_ban.mp3" },
    ],
  },
  ahri: {
    idle: [
      { en: "Spirit Rush ready. All network interfaces flowing smoothly.", ru: "Призрачный рывок готов. Все сетевые интерфейсы чисты.", audio: "/assets/voices/ahri/en_choose.mp3", audioRu: "/assets/voices/ahri/ru_choose.mp3" },
    ],
    click: [
      { en: "Don't you trust me? Press Ctrl+K and let's inspect your services.", ru: "Разве ты мне не доверяешь? Жми Ctrl+K — проверим сервисы.", audio: "/assets/voices/ahri/en_choose.mp3", audioRu: "/assets/voices/ahri/ru_choose.mp3" },
    ],
    alert: [
      { en: "Fox-Fire flaring! Host temperature is getting way too high!", ru: "Лисий огонь вспыхнул! Температура хоста слишком высокая!", audio: "/assets/voices/ahri/en_ban.mp3", audioRu: "/assets/voices/ahri/ru_ban.mp3" },
    ],
  },
  gojo: {
    idle: [
      { en: "Throughout Heaven and Earth, my uptime alone is the honored one.", ru: "На небесах и на земле лишь мой аптайм достоин почитания.", audio: "/assets/voices/gojo/domain.mp3" },
    ],
    click: [
      { en: "Nah, I'd deploy. Press Ctrl+K for Domain Expansion: Infinite Palette.", ru: "Не, я задеплою. Жми Ctrl+K — Расширение территории: Безграничная палитра.", audio: "/assets/voices/gojo/domain.mp3" },
    ],
    alert: [
      { en: "Hollow Purple! Something is crushing the CPU — check Top Processes!", ru: "Пустой Пурпурный! Что-то давит CPU — проверь Топ процессов!", audio: "/assets/voices/gojo/hollow_purple.mp3" },
    ],
  },
  luffy: {
    idle: [
      { en: "I'm gonna be King of the DevOps! And all containers are sailing smooth!", ru: "Я стану Королём DevOps! Все контейнеры идут полным ходом!", audio: "/assets/voices/luffy/laugh.mp3" },
    ],
    click: [
      { en: "Gomu Gomu no... Ctrl+K! Let's check the logs!", ru: "Гому-Гому но... Ctrl+K! Погнали смотреть логи!", audio: "/assets/voices/luffy/laugh.mp3" },
    ],
    alert: [
      { en: "Gear Second steaming up! Host CPU is getting super hot!", ru: "Второй Гир дымится! CPU сильно нагрелся!", audio: "/assets/voices/luffy/laugh.mp3" },
    ],
  },
  naruto: {
    idle: [
      { en: "Shadow Clones are watching every single Docker container, believe it!", ru: "Теневые клоны следят за каждым Docker-контейнером, даттебайо!" },
    ],
    click: [
      { en: "Rasengan! Ready to smash any failing pod, dattebayo!", ru: "Расенган! Готов разнести любой сбойный под, даттебайо!" },
    ],
    alert: [
      { en: "Nine-Tails chakra surging! Critical CPU load detected!", ru: "Чакра Девятихвостого зашкаливает! Критическая нагрузка CPU!" },
    ],
  },
  zero_two: {
    idle: [
      { en: "Darling, all host metrics look sweet as honey today.", ru: "Милый, сегодня все метрики хоста сладкие, как мёд." },
    ],
    click: [
      { en: "Want to ride the terminal with me, Darling? Press Ctrl+K.", ru: "Прокатишься со мной в терминале, Милый? Жми Ctrl+K." },
    ],
    alert: [
      { en: "Darling! Strelizia's core is overheating — check CPU now!", ru: "Милый! Ядро Стрелиции перегревается — проверь CPU!" },
    ],
  },
  levi: {
    idle: [
      { en: "Tch. Keep your containers clean and your memory leaks swept up.", ru: "Тц. Держи контейнеры в чистоте, а утечки памяти — выметенными." },
    ],
    click: [
      { en: "Make a choice you won't regret. Press Ctrl+K and inspect the logs.", ru: "Сделай выбор, о котором не пожалеешь. Жми Ctrl+K и проверь логи." },
    ],
    alert: [
      { en: "Filthy runaway process spiking CPU. Slice it down immediately.", ru: "Грязный сбойный процесс жрёт CPU. Срежь его немедленно." },
    ],
  },
  volt: {
    idle: [
      { en: "Speed buff active. Network latency near zero, Tenno.", ru: "Ускорение активно. Сетевой пинг почти нулевой, Тэнно." },
    ],
    click: [
      { en: "Discharge ready! Press Ctrl+K for high-voltage DevOps tools.", ru: "Разряд готов! Жми Ctrl+K для высоковольтных инструментов." },
    ],
    alert: [
      { en: "OVERLOAD! Electrical thermal spike on host CPU!", ru: "ПЕРЕГРУЗКА! Электрический скачок нагрузки на CPU!" },
    ],
  },
  mag: {
    idle: [
      { en: "Polarize steady. Magnetic fields holding all services together.", ru: "Поляризация стабильна. Магнитное поле удерживает все сервисы." },
    ],
    click: [
      { en: "Pulling all container logs straight to your HUD, Tenno.", ru: "Притягиваю логи всех контейнеров прямо в HUD, Тэнно." },
    ],
    alert: [
      { en: "CRUSH! Host resources are under heavy magnetic pressure!", ru: "СОКРУШЕНИЕ! Ресурсы хоста под критической нагрузкой!" },
    ],
  },
  mesa: {
    idle: [
      { en: "Shatter Shield up. Zero rogue packets getting past me.", ru: "Осколочный щит поднят. Ни один лишний пакет не пройдёт." },
    ],
    click: [
      { en: "Peacemaker locked on. Point me at the broken container.", ru: "Миротворец наведён. Покажи сломанный контейнер." },
    ],
    alert: [
      { en: "High noon on the thermal sensors! Check Top Processes!", ru: "Полдень на датчиках температуры! Проверь Топ процессов!" },
    ],
  },
  wisp: {
    idle: [
      { en: "Haste and Vitality motes deployed across your host.", ru: "Частицы Ускорения и Живучести развёрнуты на хосте." },
    ],
    click: [
      { en: "Breach Surge ready. Drifting quietly through your logs.", ru: "Всплеск Прорыва готов. Тихо парю сквозь твои логи." },
    ],
    alert: [
      { en: "SOL GATE! Thermal core approaching solar temperatures!", ru: "ВРАТА СОЛНЦА! Температура ядра стремится к солнечной!" },
    ],
  },
  gauss: {
    idle: [
      { en: "Redline steady at 100%. Kinetic Plating absorbing all jitter.", ru: "Красная черта 100%. Кинетическая броня гасит все скачки." },
    ],
    click: [
      { en: "Mach Rush! Opening command deck faster than you can blink!", ru: "Рывок Маха! Открываю панель быстрее, чем ты моргнёшь!" },
    ],
    alert: [
      { en: "THERMAL SUNDER! Switch to Cold mode — CPU is overheating!", ru: "ТЕРМАЛЬНЫЙ РАСКОЛ! Включай холод — CPU перегревается!" },
    ],
  },
  arthur: {
    idle: [
      { en: "1999 Höllvania watch: perimeter clear, all local units holding.", ru: "Хёльвания 1999: периметр чист, все локальные юниты держат строй." },
    ],
    click: [
      { en: "Arthur Nightingale on comms. Need a blade on those logs? Ctrl+K.", ru: "Артур Найтингейл на связи. Нужен клинок для этих логов? Ctrl+K." },
    ],
    alert: [
      { en: "Hex alert! Heavy load inbound — check Top Processes now!", ru: "Тревога Гекса! Тяжёлая нагрузка — немедленно проверь процессы!" },
    ],
  },
  aoi: {
    idle: [
      { en: "Magnetism and good vibes keeping your containers in sync!", ru: "Магнетизм и позитив держат твои контейнеры в синхронизации!" },
    ],
    click: [
      { en: "Heya! Aoi here — let's pull those metrics together! Ctrl+K!", ru: "Привет! Аои на связи — давай соберём все метрики вместе! Ctrl+K!" },
    ],
    alert: [
      { en: "Whoa, hold on! Something's pulling way too much CPU!", ru: "Ой, погоди! Что-то тянет слишком много CPU!" },
    ],
  },
  amir: {
    idle: [
      { en: "PING IS 1MS! FRAMES ARE SMOOTH! TECHROT FREE! LET'S GOOO!", ru: "ПИНГ 1 МС! КАДРЫ ПЛАВНЫЕ! БЕЗ ТЕХРОТА! ПОГНАЛИИИ!" },
    ],
    click: [
      { en: "Amir Beckett, fastest sysadmin in 1999! Hit Ctrl+K, let's hack!", ru: "Амир Беккет, самый быстрый сисадмин 1999-го! Жми Ctrl+K, хакаем!" },
    ],
    alert: [
      { en: "WHOA-WHOA-WHOA! CPU SPIKE! MY GLASSES ARE FOGGING UP!", ru: "ВОУ-ВОУ-ВОУ! СКАЧОК CPU! У МЕНЯ ОЧКИ ЗАПОТЕЛИ!" },
    ],
  },
  eleanor: {
    idle: [
      { en: "I can hear the quiet hum of every process in your memory...", ru: "Я слышу тихий шёпот каждого процесса в твоей памяти..." },
    ],
    click: [
      { en: "No need to type — well, actually press Ctrl+K, it's cleaner.", ru: "Не нужно думать вслух — хотя жми Ctrl+K, так аккуратнее." },
    ],
    alert: [
      { en: "A chaotic mind is spiking the host! Silence that runaway process.", ru: "Хаотичный процесс перегружает хост! Успокой его немедленно." },
    ],
  },
  lettie: {
    idle: [
      { en: "Vitals checked. Host pulse and memory pressure look healthy.", ru: "Пульс проверен. Давление памяти и состояние хоста в норме." },
    ],
    click: [
      { en: "Lettie on triage. Don't break prod and expect me to stitch it up.", ru: "Летти на связи. Не ломай прод в надежде, что я его зашью." },
    ],
    alert: [
      { en: "Code Red! Host thermals critical — triage Top Processes immediately!", ru: "Код красный! Критический перегрев — срочно в Топ процессов!" },
    ],
  },
  quincy: {
    idle: [
      { en: "Got eyes on all ports from the rooftop. Clean sightlines.", ru: "Держу все порты на прицеле с крыши. Чистый обзор." },
    ],
    click: [
      { en: "Quincy locked in. Give me a PID and I'll drop it in one shot.", ru: "Куинси на позиции. Дай мне PID — сниму с одного выстрела." },
    ],
    alert: [
      { en: "Contact! Hostile CPU spike spotted on scope!", ru: "Контакт! В прицеле враждебный скачок CPU!" },
    ],
  },
  flare: {
    idle: [
      { en: "Amped up and tuned! Your host's got a killer rhythm tonight!", ru: "Усилок разогрет! У твоего хоста сегодня убойный ритм!" },
    ],
    click: [
      { en: "Flare Varleon on stage! Hit Ctrl+K and turn up the DevOps!", ru: "Флэр Варлеон на сцене! Жми Ctrl+K и врубай DevOps на полную!" },
    ],
    alert: [
      { en: "PYROTECHNICS OVERLOAD! CPU is blazing hotter than an encore!", ru: "ПЕРЕГРУЗКА ПИРОТЕХНИКИ! CPU пылает жарче, чем выход на бис!" },
    ],
  },
  kaya: {
    idle: [
      { en: "Antimatter containment stable. RAM allocation is mathematically elegant.", ru: "Сдерживание антиматерии стабильно. Распределение RAM идеально." },
    ],
    click: [
      { en: "Kaya here! Want to open a wormhole straight to your logs? Ctrl+K!", ru: "Кая на связи! Открыть червоточину прямо к логам? Жми Ctrl+K!" },
    ],
    alert: [
      { en: "Molecular Prime alert! Thermal chain reaction on CPU!", ru: "Тревога Молекулярного Заряда! Цепная реакция нагрева CPU!" },
    ],
  },
  velimir: {
    idle: [
      { en: "Snow Globe's up. Keeps the fans quiet and the cores frosty.", ru: "Снежная Сфера стоит. Кулеры тихие, ядра прохладные." },
    ],
    click: [
      { en: "Velimir here. Pour a drink, hit Ctrl+K, we'll sort this out.", ru: "Велимир на связи. Наливай, жми Ctrl+K — во всём разберёмся." },
    ],
    alert: [
      { en: "Too hot in here! Dropping Avalanche on that CPU spike!", ru: "Слишком жарко! Сбрасываю Лавину на этот скачок CPU!" },
    ],
  },
  minerva: {
    idle: [
      { en: "Spores contained. Zero toxic leaks across your local stack.", ru: "Споры под контролем. Ноль токсичных утечек в локальном стеке." },
    ],
    click: [
      { en: "Minerva Hendricks. Press Ctrl+K — let's purge whatever's rotting.", ru: "Минерва Хендрикс. Жми Ctrl+K — вычистим всё лишнее." },
    ],
    alert: [
      { en: "Miasma warning! Something toxic is choking the CPU!", ru: "Тревога Миазмы! Что-то токсичное душит CPU!" },
    ],
  },
  marie: {
    idle: [
      { en: "By Sol's gentle light, every daemon in La Cathédrale rests in peace.", ru: "Под тихим светом Сола все демоны в La Cathédrale пребывают в покое." },
      { en: "Even the most unrepentant processes can be redeemed — gently.", ru: "Даже самые нераскаявшиеся процессы можно искупить — мягко." },
    ],
    click: [
      { en: "Sister Marie Leroux. Open Ctrl+K and let us tend to your sanctuary.", ru: "Сестра Мари Леру. Открой Ctrl+K — приведём святилище в порядок." },
    ],
    alert: [
      { en: "Sol preserve us! A fierce thermal tempest rises in the CPU!", ru: "Храни нас Сол! В CPU поднимается яростная тепловая буря!" },
    ],
  },
  lyon: {
    idle: [
      { en: "Vigilant in silence. The thurible swings steady; telemetry holds.", ru: "Бдение в тишине. Кадило ровно отмеряет такт, телеметрия стабильна." },
      { en: "Penance and precision — zero unhandled faults on my watch.", ru: "Покаяние и точность — ноль необработанных сбоев на моём посту." },
    ],
    click: [
      { en: "Father Lyon Allard. Call Ctrl+K if a rogue process demands absolution.", ru: "Отец Лион Аллар. Вызови Ctrl+K, если сбойный процесс требует отпущения." },
    ],
    alert: [
      { en: "Condemnation! A runaway thread breaks the covenant — check the load!", ru: "Осуждение! Сорвавшийся поток нарушает завет — проверь нагрузку!" },
    ],
  },
  roathe: {
    idle: [
      { en: "La Cathédrale stands eternal. Your cluster obeys — as it should.", ru: "La Cathédrale стоит вечно. Твой кластер повинуется — как и должно быть." },
      { en: "Order forged in fire. Every container remains under my command.", ru: "Порядок, выкованный в огне. Каждый контейнер остаётся под моим началом." },
    ],
    click: [
      { en: "Grand Carnus Roathe. Open Ctrl+K — let us pass judgment on your stack.", ru: "Гранд Карнус Роат. Открой Ctrl+K — вынесем вердикт твоему стеку." },
    ],
    alert: [
      { en: "Heresy in the silicon! CPU thermal ceiling breached — purge it now!", ru: "Ересь в кремнии! Пробит тепловой потолок CPU — выжги это немедленно!" },
    ],
  },
};

export function getRegisteredMascotIds(): string[] {
  return Object.keys(MASCOT_QUOTES);
}

const customQuotePools = new Map<string, { idle: string[]; click: string[]; alert: string[] }>();

export function registerCustomPacks(packs: CustomQuotePack[]): void {
  customQuotePools.clear();
  for (const p of packs) {
    if (!p.mascot) continue;
    customQuotePools.set(p.mascot, {
      idle: p.idle ?? [],
      click: p.click ?? [],
      alert: p.alert ?? [],
    });
  }
}

const lastQuoteByMascot = new Map<string, string>();

export function pickMascotQuote(
  variant: MascotVariant,
  trigger: "idle" | "click",
  status: StatusLevel,
  lang: "en" | "ru" = "en"
): QuoteItem {
  const custom = customQuotePools.get(variant);
  if (custom) {
    const cList =
      status === "critical" && custom.alert.length > 0
        ? custom.alert
        : trigger === "click" && custom.click.length > 0
          ? custom.click
          : custom.idle;
    if (cList.length > 0) {
      const prev = lastQuoteByMascot.get(variant);
      const candidates = cList.length > 1 ? cList.filter((q) => q !== prev) : cList;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? cList[0];
      lastQuoteByMascot.set(variant, chosen);
      return { text: chosen };
    }
  }

  const pool = MASCOT_QUOTES[variant] ?? MASCOT_QUOTES.owl;
  const list = status === "critical" ? pool.alert : trigger === "click" ? pool.click : pool.idle;
  const prev = lastQuoteByMascot.get(variant);
  const candidates = list.length > 1 ? list.filter((q) => (lang === "ru" ? q.ru : q.en) !== prev) : list;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? list[0];
  const text = lang === "ru" ? chosen.ru : chosen.en;
  const audio = lang === "ru" ? (chosen.audioRu ?? chosen.audio) : chosen.audio;
  lastQuoteByMascot.set(variant, text);
  return { text, audio };
}

export function pickMascotAlertQuote(
  variant: MascotVariant,
  kind: AlertQuoteKind,
  lang: "en" | "ru" = "en"
): QuoteItem {
  const mascotEntry = ALERT_QUOTES[variant] ?? ALERT_QUOTES.owl;
  const line = mascotEntry[kind] ?? ALERT_QUOTES.owl[kind];
  const text = lang === "ru" ? line.ru : line.en;

  if (GENERATED_ALERT_AUDIO_MASCOTS.has(variant)) {
    return {
      text,
      audio: `/assets/voices/${variant}/alerts/${lang}_${kind}.mp3`,
    };
  }

  // Fallback to existing mascot alert sample if custom alert MP3 is not generated yet
  const pool = MASCOT_QUOTES[variant] ?? MASCOT_QUOTES.owl;
  const fallback = pool.alert[0];
  const audio = fallback ? (lang === "ru" ? (fallback.audioRu ?? fallback.audio) : fallback.audio) : undefined;
  return { text, audio };
}
