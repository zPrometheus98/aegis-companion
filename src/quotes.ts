import type { CustomQuotePack, MascotVariant, StatusLevel } from "./types";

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
      },
      {
        en: "I am a CL4P-TP steward bot, but my friends call me Claptrap! Or they would, if any of them were still alive.",
        ru: "Я робот-стюард CL4P-TP, но друзья зовут меня Железяка! Ну, звали бы, если б не упали в прод.",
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
      },
      {
        en: "+RICOSHOT! Ready to snipe runaway processes.",
        ru: "+RICOSHOT! Готов снять зависшие процессы одним выстрелом.",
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
      },
      {
        en: "Enthusiastic Statement: Point me at a misbehaving pod and I shall terminate it with extreme prejudice!",
        ru: "Восторженное заявление: укажи на сбойный под, и я ликвидирую его с особым удовольствием!",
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
      },
      {
        en: "Aperture Science Enrichment Center reminds you that all Docker containers are still alive.",
        ru: "Центр развития Aperture Science напоминает: все ваши Docker-контейнеры ещё живы.",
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
      },
      {
        en: "You pressed the button. Look at you, sailing through DevOps majestically. Like an eagle. Piloting a blimp.",
        ru: "Ты нажал кнопку. Посмотрите на него — парит над DevOps величественно, как орёл. За штурвалом дирижабля.",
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
      },
      {
        en: "Remarkable. You managed to overheat the CPU again. I'm recording this for science.",
        ru: "Поразительно. Тебе снова удалось перегреть CPU. Записываю это ради науки.",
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
      { en: "... (Heavy metal telemetry riff intensifies)", ru: "... (Тяжёлый метал-рифф телеметрии нарастает)" },
      { en: "Rip and tear... runaway zombie processes.", ru: "Рви и кромсай... зависшие зомби-процессы." },
    ],
    click: [
      { en: "BFG-9000 aimed at the memory leak.", ru: "BFG-9000 наведён на утечку памяти." },
      { en: "Against all the bugs that prod can conjure, we send unto them only you.", ru: "Против всех багов, что породил прод, мы посылаем лишь тебя." },
    ],
    alert: [
      { en: "THE ONLY THING THEY FEAR IS OOM-KILLER! Check CPU now!", ru: "ЕДИНСТВЕННОЕ, ЧЕГО ОНИ БОЯТСЯ — OOM-KILLER! Проверь CPU!" },
    ],
  },
  masterchief: {
    idle: [
      { en: "Cortana? No, just clean local telemetry.", ru: "Кортана? Нет, просто чистая телеметрия хоста." },
      { en: "MJOLNIR shields holding. Uptime nominal.", ru: "Щиты MJOLNIR держат. Аптайм в норме." },
    ],
    click: [
      { en: "Sir, finishing this deploy.", ru: "Сэр, завершаю этот деплой." },
      { en: "I need a weapon. Or Ctrl+K.", ru: "Мне нужно оружие. Или Ctrl+K." },
    ],
    alert: [
      { en: "Shields low! Host CPU and thermals critical!", ru: "Щиты на минимуме! Критическая нагрузка и температура!" },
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
      { en: "Right! Everything's totally under control. Probably. Don't look at the RAM.", ru: "Так! Всё абсолютно под контролем. Наверное. Не смотри на RAM." },
      { en: "I am NOT a moron! I'm monitoring your Docker daemon!", ru: "Я НЕ идиот! Я мониторю твой Docker daemon!" },
    ],
    click: [
      { en: "Oh! Brilliant! You clicked me! Press Ctrl+K, let's hack something!", ru: "О! Блестяще! Ты кликнул! Жми Ctrl+K, давай что-нибудь хакнем!" },
      { en: "Just a tiny bit of gentle hacking... oops, everything's still green!", ru: "Чуть-чуть аккуратного взлома... ой, всё ещё зелёное!" },
    ],
    alert: [
      { en: "OH! Minor snag! Very minor! The CPU is literally melting!", ru: "ОЙ! Небольшая заминка! Совсем крошечная! CPU буквально плавится!" },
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
      { en: "... (Quiet Void focus over local services)", ru: "... (Тихий фокус Бездны над локальными сервисами)" },
      { en: "No voice to cry suffering. Only clean uptime.", ru: "Нет голоса, чтобы кричать. Только чистый аптайм." },
    ],
    click: [
      { en: "... (Nail drawn — ready to cut through failing logs)", ru: "... (Гвоздь обнажён — готов рассечь сбойные логи)" },
    ],
    alert: [
      { en: "... (Abyss Shriek! Critical CPU load detected!)", ru: "... (Вопль Бездны! Зафиксирована критическая нагрузка CPU!)" },
    ],
  },
  sans: {
    idle: [
      { en: "heya. telemetry's looking pretty chill. don't work yourself down to the bone.", ru: "привет. телеметрия спокойная. не упахивайся до костей." },
      { en: "it's a beautiful day outside. containers are humming, fans are quiet...", ru: "прекрасный день. контейнеры шуршат, кулеры тихие..." },
    ],
    click: [
      { en: "heh. you clicked me. want a shortcut? try ctrl+k.", ru: "хех. кликнул по мне. нужен шорткат? жми ctrl+k." },
      { en: "if you force-push to main on friday, you're gonna have a bad time.", ru: "если сделаешь force-push в main в пятницу — тебя ждут неприятности." },
    ],
    alert: [
      { en: "welp. looks like your cpu is having a REALLY bad time.", ru: "ну вот. похоже, твоему CPU сейчас ОЧЕНЬ несладко." },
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
      { en: "Pika-pi! *happy electric sparks over clean metrics*", ru: "Пика-пи! *довольные искорки над чистыми метриками*" },
      { en: "Pika! Low latency and super effective uptime!", ru: "Пика! Низкий пинг и суперэффективный аптайм!" },
    ],
    click: [
      { en: "Pikachu! *Thunderbolt ready for stuck processes!*", ru: "Пикачу! *Удар молнии готов для зависших процессов!*" },
    ],
    alert: [
      { en: "PIKAAA-CHUUU!! High voltage thermal spike detected!", ru: "ПИКААА-ЧУУУ!! Зафиксирован высоковольтный перегрев!" },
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
      { en: "*happy little chainsaw purr* Guarding your containers!", ru: "*довольное урчание бензопилы* Охраняю твои контейнеры!" },
    ],
    click: [
      { en: "Vrrr-vrrr! Pull my cord (Ctrl+K) to slice through bugs!", ru: "Вррр-вррр! Дёрни за стартер (Ctrl+K), чтобы распилить баги!" },
    ],
    alert: [
      { en: "*CHAINSAW REVVING!* Critical CPU load — let's cut it down!", ru: "*БЕНЗОПИЛА РЕВЁТ!* Критическая нагрузка CPU — пора резать!" },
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
      { en: "*cheerful astromech beep-boop* Hyperdrive and Docker nominal.", ru: "*весёлое бип-буп астромеха* Гипердвигатель и Docker в норме." },
    ],
    click: [
      { en: "*excited whistle-chirp!* Ready to slice into SSH or logs!", ru: "*восторженный свист!* Готов подключиться к SSH и логам!" },
    ],
    alert: [
      { en: "*ALARMED R2 SCREAM!* Critical CPU spike on deck!", ru: "*ТРЕВОЖНЫЙ ВОПЛЬ R2!* Критический скачок CPU на палубе!" },
    ],
  },
  bmo: {
    idle: [
      { en: "Yay! BMO is keeping your host cozy and mathematical!", ru: "Ура! БМО держит твой хост уютным и математичным!" },
    ],
    click: [
      { en: "Who wants to play DevOps?! Press Ctrl+K!", ru: "Кто хочет поиграть в DevOps?! Жми Ctrl+K!" },
    ],
    alert: [
      { en: "Oh no! BMO's batteries are getting super hot! Check CPU!", ru: "Ой-ой! Батарейки БМО сильно греются! Проверь CPU!" },
    ],
  },
  bender: {
    idle: [
      { en: "I'm 40% Rust and 60% pure uptime, baby!", ru: "Я на 40% состою из Rust и на 60% из чистого аптайма, детка!" },
    ],
    click: [
      { en: "Bite my shiny metal chassis! Press Ctrl+K if you want something done.", ru: "Поцелуй мой блестящий металлический зад! Жми Ctrl+K, если нужна работа." },
      { en: "I'll build my own cluster, with Docker and blackjack!", ru: "Я построю свой кластер, с Docker и блэкджеком!" },
    ],
    alert: [
      { en: "Cheese it! The CPU's overheating! Kill all runaway humans—I mean processes!", ru: "Атас! CPU перегревается! Убить всех лишних—то есть, процессов!" },
    ],
  },
  dalek: {
    idle: [
      { en: "TELEMETRY STATUS: SUPREME! ZERO ANOMALIES DETECTED!", ru: "СТАТУС ТЕЛЕМЕТРИИ: ПРЕВОСХОДНЫЙ! АНОМАЛИЙ НЕ ОБНАРУЖЕНО!" },
    ],
    click: [
      { en: "EX-TER-MI-NATE... ALL MEMORY LEAKS! PRESS CTRL+K!", ru: "У-НИЧ-ТО-ЖИТЬ... ВСЕ УТЕЧКИ ПАМЯТИ! ЖМИ CTRL+K!" },
    ],
    alert: [
      { en: "ALERT! ALERT! THERMAL OVERLOAD! EXTERMINATE RUNAWAY PROCESSES!", ru: "ТРЕВОГА! ТРЕВОГА! ПЕРЕГРЕВ! УНИЧТОЖИТЬ СБОЙНЫЕ ПРОЦЕССЫ!" },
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
