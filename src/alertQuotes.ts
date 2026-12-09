// Auto-generated from tools/tts/alert_lines.json by tools/tts/sync_ts.py
import type { MascotVariant } from "./types";

export type AlertQuoteKind =
  | "cpu_critical"
  | "watchdog_down"
  | "watchdog_up"
  | "ci_failed"
  | "timer_done"
  | "monitoring_alert";

export interface BilingualAlertLine {
  en: string;
  ru: string;
}

export const GENERATED_ALERT_AUDIO_MASCOTS = new Set<string>(
  [
  "ahri",
  "allay",
  "alphonse",
  "amir",
  "aoi",
  "arthur",
  "bender",
  "blitz",
  "bmo",
  "bt7274",
  "cat",
  "chopper",
  "claptrap",
  "companioncube",
  "creeper",
  "dalek",
  "doomslayer",
  "eleanor",
  "eva01",
  "excalibur",
  "flare",
  "fox",
  "gauss",
  "ghost",
  "glados",
  "gojo",
  "grogu",
  "gundam",
  "hk47",
  "hollowknight",
  "jhin",
  "jinx",
  "kaya",
  "lettie",
  "levi",
  "luffy",
  "lyon",
  "mag",
  "marie",
  "masterchief",
  "mesa",
  "minerva",
  "naruto",
  "ordis",
  "owl",
  "pikachu",
  "pipboy",
  "pochita",
  "poro",
  "quincy",
  "r2d2",
  "roathe",
  "samus",
  "sans",
  "servoskull",
  "spacemarine",
  "tachikoma",
  "teemo",
  "thresh",
  "totoro",
  "umbra",
  "v1",
  "velimir",
  "volt",
  "wheatley",
  "wisp",
  "zero_two"
]
);

export const ALERT_QUOTES: Record<MascotVariant, Record<AlertQuoteKind, BilingualAlertLine>> = {
  "owl": {
    "cpu_critical": {
      "en": "Attention: CPU load or temperature has crossed the critical threshold.",
      "ru": "Внимание: нагрузка или температура CPU превысила критический порог."
    },
    "watchdog_down": {
      "en": "Watchdog alert: a monitored endpoint is unreachable.",
      "ru": "Тревога Watchdog: отслеживаемый сервис перестал отвечать."
    },
    "watchdog_up": {
      "en": "Watchdog update: the endpoint has recovered and is back online.",
      "ru": "Сводка Watchdog: сервис восстановился и снова в строю."
    },
    "ci_failed": {
      "en": "Continuous integration pipeline failed. Inspect the build logs.",
      "ru": "Сборка CI завершилась с ошибкой. Проверьте логи пайплайна."
    },
    "timer_done": {
      "en": "Focus timer complete. Ready for your next review.",
      "ru": "Таймер фокуса завершён. Время подвести итоги."
    },
    "monitoring_alert": {
      "en": "Critical monitoring alert triggered. Immediate inspection advised.",
      "ru": "Сработал критический алерт мониторинга. Требуется проверка."
    }
  },
  "fox": {
    "cpu_critical": {
      "en": "Whoa, heat signature spiking! Something is chewing through the CPU!",
      "ru": "Ого, датчики горят! Что-то нещадно пожирает CPU!"
    },
    "watchdog_down": {
      "en": "Signal lost! One of our watchdog targets just went dark!",
      "ru": "Сигнал потерян! Одна из целей Watchdog ушла в оффлайн!"
    },
    "watchdog_up": {
      "en": "Target ping is back! Looks like the connection recovered.",
      "ru": "Пинг вернулся! Похоже, связь снова в порядке."
    },
    "ci_failed": {
      "en": "Ouch, the CI build just tripped. Let's hunt down that bug!",
      "ru": "Ай, сборка CI споткнулась. Пора выследить этот баг!"
    },
    "timer_done": {
      "en": "Time's up! Focus sprint finished, ears up!",
      "ru": "Время вышло! Фокус-спринт завершён!"
    },
    "monitoring_alert": {
      "en": "Sharp alert on the radar! Monitoring flagged a critical issue!",
      "ru": "Тревога на радаре! Мониторинг зафиксировал критический сбой!"
    }
  },
  "cat": {
    "cpu_critical": {
      "en": "Hiss! The chassis is getting way too warm. Check your CPU.",
      "ru": "Ш-ш! Корпус слишком горячий. Проверь нагрузку на CPU."
    },
    "watchdog_down": {
      "en": "Meow... that endpoint stopped purring. Watchdog says it's down.",
      "ru": "Мяу... этот сервис перестал отвечать. Watchdog бьёт тревогу."
    },
    "watchdog_up": {
      "en": "Purr. The endpoint is back up. Nap time resumed.",
      "ru": "Мур. Сервис снова работает. Можно дальше дремать."
    },
    "ci_failed": {
      "en": "Someone knocked the CI build off the table. It failed.",
      "ru": "Кто-то смахнул сборку CI со стола. Она упала."
    },
    "timer_done": {
      "en": "Ding! Your focus timer is done. Stretch your paws.",
      "ru": "Дзынь! Таймер фокуса закончился. Пора потянуть лапки."
    },
    "monitoring_alert": {
      "en": "Red laser on the dashboard! Critical monitoring alert!",
      "ru": "Красный маячок на панели! Критический алерт мониторинга!"
    }
  },
  "ghost": {
    "cpu_critical": {
      "en": "A thermal disturbance ripples through the CPU. Systems critical.",
      "ru": "Тепловая аномалия сотрясает CPU. Статус критический."
    },
    "watchdog_down": {
      "en": "A service has vanished into the void. Watchdog reports it down.",
      "ru": "Сервис растворился в пустоте. Watchdog фиксирует обрыв."
    },
    "watchdog_up": {
      "en": "The spectral link is restored. The endpoint lives again.",
      "ru": "Призрачная связь восстановлена. Сервис снова в сети."
    },
    "ci_failed": {
      "en": "The CI pipeline has fallen. Darkness claims the latest build.",
      "ru": "Пайплайн CI пал. Последняя сборка не прошла."
    },
    "timer_done": {
      "en": "The hourglass has emptied. Your focus timer is complete.",
      "ru": "Песок времени истёк. Таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "An ominous signal echoes from monitoring. Critical alert.",
      "ru": "Тревожное эхо из системы мониторинга. Критический алерт."
    }
  },
  "poro": {
    "cpu_critical": {
      "en": "Squeak! Too hot for fluff! CPU is overheating!",
      "ru": "Пи-пи! Слишком жарко для пуха! CPU перегревается!"
    },
    "watchdog_down": {
      "en": "Uh oh! Poro lost the scent! Watchdog target is down!",
      "ru": "Ой-ой! Поро потерял след! Цель Watchdog не отвечает!"
    },
    "watchdog_up": {
      "en": "Yay! Happy hop! The service is back online!",
      "ru": "Ура! Прыг-скок! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "Sad squeak! No Poro-Snax, the CI build failed!",
      "ru": "Грустный писк! Сборка CI упала, снэков не будет!"
    },
    "timer_done": {
      "en": "Ding-ding! Focus timer done! Time for Poro-Snax!",
      "ru": "Динь-динь! Таймер готов! Время вкусняшек!"
    },
    "monitoring_alert": {
      "en": "Brrr! Scary red alert in monitoring! Help!",
      "ru": "Брр! Страшный красный алерт в мониторинге! Помоги!"
    }
  },
  "blitz": {
    "cpu_critical": {
      "en": "Warning! Steam pressure critical! CPU load exceeds safe parameters!",
      "ru": "Внимание! Критическое давление пара! Нагрузка CPU зашкаливает!"
    },
    "watchdog_down": {
      "en": "Rocket Grab missed! Target endpoint is unresponsive!",
      "ru": "Захват не прошёл! Целевой сервис не отвечает!"
    },
    "watchdog_up": {
      "en": "Target reacquired! Endpoint operational once more!",
      "ru": "Цель захвачена снова! Сервис работает в штатном режиме!"
    },
    "ci_failed": {
      "en": "Static Field malfunction! The CI pipeline has failed!",
      "ru": "Сбой статического поля! Пайплайн CI завершился ошибкой!"
    },
    "timer_done": {
      "en": "Chronometer cycle complete. Focus timer finished!",
      "ru": "Цикл хронометра завершён. Таймер фокуса окончен!"
    },
    "monitoring_alert": {
      "en": "Alert! Critical telemetry anomaly detected by monitoring!",
      "ru": "Тревога! Мониторинг зафиксировал критическую аномалию!"
    }
  },
  "servoskull": {
    "cpu_critical": {
      "en": "The Machine Spirit is angered! Thermal limits breached!",
      "ru": "Дух Машины в гневе! Тепловые пределы нарушены!"
    },
    "watchdog_down": {
      "en": "Vox-link severed! A sacred endpoint has fallen silent!",
      "ru": "Вокс-связь прервана! Священный сервис замолчал!"
    },
    "watchdog_up": {
      "en": "Praise the Omnissiah! The vox-link is restored!",
      "ru": "Слава Омниссии! Вокс-связь восстановлена!"
    },
    "ci_failed": {
      "en": "Heresy in the forge! The CI compilation has failed!",
      "ru": "Ересь в кузнице! Сборка CI потерпела крах!"
    },
    "timer_done": {
      "en": "Litany cycle complete. The focus timer has concluded.",
      "ru": "Цикл литании завершён. Таймер фокуса окончен."
    },
    "monitoring_alert": {
      "en": "Critical augur warning! Corruption detected in monitoring!",
      "ru": "Критическое предупреждение аугуров! Сбой в мониторинге!"
    }
  },
  "spacemarine": {
    "cpu_critical": {
      "en": "Brother! The reactor runs hot! Purge the runaway processes!",
      "ru": "Брат! Реактор перегрет! Зачисти лишние процессы!"
    },
    "watchdog_down": {
      "en": "Contact lost! A sector endpoint has fallen to the enemy!",
      "ru": "Связь потеряна! Сервис сектора пал под натиском!"
    },
    "watchdog_up": {
      "en": "The sector is reclaimed! Endpoint back under Imperial control!",
      "ru": "Сектор отбит! Сервис снова под контролем Империума!"
    },
    "ci_failed": {
      "en": "Brother, the CI deployment has failed! Hold the line!",
      "ru": "Брат, сборка CI провалилась! Держать строй!"
    },
    "timer_done": {
      "en": "Vigil complete! The focus timer has ended, Brother!",
      "ru": "Вахта окончена! Таймер фокуса завершён, брат!"
    },
    "monitoring_alert": {
      "en": "Red alert! Critical breach reported by monitoring!",
      "ru": "Боевая тревога! Мониторинг сообщает о критическом сбое!"
    }
  },
  "allay": {
    "cpu_critical": {
      "en": "Chime! Too much heat, too much load! CPU needs a rest!",
      "ru": "Дзинь! Слишком горячо! Процессору нужен отдых!"
    },
    "watchdog_down": {
      "en": "Oh no! The little note block stopped! Service is down!",
      "ru": "О нет! Музыка стихла! Сервис перестал отвечать!"
    },
    "watchdog_up": {
      "en": "Happy chime! The service is singing again!",
      "ru": "Радостный перезвон! Сервис снова поёт!"
    },
    "ci_failed": {
      "en": "Sad chime... the CI build dropped its items and failed.",
      "ru": "Грустный звон... сборка CI рассыпалась и упала."
    },
    "timer_done": {
      "en": "Ting-a-ling! Your focus timer is all done!",
      "ru": "Тин-линь! Твой таймер фокуса полностью готов!"
    },
    "monitoring_alert": {
      "en": "Alarm chime! Monitoring found a critical problem!",
      "ru": "Тревожный звон! Мониторинг нашёл критическую проблему!"
    }
  },
  "creeper": {
    "cpu_critical": {
      "en": "Ssssss... CPU is about to blow! Cool it down!",
      "ru": "Ш-ш-ш... CPU сейчас взорвётся! Охлади его!"
    },
    "watchdog_down": {
      "en": "Boom! That watchdog endpoint just exploded!",
      "ru": "Бабах! Этот сервис Watchdog только что взорвался!"
    },
    "watchdog_up": {
      "en": "Hiss... blocks placed back. The service is up again.",
      "ru": "Ш-ш... блоки поставлены обратно. Сервис снова работает."
    },
    "ci_failed": {
      "en": "Sssss... boom! Your CI build just blew up!",
      "ru": "Ш-ш-ш... бабах! Твоя сборка CI взорвалась!"
    },
    "timer_done": {
      "en": "Tsss! Fuse burned out! Focus timer finished!",
      "ru": "Тссс! Фитиль догорел! Таймер фокуса завершён!"
    },
    "monitoring_alert": {
      "en": "Ssssss! Critical explosion warning in monitoring!",
      "ru": "Ш-ш-ш! Критическая угроза взрыва в мониторинге!"
    }
  },
  "ordis": {
    "cpu_critical": {
      "en": "Operator! CPU temperature is critical—PLEASE DO NOT MELT THE ORBITER!",
      "ru": "Оператор! Температура CPU критическая — ПОЖАЛУЙСТА, НЕ РАСПЛАВЬТЕ ОРБИТЕР!"
    },
    "watchdog_down": {
      "en": "Operator, a watchdog link has been severed! Ordis is—FURIOUS—concerned!",
      "ru": "Оператор, связь с сервисом оборвалась! Ордис в — ЯРОСТИ — беспокойстве!"
    },
    "watchdog_up": {
      "en": "Splendid news, Operator! The endpoint is back online!",
      "ru": "Прекрасные новости, Оператор! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "Operator! The CI build has—EXPLODED—failed! Inspect the logs!",
      "ru": "Оператор! Сборка CI — ВЗОРВАЛАСЬ — провалилась! Проверьте логи!"
    },
    "timer_done": {
      "en": "Operator, your focus timer is complete! Was that productive? Ordis hopes so!",
      "ru": "Оператор, ваш таймер фокуса завершён! Продуктивно поработали? Ордис надеется!"
    },
    "monitoring_alert": {
      "en": "Warning, Operator! Critical alert received from ship monitoring!",
      "ru": "Внимание, Оператор! Получен критический алерт мониторинга!"
    }
  },
  "excalibur": {
    "cpu_critical": {
      "en": "Tenno, the core runs critical! Cut down the rogue processes!",
      "ru": "Тэнно, ядро перегрето! Срежь лишние процессы!"
    },
    "watchdog_down": {
      "en": "Transmission lost. A monitored endpoint has gone dark.",
      "ru": "Передача прервана. Отслеживаемый сервис ушёл в тень."
    },
    "watchdog_up": {
      "en": "Signal restored. The endpoint stands ready once more.",
      "ru": "Сигнал восстановлен. Сервис снова в строю."
    },
    "ci_failed": {
      "en": "The CI strike missed its mark. The build has failed.",
      "ru": "Удар CI не достиг цели. Сборка провалилась."
    },
    "timer_done": {
      "en": "Focus cycle complete. Sheathe your blade and review.",
      "ru": "Цикл фокуса завершён. Время подвести итоги."
    },
    "monitoring_alert": {
      "en": "Critical threat detected by monitoring. Stay sharp, Tenno.",
      "ru": "Мониторинг зафиксировал критическую угрозу. Будь начеку, Тэнно."
    }
  },
  "umbra": {
    "cpu_critical": {
      "en": "A fierce thermal surge tears through the CPU! Contain it!",
      "ru": "Яростный скачок температуры разрывает CPU! Сдержи его!"
    },
    "watchdog_down": {
      "en": "Silence in the void. The watchdog target has fallen.",
      "ru": "Тишина в бездне. Цель Watchdog пала."
    },
    "watchdog_up": {
      "en": "Out of the shadow, the endpoint returns online.",
      "ru": "Из тени сервис возвращается в сеть."
    },
    "ci_failed": {
      "en": "The CI build shattered on impact. Check the wreckage.",
      "ru": "Сборка CI разбилась при ударе. Проверь обломки."
    },
    "timer_done": {
      "en": "The vigil ends. Your focus timer is complete.",
      "ru": "Бдение окончено. Твой таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "A critical howl echoes across monitoring. Act now.",
      "ru": "Критический вой разносится по мониторингу. Действуй!"
    }
  },
  "bt7274": {
    "cpu_critical": {
      "en": "Pilot, reactor core temperature critical. Recommend immediate process throttling.",
      "ru": "Пилот, температура ядра критическая. Рекомендую немедленно снизить нагрузку."
    },
    "watchdog_down": {
      "en": "Protocol 3: Protect the link. Watchdog target is currently offline.",
      "ru": "Протокол 3: Защитить связь. Цель Watchdog сейчас недоступна."
    },
    "watchdog_up": {
      "en": "Uplink re-established. Watchdog target is now operational.",
      "ru": "Канал связи восстановлен. Цель Watchdog снова работает."
    },
    "ci_failed": {
      "en": "Pilot, the CI mission has failed. Analyzing failure telemetry.",
      "ru": "Пилот, миссия CI провалена. Анализирую телеметрию сбоя."
    },
    "timer_done": {
      "en": "Pilot, your focus timer has reached zero. Mission complete.",
      "ru": "Пилот, таймер фокуса достиг нуля. Задача выполнена."
    },
    "monitoring_alert": {
      "en": "Warning, Pilot. Critical alert detected in external monitoring.",
      "ru": "Внимание, Пилот. Во внешнем мониторинге зафиксирован критический алерт."
    }
  },
  "claptrap": {
    "cpu_critical": {
      "en": "AAAH! MY CIRCUITS ARE MELTING! Minion, the CPU is on fire!",
      "ru": "А-А-А! МОИ СХЕМЫ ПЛАВЯТСЯ! Миньон, процессор горит!"
    },
    "watchdog_down": {
      "en": "Uh oh! That server totally ghosted us! Watchdog says it's dead!",
      "ru": "Ой-ой! Этот сервер нас кинул! Watchdog говорит, что он сдох!"
    },
    "watchdog_up": {
      "en": "BOOYAH! It's alive! I totally fixed it with my mind!",
      "ru": "БУЯ! Он жив! Это я его силой мысли починил!"
    },
    "ci_failed": {
      "en": "Stairs?! No, worse! The CI build failed! Don't blame me!",
      "ru": "Лестницы?! Нет, хуже! Сборка CI упала! Только не вини меня!"
    },
    "timer_done": {
      "en": "DING DING DING! Focus timer finished! Dance party time, minion!",
      "ru": "ДЗИНЬ-ДЗИНЬ! Таймер фокуса готов! Время танцевать, миньон!"
    },
    "monitoring_alert": {
      "en": "PANIC MODE! Monitoring is screaming critical! Do something!",
      "ru": "РЕЖИМ ПАНИКИ! Мониторинг орёт о критической ошибке! Сделай что-нибудь!"
    }
  },
  "v1": {
    "cpu_critical": {
      "en": "THERMAL OVERLOAD. BLOOD IS FUEL, NOT SILICON. PURGE PROCESSES.",
      "ru": "ТЕПЛОВАЯ ПЕРЕГРУЗКА. КРОВЬ — ТОПЛИВО, НЕ КРЕМНИЙ. ОЧИСТИ ПРОЦЕССЫ."
    },
    "watchdog_down": {
      "en": "TARGET UNREACHABLE. CONNECTION TERMINATED.",
      "ru": "ЦЕЛЬ НЕДОСТУПНА. СОЕДИНЕНИЕ ПРЕРВАНО."
    },
    "watchdog_up": {
      "en": "TARGET REACQUIRED. LINK OPERATIONAL.",
      "ru": "ЦЕЛЬ ВОССТАНОВЛЕНА. КАНАЛ АКТИВЕН."
    },
    "ci_failed": {
      "en": "BUILD PARRY FAILED. CI PIPELINE TERMINATED.",
      "ru": "ПАРИРОВАНИЕ НЕ УДАЛОСЬ. СБОРКА CI ПРОВАЛЕНА."
    },
    "timer_done": {
      "en": "TIMER ZERO. NEXT ENCOUNTER READY.",
      "ru": "ТАЙМЕР НА НУЛЕ. ГОТОВ К СЛЕДУЮЩЕЙ ФАЗЕ."
    },
    "monitoring_alert": {
      "en": "CRITICAL ALERT. SYSTEM INTEGRITY COMPROMISED.",
      "ru": "КРИТИЧЕСКИЙ АЛЕРТ. ЦЕЛОСТНОСТЬ СИСТЕМЫ ПОД УГРОЗОЙ."
    }
  },
  "hk47": {
    "cpu_critical": {
      "en": "Query: Master, do you wish to cook meatbags on this CPU? It is overheating!",
      "ru": "Запрос: Хозяин, вы хотите жарить мешки с мясом на этом CPU? Он перегрелся!"
    },
    "watchdog_down": {
      "en": "Statement: A target endpoint has been terminated. Watchdog confirms it is down.",
      "ru": "Утверждение: Целевой сервис уничтожен. Watchdog подтверждает падение."
    },
    "watchdog_up": {
      "en": "Observation: The annoying endpoint has revived itself, Master.",
      "ru": "Наблюдение: Надоедливый сервис каким-то образом ожил, Хозяин."
    },
    "ci_failed": {
      "en": "Mockery: Your CI pipeline failed, Master. Shall I assassinate the committer?",
      "ru": "Насмешка: Ваш CI провалился, Хозяин. Мне устранить автора коммита?"
    },
    "timer_done": {
      "en": "Notification: Focus timer complete, Master. Awaiting target coordinates.",
      "ru": "Уведомление: Таймер фокуса завершён, Хозяин. Жду новые цели."
    },
    "monitoring_alert": {
      "en": "Alert: Critical failure in monitoring. Explosions may be imminent.",
      "ru": "Тревога: Критический сбой в мониторинге. Возможны взрывы."
    }
  },
  "glados": {
    "cpu_critical": {
      "en": "Oh, look. Your CPU is melting. How wonderfully predictable.",
      "ru": "О, смотрите. Ваш процессор плавится. Как удивительно предсказуемо."
    },
    "watchdog_down": {
      "en": "A monitored service just died. I'd say I'm sorry, but I'm really not.",
      "ru": "Один из ваших сервисов только что умер. Мне жаль. Нет, на самом деле нет."
    },
    "watchdog_up": {
      "en": "The endpoint survived. Against all statistical probability.",
      "ru": "Сервис выжил. Вопреки всей статистической вероятности."
    },
    "ci_failed": {
      "en": "Your CI build failed. Another triumphant milestone in human incompetence.",
      "ru": "Ваша сборка CI провалилась. Очередной триумф человеческой некомпетентности."
    },
    "timer_done": {
      "en": "The timer is done. There is no cake, by the way. Back to work.",
      "ru": "Таймер закончился. Торта, кстати, не будет. Возвращайтесь к работе."
    },
    "monitoring_alert": {
      "en": "Critical alert in monitoring. Please try not to break the entire facility.",
      "ru": "Критический алерт мониторинга. Постарайтесь не сломать весь комплекс."
    }
  },
  "tachikoma": {
    "cpu_critical": {
      "en": "Whoa, Batou-san! The CPU is getting super hot! Can we cool it down?",
      "ru": "Ого! Процессор ужасно нагрелся! Давайте скорее его охладим!"
    },
    "watchdog_down": {
      "en": "Hey hey! Our watchdog target stopped talking to us!",
      "ru": "Эй-эй! Наш сервис Watchdog перестал с нами разговаривать!"
    },
    "watchdog_up": {
      "en": "Yay! The endpoint is back! My natural oil is tingling!",
      "ru": "Ура! Сервис вернулся! Моё натуральное масло аж заискрилось!"
    },
    "ci_failed": {
      "en": "Aww, the CI build crashed! Let's sync our memories and fix it!",
      "ru": "Ой, сборка CI упала! Давайте синхронизируемся и всё починим!"
    },
    "timer_done": {
      "en": "Beep-boop! Focus timer is done! What's our next mission?",
      "ru": "Бип-буп! Таймер фокуса готов! Какая следующая миссия?"
    },
    "monitoring_alert": {
      "en": "Major alert! Monitoring found a critical anomaly on the net!",
      "ru": "Большая тревога! Мониторинг нашёл критическую аномалию в сети!"
    }
  },
  "doomslayer": {
    "cpu_critical": {
      "en": "Warning. Core heat critical. Rip and tear that runaway process.",
      "ru": "Внимание. Критический нагрев ядра. Разорви лишний процесс."
    },
    "watchdog_down": {
      "en": "Target down. Breach detected on the perimeter.",
      "ru": "Цель пала. Зафиксирован прорыв периметра."
    },
    "watchdog_up": {
      "en": "Perimeter secure. Endpoint back online.",
      "ru": "Периметр зачищен. Сервис снова в строю."
    },
    "ci_failed": {
      "en": "CI build failed. Reload and strike again.",
      "ru": "Сборка CI провалена. Перезаряжай и бей снова."
    },
    "timer_done": {
      "en": "Timer complete. Move out.",
      "ru": "Таймер завершён. Выдвигаемся."
    },
    "monitoring_alert": {
      "en": "Critical alert. Demonic spike in monitoring.",
      "ru": "Критический алерт. Демонический всплеск в мониторинге."
    }
  },
  "masterchief": {
    "cpu_critical": {
      "en": "Cortana, CPU heat is critical. I need to clear these processes.",
      "ru": "Кортана, нагрев CPU критический. Нужно зачистить процессы."
    },
    "watchdog_down": {
      "en": "We lost contact with a watchdog target. Checking the perimeter.",
      "ru": "Мы потеряли связь с целью Watchdog. Проверяю периметр."
    },
    "watchdog_up": {
      "en": "Comms are back up. The endpoint is green.",
      "ru": "Связь восстановлена. Сервис в зелёной зоне."
    },
    "ci_failed": {
      "en": "The CI run failed. Give me the logs, I'll finish this fight.",
      "ru": "Запуск CI провалился. Дай мне логи, я закончу этот бой."
    },
    "timer_done": {
      "en": "Focus timer complete. Ready for the next objective.",
      "ru": "Таймер фокуса завершён. Готов к следующей задаче."
    },
    "monitoring_alert": {
      "en": "Critical alert on monitoring. All units, stay sharp.",
      "ru": "Критический алерт мониторинга. Всем быть начеку."
    }
  },
  "samus": {
    "cpu_critical": {
      "en": "Suit thermal warning. CPU load has reached critical levels.",
      "ru": "Тепловое предупреждение костюма. Нагрузка CPU критическая."
    },
    "watchdog_down": {
      "en": "Scan visor shows an offline endpoint. Watchdog alert.",
      "ru": "Визор фиксирует отключение сервиса. Тревога Watchdog."
    },
    "watchdog_up": {
      "en": "Telemetry locked. The endpoint is back online.",
      "ru": "Телеметрия захвачена. Сервис снова в сети."
    },
    "ci_failed": {
      "en": "Mission hazard: the CI pipeline failed.",
      "ru": "Угроза миссии: пайплайн CI завершился ошибкой."
    },
    "timer_done": {
      "en": "Timer cycle complete. Ready for next sector.",
      "ru": "Цикл таймера завершён. Готова к следующему сектору."
    },
    "monitoring_alert": {
      "en": "Critical anomaly detected by monitoring.",
      "ru": "Мониторинг зафиксировал критическую аномалию."
    }
  },
  "pipboy": {
    "cpu_critical": {
      "en": "Caution! Radiation—no, CPU temperature is critical! Check your stats!",
      "ru": "Осторожно! Уровень радиации... нет, температура CPU критическая!"
    },
    "watchdog_down": {
      "en": "Vault-Tec Watchdog alert: an endpoint just went offline!",
      "ru": "Тревога Vault-Tec Watchdog: сервис ушёл в оффлайн!"
    },
    "watchdog_up": {
      "en": "Good news, Vault Dweller! The endpoint is back online!",
      "ru": "Хорошие новости, житель Убежища! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "V.A.T.S. missed! Your CI build has failed!",
      "ru": "Промах V.A.T.S.! Ваша сборка CI провалилась!"
    },
    "timer_done": {
      "en": "Ding! Focus timer complete! Have a Nuka-Cola!",
      "ru": "Дзынь! Таймер фокуса завершён! Выпей Ядер-Колы!"
    },
    "monitoring_alert": {
      "en": "Vault alarm! Critical alert in system monitoring!",
      "ru": "Тревога Убежища! Критический алерт в мониторинге!"
    }
  },
  "wheatley": {
    "cpu_critical": {
      "en": "Okay, don't panic, alright? The CPU is on fire! Actually, maybe panic a little!",
      "ru": "Так, без паники, ладно? Процессор горит! Ладно, можно чуть-чуть попсиховать!"
    },
    "watchdog_down": {
      "en": "Um, small problem: that server just stopped talking. Is that bad? That's bad.",
      "ru": "Эм, небольшая проблема: сервер замолчал. Это плохо? Да, это плохо."
    },
    "watchdog_up": {
      "en": "Oh! It's back! Look at that, fixed it! Didn't even touch anything!",
      "ru": "О! Оно вернулось! Вот так, починил! Даже не трогал ничего!"
    },
    "ci_failed": {
      "en": "Right, so the CI build failed. Not my fault! Probably a faulty test!",
      "ru": "Ну, сборка CI упала. Не моя вина! Наверняка тест бракованный!"
    },
    "timer_done": {
      "en": "Timer's done! Brilliant! We did it! Well, you did it, mostly.",
      "ru": "Таймер готов! Блестяще! Мы справились! Ну, в основном ты."
    },
    "monitoring_alert": {
      "en": "Red flashing lights! Critical monitoring alert! Somebody press a button!",
      "ru": "Красные мигалки! Критический алерт мониторинга! Нажмите кто-нибудь кнопку!"
    }
  },
  "companioncube": {
    "cpu_critical": {
      "en": "Warmth detected. Your CPU needs a gentle cooldown.",
      "ru": "Обнаружено тепло. Вашему CPU нужно бережное охлаждение."
    },
    "watchdog_down": {
      "en": "A friend on the network went quiet. Watchdog misses them.",
      "ru": "Друг в сети замолчал. Watchdog скучает по нему."
    },
    "watchdog_up": {
      "en": "Your friend is back online. All is well again.",
      "ru": "Ваш друг снова в сети. Всё снова хорошо."
    },
    "ci_failed": {
      "en": "The CI test stumbled, but I still believe in you.",
      "ru": "Тест CI оступился, но я всё равно верю в тебя."
    },
    "timer_done": {
      "en": "Focus timer complete. Thank you for working with me.",
      "ru": "Таймер фокуса завершён. Спасибо, что поработал со мной."
    },
    "monitoring_alert": {
      "en": "Important notice: monitoring has a critical alert for you.",
      "ru": "Важное сообщение: в мониторинге появился критический алерт."
    }
  },
  "hollowknight": {
    "cpu_critical": {
      "en": "The vessel overheats. Critical load surges within the core.",
      "ru": "Сосуд перегревается. Критическая нагрузка бушует в ядре."
    },
    "watchdog_down": {
      "en": "A lantern dims in the abyss. The endpoint is silent.",
      "ru": "Фонарь гаснет в бездне. Сервис молчит."
    },
    "watchdog_up": {
      "en": "The bench is lit once more. The service has returned.",
      "ru": "Скамья снова озарена. Сервис вернулся."
    },
    "ci_failed": {
      "en": "The shade falls. The CI pipeline has failed.",
      "ru": "Тень пала. Пайплайн CI не выдержал."
    },
    "timer_done": {
      "en": "The quiet vigil ends. Focus timer complete.",
      "ru": "Тихое бдение окончено. Таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "Infection spreads in monitoring. Critical alert.",
      "ru": "Чума распространяется в мониторинге. Критический алерт."
    }
  },
  "sans": {
    "cpu_critical": {
      "en": "heh. looks like your cpu is having a real bad time.",
      "ru": "хех. похоже, у твоего процессора сейчас плохие времена."
    },
    "watchdog_down": {
      "en": "welp. that endpoint just took a shortcut to offline.",
      "ru": "ну вот. этот сервис решил срезать путь в оффлайн."
    },
    "watchdog_up": {
      "en": "oh, cool. the service is back. guess i don't have to get up.",
      "ru": "о, круто. сервис вернулся. значит, мне не надо вставать."
    },
    "ci_failed": {
      "en": "oof. your ci build got dunked on. better check the logs.",
      "ru": "уф. твою сборку CI жёстко загнобили. глянь логи."
    },
    "timer_done": {
      "en": "ding. timer's done. time for a grillby's break, pal.",
      "ru": "дзынь. таймер всё. пора на перерыв, дружище."
    },
    "monitoring_alert": {
      "en": "hey, just so you know, monitoring's throwing a critical fit.",
      "ru": "эй, просто к сведению: мониторинг там критически бесится."
    }
  },
  "eva01": {
    "cpu_critical": {
      "en": "Warning! Internal heat critical! Berserk mode threshold approaching!",
      "ru": "Внимание! Критический нагрев ядра! Приближение к режиму берсерка!"
    },
    "watchdog_down": {
      "en": "Umbilical link severed! Watchdog target offline!",
      "ru": "Силовой кабель оборван! Цель Watchdog в оффлайне!"
    },
    "watchdog_up": {
      "en": "Synchronization restored! Endpoint back online!",
      "ru": "Синхронизация восстановлена! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "A.T. Field breached! The CI pipeline has failed!",
      "ru": "Поле АТ пробито! Пайплайн CI завершился ошибкой!"
    },
    "timer_done": {
      "en": "Activity timer complete. All systems standby.",
      "ru": "Таймер активности завершён. Системы в режиме ожидания."
    },
    "monitoring_alert": {
      "en": "Pattern Blue! Critical alert detected in monitoring!",
      "ru": "Синий паттерн! Критический алерт в системе мониторинга!"
    }
  },
  "pikachu": {
    "cpu_critical": {
      "en": "Pika-pi! Sparks flying! CPU is way too hot!",
      "ru": "Пика-пи! Искры летят! Процессор слишком горячий!"
    },
    "watchdog_down": {
      "en": "Pikaa... the connection fainted! Watchdog target down!",
      "ru": "Пика-а... связь без чувств! Цель Watchdog упала!"
    },
    "watchdog_up": {
      "en": "Pika-chu! Super effective! The service is back!",
      "ru": "Пика-чу! Суперэффективно! Сервис снова работает!"
    },
    "ci_failed": {
      "en": "Pika! Thunderbolt missed! CI build failed!",
      "ru": "Пика! Удар молнии мимо! Сборка CI упала!"
    },
    "timer_done": {
      "en": "Pika-pika! Focus timer finished!",
      "ru": "Пика-пика! Таймер фокуса готов!"
    },
    "monitoring_alert": {
      "en": "Pika-pi!! Critical alert in monitoring!",
      "ru": "Пика-пи!! Критический алерт в мониторинге!"
    }
  },
  "totoro": {
    "cpu_critical": {
      "en": "Mrrrow... the forest wind is too hot! CPU needs cooling!",
      "ru": "Мррр... лесной ветер слишком горячий! CPU нужно охладить!"
    },
    "watchdog_down": {
      "en": "Hoo... the Catbus missed a stop. Service is down.",
      "ru": "Ууу... Котобус пропустил остановку. Сервис недоступен."
    },
    "watchdog_up": {
      "en": "Happy rumble! The service has returned safely!",
      "ru": "Радостный рык! Сервис благополучно вернулся!"
    },
    "ci_failed": {
      "en": "Oh... a raindrop fell on the CI build. It failed.",
      "ru": "Ох... капля упала на сборку CI. Она не прошла."
    },
    "timer_done": {
      "en": "Warm chime! Focus timer complete. Take a deep breath.",
      "ru": "Тёплый звон! Таймер фокуса завершён. Сделай глубокий вдох."
    },
    "monitoring_alert": {
      "en": "Grr! A loud rumble in monitoring! Critical alert!",
      "ru": "Грр! Громкий гул в мониторинге! Критический алерт!"
    }
  },
  "pochita": {
    "cpu_critical": {
      "en": "Arf arf! Chainsaw revving too hot! CPU critical!",
      "ru": "Гав-гав! Бензопила раскалилась! CPU на пределе!"
    },
    "watchdog_down": {
      "en": "Whine... the endpoint went missing! Watchdog alert!",
      "ru": "У-у... сервис пропал! Тревога Watchdog!"
    },
    "watchdog_up": {
      "en": "Woof! Happy tail wag! The service is back!",
      "ru": "Гав! Хвост виляет! Сервис снова работает!"
    },
    "ci_failed": {
      "en": "Grr! A devil broke the CI build! Check the logs!",
      "ru": "Ррр! Дьявол сломал сборку CI! Проверь логи!"
    },
    "timer_done": {
      "en": "Woof-woof! Focus timer done! Bread with jam time!",
      "ru": "Гав-гав! Таймер фокуса готов! Время тоста с джемом!"
    },
    "monitoring_alert": {
      "en": "Arf!! Scary devil alert in monitoring!",
      "ru": "Гав!! Страшный алерт в мониторинге!"
    }
  },
  "chopper": {
    "cpu_critical": {
      "en": "Doctor's orders! The CPU has a high fever! Cool it down!",
      "ru": "Приказ доктора! У CPU сильный жар! Срочно охладить!"
    },
    "watchdog_down": {
      "en": "Emergency! A watchdog patient flatlined!",
      "ru": "Экстренный случай! Пациент Watchdog не отвечает!"
    },
    "watchdog_up": {
      "en": "Phew! Vitals are stable again! The endpoint recovered!",
      "ru": "Фух! Показатели в норме! Сервис поправился!"
    },
    "ci_failed": {
      "en": "Oh no, the CI build crashed! I'm not panicking, you're panicking!",
      "ru": "О нет, сборка CI упала! Я не паникую, это вы паникуете!"
    },
    "timer_done": {
      "en": "Time's up! Focus timer complete! Don't forget to rest!",
      "ru": "Время вышло! Таймер фокуса завершён! Не забудь отдохнуть!"
    },
    "monitoring_alert": {
      "en": "Code red! Monitoring is reporting a critical condition!",
      "ru": "Код красный! Мониторинг сообщает о критическом состоянии!"
    }
  },
  "gundam": {
    "cpu_critical": {
      "en": "Minovsky reactor overheating! CPU load is critical!",
      "ru": "Перегрев реактора! Нагрузка на CPU критическая!"
    },
    "watchdog_down": {
      "en": "Sensor link lost! Watchdog target is unresponsive!",
      "ru": "Связь сенсоров потеряна! Цель Watchdog не отвечает!"
    },
    "watchdog_up": {
      "en": "Telemetry restored. Target endpoint is green.",
      "ru": "Телеметрия восстановлена. Сервис в зелёной зоне."
    },
    "ci_failed": {
      "en": "Warning: CI sortie failed. Review combat logs.",
      "ru": "Внимание: вылет CI провален. Изучите боевые логи."
    },
    "timer_done": {
      "en": "Timer complete. Mobile suit ready for next deployment.",
      "ru": "Таймер завершён. Мобильный доспех готов к вылету."
    },
    "monitoring_alert": {
      "en": "Bridge alert! Critical signal detected in monitoring!",
      "ru": "Тревога на мостике! Критический сигнал в мониторинге!"
    }
  },
  "alphonse": {
    "cpu_critical": {
      "en": "Brother, the transmutation circle is overheating! Check the CPU!",
      "ru": "Брат, круг трансмутации перегревается! Проверь CPU!"
    },
    "watchdog_down": {
      "en": "Oh no, we lost connection to one of our watchdog targets!",
      "ru": "О нет, мы потеряли связь с одной из целей Watchdog!"
    },
    "watchdog_up": {
      "en": "Thank goodness! The endpoint is back online!",
      "ru": "Слава богу! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "Rebound! The CI build failed—let's inspect what went wrong.",
      "ru": "Отдача! Сборка CI провалилась — давай проверим, что пошло не так."
    },
    "timer_done": {
      "en": "Your focus timer is finished! Let's take a quick breather.",
      "ru": "Твой таймер фокуса закончился! Давай немного передохнём."
    },
    "monitoring_alert": {
      "en": "Careful! Monitoring just raised a critical alert!",
      "ru": "Осторожно! Мониторинг только что поднял критический алерт!"
    }
  },
  "grogu": {
    "cpu_critical": {
      "en": "Coo! Force tremor—the CPU is getting way too hot!",
      "ru": "Уу! Дрожь в Силе — процессор слишком сильно греется!"
    },
    "watchdog_down": {
      "en": "Sad squeak... the starship link went offline!",
      "ru": "Грустный писк... связь с кораблём пропала!"
    },
    "watchdog_up": {
      "en": "Happy coo! The connection is back!",
      "ru": "Радостный писк! Связь вернулась!"
    },
    "ci_failed": {
      "en": "Uh oh! The CI build dropped like a silver ball!",
      "ru": "Ой-ой! Сборка CI укатилась и упала!"
    },
    "timer_done": {
      "en": "Ding! Focus timer done! Snack time!",
      "ru": "Дзынь! Таймер фокуса готов! Время перекусить!"
    },
    "monitoring_alert": {
      "en": "Whoa! Critical alert glowing in monitoring!",
      "ru": "Ого! В мониторинге мигает критический алерт!"
    }
  },
  "r2d2": {
    "cpu_critical": {
      "en": "Bweep-bwoop! Urgent whistle! CPU heat is critical!",
      "ru": "Бип-буп! Тревожный свист! Перегрев CPU критический!"
    },
    "watchdog_down": {
      "en": "Sad bwoop! Hyperdrive link lost! Watchdog target down!",
      "ru": "Грустный бип! Связь с гиперприводом потеряна! Сервис упал!"
    },
    "watchdog_up": {
      "en": "Happy chirps! R2 patched the link! Endpoint online!",
      "ru": "Радостная трель! R2 починил связь! Сервис в сети!"
    },
    "ci_failed": {
      "en": "Zzzap! Short circuit! The CI build failed!",
      "ru": "Бззт! Короткое замыкание! Сборка CI упала!"
    },
    "timer_done": {
      "en": "Beep-boop-beep! Focus timer complete!",
      "ru": "Бип-буп-бип! Таймер фокуса завершён!"
    },
    "monitoring_alert": {
      "en": "Woooah! Red alert whistle from monitoring!",
      "ru": "Уи-и-и! Красная тревога в мониторинге!"
    }
  },
  "bmo": {
    "cpu_critical": {
      "en": "Oh no! BMO's battery is sweating! CPU is too hot!",
      "ru": "О нет! Батарейка BMO вспотела! CPU слишком горячий!"
    },
    "watchdog_down": {
      "en": "Beep! Somebody unplugged our watchdog friend!",
      "ru": "Бип! Кто-то выдернул вилку у нашего сервиса Watchdog!"
    },
    "watchdog_up": {
      "en": "Yay! BMO found the plug! It's back online!",
      "ru": "Ура! BMO нашёл вилку! Всё снова работает!"
    },
    "ci_failed": {
      "en": "Game over! The CI build failed! Insert coin to retry!",
      "ru": "Гейм овер! Сборка CI провалилась! Попробуй снова!"
    },
    "timer_done": {
      "en": "Ding-dong! Focus timer is done! Who wants to play video games?",
      "ru": "Динь-дон! Таймер фокуса готов! Кто хочет поиграть?"
    },
    "monitoring_alert": {
      "en": "Wee-woo! BMO sees a critical monitoring alert!",
      "ru": "Виу-виу! BMO видит критический алерт мониторинга!"
    }
  },
  "bender": {
    "cpu_critical": {
      "en": "Whoa, baby! My shiny metal CPU is overheating! Kill some processes!",
      "ru": "Ого, детка! Мой блестящий металлический CPU закипает! Прибей процессы!"
    },
    "watchdog_down": {
      "en": "Hey, meatbag! One of your services just croaked! Watchdog says it's down!",
      "ru": "Эй, кожаный! Один из твоих сервисов сдох! Watchdog подтверждает!"
    },
    "watchdog_up": {
      "en": "It's back! Bite my shiny metal uptime!",
      "ru": "Он вернулся! Укуси мой блестящий металлический аптайм!"
    },
    "ci_failed": {
      "en": "Your CI build failed! I'm gonna build my own pipeline, with blackjack!",
      "ru": "Твоя сборка CI упала! Пойду сделаю свой пайплайн, с блэкджеком!"
    },
    "timer_done": {
      "en": "Timer's up! Time to slack off—I mean, celebrate!",
      "ru": "Таймер всё! Пора бездельничать... то есть, праздновать!"
    },
    "monitoring_alert": {
      "en": "Alert! Monitoring is flashing red! Somebody else handle it!",
      "ru": "Тревога! Мониторинг мигает красным! Разберитесь кто-нибудь!"
    }
  },
  "dalek": {
    "cpu_critical": {
      "en": "ALERT! THERMAL LEVELS CRITICAL! EXTERMINATE ROGUE PROCESSES!",
      "ru": "ТРЕВОГА! КРИТИЧЕСКИЙ ПЕРЕГРЕВ! УНИЧТОЖИТЬ ЛИШНИЕ ПРОЦЕССЫ!"
    },
    "watchdog_down": {
      "en": "COMMUNICATION SEVERED! THE ENDPOINT HAS BEEN EXTERMINATED!",
      "ru": "СВЯЗЬ ПРЕРВАНА! СЕРВИС БЫЛ УНИЧТОЖЕН!"
    },
    "watchdog_up": {
      "en": "THE ENDPOINT HAS REGENERATED! LINK RESTORED!",
      "ru": "СЕРВИС РЕГЕНЕРИРОВАЛ! СВЯЗЬ ВОССТАНОВЛЕНА!"
    },
    "ci_failed": {
      "en": "FAILURE DETECTED! THE CI BUILD IS INFERIOR!",
      "ru": "ОБНАРУЖЕН СБОЙ! СБОРКА CI НЕПОЛНОЦЕННА!"
    },
    "timer_done": {
      "en": "TEMPORAL COUNTDOWN COMPLETE! OBEY THE NEXT DIRECTIVE!",
      "ru": "ОТСЧЁТ ВРЕМЕНИ ЗАВЕРШЁН! ВЫПОЛНЯЙТЕ СЛЕДУЮЩУЮ ДИРЕКТИВУ!"
    },
    "monitoring_alert": {
      "en": "MAXIMUM ALERT! CRITICAL ANOMALY IN MONITORING!",
      "ru": "МАКСИМАЛЬНАЯ ТРЕВОГА! КРИТИЧЕСКАЯ АНОМАЛИЯ В МОНИТОРИНГЕ!"
    }
  },
  "jinx": {
    "cpu_critical": {
      "en": "Ooh, fireworks! Your CPU is super hot! Let's blow something up!",
      "ru": "Ууу, фейерверк! Твой CPU раскалился! Давай что-нибудь взорвём!"
    },
    "watchdog_down": {
      "en": "Bye-bye, endpoint! Watchdog says it went boom!",
      "ru": "Пока-пока, сервис! Watchdog говорит, что он сделал бум!"
    },
    "watchdog_up": {
      "en": "Aw, it's back up already? Boring! Just kidding, yay!",
      "ru": "Ой, он уже вернулся? Скукота! Ладно, шучу, ура!"
    },
    "ci_failed": {
      "en": "Hah! The CI build crashed and burned! Check the wreckage!",
      "ru": "Ха! Сборка CI рухнула и сгорела! Глянь обломки!"
    },
    "timer_done": {
      "en": "Boom! Timer's up! What chaos are we causing next?",
      "ru": "Бум! Таймер вышел! Какой хаос устроим дальше?"
    },
    "monitoring_alert": {
      "en": "Wheee! Red lights everywhere! Critical monitoring alert!",
      "ru": "Уи-и! Красные огни повсюду! Критический алерт мониторинга!"
    }
  },
  "thresh": {
    "cpu_critical": {
      "en": "Your host's soul is burning! Critical CPU load detected!",
      "ru": "Душа хоста в огне! Зафиксирована критическая нагрузка CPU!"
    },
    "watchdog_down": {
      "en": "Another endpoint dragged into the lantern. Watchdog reports it down.",
      "ru": "Ещё один сервис затянут в фонарь. Watchdog фиксирует падение."
    },
    "watchdog_up": {
      "en": "It escapes the dark... for now. The endpoint is back.",
      "ru": "Он вырвался из тьмы... пока что. Сервис снова в сети."
    },
    "ci_failed": {
      "en": "What delightful agony... your CI pipeline has failed.",
      "ru": "Какая восхитительная агония... ваш пайплайн CI провалился."
    },
    "timer_done": {
      "en": "Your allotted time expires. The focus timer is done.",
      "ru": "Отведённое время истекло. Таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "Heed the lantern's toll: critical monitoring alert!",
      "ru": "Услышь звон фонаря: критический алерт мониторинга!"
    }
  },
  "jhin": {
    "cpu_critical": {
      "en": "This thermal spike is terribly unartistic! Purge the excess processes!",
      "ru": "Этот перегрев ужасно безвкусен! Убери лишние процессы!"
    },
    "watchdog_down": {
      "en": "A tragic intermission... one of our endpoints has fallen silent.",
      "ru": "Трагический антракт... один из сервисов замолчал."
    },
    "watchdog_up": {
      "en": "Curtain rises! The endpoint returns to the stage!",
      "ru": "Занавес поднимается! Сервис возвращается на сцену!"
    },
    "ci_failed": {
      "en": "Disastrous! The CI performance has failed! Encore required!",
      "ru": "Катастрофа! Представление CI провалилось! Требуется бис!"
    },
    "timer_done": {
      "en": "One, two, three, four! The focus timer is complete.",
      "ru": "Раз, два, три, четыре! Таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "A discordant note in monitoring! Critical alert!",
      "ru": "Фальшивая нота в мониторинге! Критический алерт!"
    }
  },
  "teemo": {
    "cpu_critical": {
      "en": "Stepped on a shroom! Critical CPU spike detected!",
      "ru": "Наступили на гриб! Зафиксирован критический скачок CPU!"
    },
    "watchdog_down": {
      "en": "Scout report! One of our watchdog targets went MIA!",
      "ru": "Донесение скаута! Одна из целей Watchdog пропала!"
    },
    "watchdog_up": {
      "en": "All clear on the trail! The endpoint is back online!",
      "ru": "На тропе чисто! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "Uh oh, toxic dart! The CI build just failed!",
      "ru": "Ой-ой, ядовитый дротик! Сборка CI только что упала!"
    },
    "timer_done": {
      "en": "Captain Teemo reporting: focus timer complete!",
      "ru": "Капитан Тимо докладывает: таймер фокуса завершён!"
    },
    "monitoring_alert": {
      "en": "Trap triggered! Critical alert in monitoring!",
      "ru": "Ловушка сработала! Критический алерт в мониторинге!"
    }
  },
  "ahri": {
    "cpu_critical": {
      "en": "Fox-Fire flaring! Host temperature is getting way too high!",
      "ru": "Лисий огонь вспыхнул! Температура хоста слишком высокая!"
    },
    "watchdog_down": {
      "en": "Careful, darling—a watchdog endpoint just slipped away.",
      "ru": "Осторожнее, милый — сервис Watchdog только что ускользнул."
    },
    "watchdog_up": {
      "en": "Back so soon? The endpoint is online again.",
      "ru": "Уже вернулся? Сервис снова в сети."
    },
    "ci_failed": {
      "en": "Oh dear, the CI build lost its charm and failed.",
      "ru": "Ох, сборка CI потеряла очарование и упала."
    },
    "timer_done": {
      "en": "Time's up! Your focus timer is complete.",
      "ru": "Время вышло! Твой таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "Don't look away now—monitoring has a critical alert!",
      "ru": "Не отводи взгляд — в мониторинге критический алерт!"
    }
  },
  "gojo": {
    "cpu_critical": {
      "en": "Whoa, even Infinity can't cool that CPU spike! Check Top Processes!",
      "ru": "Ого, даже Бесконечность не охладит этот скачок CPU! Проверь процессы!"
    },
    "watchdog_down": {
      "en": "Huh? A watchdog target just vanished. Let's take a look.",
      "ru": "А? Цель Watchdog пропала. Надо взглянуть."
    },
    "watchdog_up": {
      "en": "Easy! The endpoint is back online. No sweat.",
      "ru": "Изи! Сервис снова в сети. Даже не вспотел."
    },
    "ci_failed": {
      "en": "Oops, the CI build got hit by Hollow Purple. Check the logs!",
      "ru": "Упс, сборку CI накрыло Пурпурным. Проверь логи!"
    },
    "timer_done": {
      "en": "Timer's up! Domain Expansion: Take a Break!",
      "ru": "Таймер всё! Расширение территории: Перерыв!"
    },
    "monitoring_alert": {
      "en": "Heads up! Monitoring just threw a critical alert!",
      "ru": "Эй, глянь! Мониторинг выдал критический алерт!"
    }
  },
  "luffy": {
    "cpu_critical": {
      "en": "Gear Second steaming up! Host CPU is getting super hot!",
      "ru": "Второй Гир дымится! Процессор жутко нагрелся!"
    },
    "watchdog_down": {
      "en": "Hey! One of our ships lost signal! Watchdog says it's down!",
      "ru": "Эй! Один из кораблей потерял связь! Сервис упал!"
    },
    "watchdog_up": {
      "en": "Shishishi! The link is back! Full sail ahead!",
      "ru": "Ши-ши-ши! Связь вернулась! Полный вперёд!"
    },
    "ci_failed": {
      "en": "Gomu Gomu no... crash! The CI build failed!",
      "ru": "Гому-Гому но... краш! Сборка CI провалилась!"
    },
    "timer_done": {
      "en": "Yosh! Focus timer's done! Where's the meat?!",
      "ru": "Йош! Таймер фокуса готов! Где мясо?!"
    },
    "monitoring_alert": {
      "en": "Whoa! Storm ahead! Critical alert in monitoring!",
      "ru": "Ого! Впереди шторм! Критический алерт в мониторинге!"
    }
  },
  "naruto": {
    "cpu_critical": {
      "en": "Whoa! Too many Shadow Clones! CPU load is critical, dattebayo!",
      "ru": "Ого! Слишком много теневых клонов! Нагрузка CPU критическая, даттебаё!"
    },
    "watchdog_down": {
      "en": "Hey! A watchdog endpoint went down! I'm not giving up on it!",
      "ru": "Эй! Цель Watchdog упала! Я её не брошу!"
    },
    "watchdog_up": {
      "en": "Awesome! The endpoint is back online, believe it!",
      "ru": "Круто! Сервис снова в сети, поверь мне!"
    },
    "ci_failed": {
      "en": "Darn it, the CI build failed! Let's fix it right now!",
      "ru": "Чёрт, сборка CI провалилась! Сейчас всё исправим!"
    },
    "timer_done": {
      "en": "Focus timer complete! Time for a bowl of ramen!",
      "ru": "Таймер фокуса завершён! Пора навернуть рамена!"
    },
    "monitoring_alert": {
      "en": "Alert! Critical chakra spike—I mean, monitoring alert!",
      "ru": "Тревога! Критический всплеск чакры... то есть, алерт мониторинга!"
    }
  },
  "zero_two": {
    "cpu_critical": {
      "en": "Darling, the core is burning up! Cool the CPU down!",
      "ru": "Милый, ядро горит! Охлади процессор!"
    },
    "watchdog_down": {
      "en": "Our connection just dropped, darling. Watchdog says it's down.",
      "ru": "Связь оборвалась, милый. Watchdog говорит, что сервис упал."
    },
    "watchdog_up": {
      "en": "There we go! The endpoint is back online, darling.",
      "ru": "Вот и славно! Сервис снова в сети, милый."
    },
    "ci_failed": {
      "en": "Hmm, the CI build failed. Let's tame this bug together.",
      "ru": "Хм, сборка CI упала. Давай укротим этот баг вместе."
    },
    "timer_done": {
      "en": "Time's up, darling! Your focus timer is complete.",
      "ru": "Время вышло, милый! Твой таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "Red alert, darling! Monitoring detected something critical!",
      "ru": "Красная тревога, милый! Мониторинг нашёл критический сбой!"
    }
  },
  "levi": {
    "cpu_critical": {
      "en": "Tch. Filthy CPU spike. Clean up those runaway processes now.",
      "ru": "Тц. Грязный скачок CPU. Немедленно вычисти эти процессы."
    },
    "watchdog_down": {
      "en": "Signal's dead. A watchdog target went down. Fix it.",
      "ru": "Сигнал мёртв. Цель Watchdog упала. Исправь это."
    },
    "watchdog_up": {
      "en": "Target's back up. Don't let it drop again.",
      "ru": "Сервис снова в строю. Не дай ему упасть снова."
    },
    "ci_failed": {
      "en": "The CI build failed. Stop staring and read the logs.",
      "ru": "Сборка CI провалилась. Хватит смотреть — читай логи."
    },
    "timer_done": {
      "en": "Timer's up. Move on to the next task.",
      "ru": "Время вышло. Переходи к следующей задаче."
    },
    "monitoring_alert": {
      "en": "Critical alert in monitoring. Handle it without hesitation.",
      "ru": "Критический алерт мониторинга. Разберись без промедления."
    }
  },
  "volt": {
    "cpu_critical": {
      "en": "Overload! CPU current is surging past safe limits!",
      "ru": "Перегрузка! Нагрузка CPU зашкаливает за пределы!"
    },
    "watchdog_down": {
      "en": "Circuit broken! Watchdog target lost power!",
      "ru": "Цепь разорвана! Цель Watchdog потеряла питание!"
    },
    "watchdog_up": {
      "en": "Power restored! The endpoint is live at full speed!",
      "ru": "Питание восстановлено! Сервис снова работает на полной скорости!"
    },
    "ci_failed": {
      "en": "Short circuit! The CI pipeline failed!",
      "ru": "Короткое замыкание! Пайплайн CI провалился!"
    },
    "timer_done": {
      "en": "Speed timer complete! Ready for the next dash!",
      "ru": "Скоростной таймер завершён! Готов к следующему рывку!"
    },
    "monitoring_alert": {
      "en": "High voltage alert! Monitoring flagged a critical spike!",
      "ru": "Высоковольтная тревога! Мониторинг зафиксировал критический скачок!"
    }
  },
  "mag": {
    "cpu_critical": {
      "en": "Magnetic overload! CPU heat is spiking—pull back the load!",
      "ru": "Магнитная перегрузка! Температура CPU растёт — сними нагрузку!"
    },
    "watchdog_down": {
      "en": "Polarity lost! Watchdog endpoint is unreachable!",
      "ru": "Полярность потеряна! Сервис Watchdog недоступен!"
    },
    "watchdog_up": {
      "en": "Field stabilized! The endpoint is back online!",
      "ru": "Поле стабилизировано! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "Crush failed! The CI build collapsed on check!",
      "ru": "Сокрушение не удалось! Сборка CI рухнула на проверке!"
    },
    "timer_done": {
      "en": "Magnetize timer complete! Time to review!",
      "ru": "Таймер Магнетизации завершён! Время проверки!"
    },
    "monitoring_alert": {
      "en": "Critical anomaly pulled into monitoring!",
      "ru": "Критическая аномалия притянута в мониторинг!"
    }
  },
  "mesa": {
    "cpu_critical": {
      "en": "Guns are running hot! Critical CPU load in sight!",
      "ru": "Стволы раскалились! Вижу критическую нагрузку CPU!"
    },
    "watchdog_down": {
      "en": "Target vanished from the range. Watchdog says it's down.",
      "ru": "Цель исчезла со стрельбища. Watchdog говорит, она упала."
    },
    "watchdog_up": {
      "en": "Target's back in my sights. Endpoint operational.",
      "ru": "Цель снова на мушке. Сервис в строю."
    },
    "ci_failed": {
      "en": "Misfire on the CI pipeline. Check the chamber logs.",
      "ru": "Осечка в пайплайне CI. Проверь логи."
    },
    "timer_done": {
      "en": "Peacemaker timer's done. Holster up and take a look.",
      "ru": "Таймер Миротворца готов. Убирай стволы и смотри."
    },
    "monitoring_alert": {
      "en": "Draw! Critical alert just popped up in monitoring!",
      "ru": "К бою! В мониторинге всплыл критический алерт!"
    }
  },
  "wisp": {
    "cpu_critical": {
      "en": "Sol Gate flare! CPU temperature is reaching critical heat!",
      "ru": "Вспышка Врат Солнца! Температура CPU достигла критического жара!"
    },
    "watchdog_down": {
      "en": "A reservoir mote faded out. Watchdog target is down.",
      "ru": "Частица резервуара угасла. Цель Watchdog недоступна."
    },
    "watchdog_up": {
      "en": "Haste mote restored! The endpoint is back online.",
      "ru": "Частица скорости восстановлена! Сервис снова в сети."
    },
    "ci_failed": {
      "en": "Breach Surge missed! The CI pipeline has failed.",
      "ru": "Всплеск прорыва не сработал! Пайплайн CI провалился."
    },
    "timer_done": {
      "en": "Focus timer complete. Floating on to the next task.",
      "ru": "Таймер фокуса завершён. Переходим к следующей задаче."
    },
    "monitoring_alert": {
      "en": "Critical shimmer in monitoring! Inspect the alerts.",
      "ru": "Критическое мерцание в мониторинге! Проверь алерты."
    }
  },
  "gauss": {
    "cpu_critical": {
      "en": "Redline maxed out! CPU heat is way past redline—brake now!",
      "ru": "Красная черта пробита! Нагрев CPU за пределом — тормози!"
    },
    "watchdog_down": {
      "en": "Whoa, hit a wall! Watchdog target just went offline!",
      "ru": "Ого, врезались в стену! Цель Watchdog ушла в оффлайн!"
    },
    "watchdog_up": {
      "en": "Mach Rush! We're back up and running at full speed!",
      "ru": "Рывок Маха! Мы снова в сети на полной скорости!"
    },
    "ci_failed": {
      "en": "Kinetic crash! The CI build wiped out!",
      "ru": "Кинетический краш! Сборка CI вылетела с трассы!"
    },
    "timer_done": {
      "en": "Finish line! Focus timer done in record time!",
      "ru": "Финиш! Таймер фокуса завершён в рекордное время!"
    },
    "monitoring_alert": {
      "en": "Thermal Sunder alert! Critical warning in monitoring!",
      "ru": "Термальный раскол! Критический алерт в мониторинге!"
    }
  },
  "arthur": {
    "cpu_critical": {
      "en": "Hex command: CPU is overheating! Cut the rogue threads!",
      "ru": "Команда Гекса: CPU перегревается! Обруби лишние потоки!"
    },
    "watchdog_down": {
      "en": "Comms are out! A watchdog target in 1999 just dropped!",
      "ru": "Связь пропала! Одна из целей Watchdog упала!"
    },
    "watchdog_up": {
      "en": "Line's clear again. The endpoint is back up.",
      "ru": "Линия снова чиста. Сервис вернулся в строй."
    },
    "ci_failed": {
      "en": "The CI run failed. Check the logs and tighten up.",
      "ru": "Запуск CI провалился. Проверь логи и соберись."
    },
    "timer_done": {
      "en": "Timer's up. Good work—let's check the board.",
      "ru": "Время вышло. Хорошая работа — сверимся с задачами."
    },
    "monitoring_alert": {
      "en": "Heads up: critical alert incoming from monitoring!",
      "ru": "Внимание: поступает критический алерт из мониторинга!"
    }
  },
  "aoi": {
    "cpu_critical": {
      "en": "Whoa, mag-locks are glowing! CPU is way too hot!",
      "ru": "Ого, магниты раскалились! Процессор слишком горячий!"
    },
    "watchdog_down": {
      "en": "Hey, we lost ping on a watchdog endpoint!",
      "ru": "Эй, мы потеряли пинг до сервиса Watchdog!"
    },
    "watchdog_up": {
      "en": "Sweet! Signal snapped right back! Service is up!",
      "ru": "Супер! Сигнал вернулся на место! Сервис работает!"
    },
    "ci_failed": {
      "en": "Ugh, the CI build snapped. Let's check what broke.",
      "ru": "Эх, сборка CI оборвалась. Давай глянем, что сломалось."
    },
    "timer_done": {
      "en": "Ding! Focus timer finished! Nice rhythm!",
      "ru": "Дзынь! Таймер фокуса готов! Отличный ритм!"
    },
    "monitoring_alert": {
      "en": "Careful! Monitoring just flashed a critical alert!",
      "ru": "Осторожно! В мониторинге вспыхнул критический алерт!"
    }
  },
  "amir": {
    "cpu_critical": {
      "en": "HOLD ON! CPU load is spiking like crazy! Kill the heavy process!",
      "ru": "СТОП! Нагрузка CPU взлетела до небес! Убей тяжёлый процесс!"
    },
    "watchdog_down": {
      "en": "Uh oh! Watchdog target just went down—pinging 404!",
      "ru": "Ой-ой! Цель Watchdog только что легла!"
    },
    "watchdog_up": {
      "en": "BOOM! Back online! Best netrunner in Höllvania!",
      "ru": "БУМ! Снова в сети! Лучший хакер в Хёльвании!"
    },
    "ci_failed": {
      "en": "Aw man, CI build crashed! Let's speedrun fixing those logs!",
      "ru": "Эх, сборка CI упала! Давай заспидраним починку по логам!"
    },
    "timer_done": {
      "en": "Timer's done! Achievement unlocked: Focus Master!",
      "ru": "Таймер готов! Достижение открыто: Мастер Фокуса!"
    },
    "monitoring_alert": {
      "en": "RED ALERT! Monitoring is pinging critical non-stop!",
      "ru": "КРАСНАЯ ТРЕВОГА! Мониторинг сыпет критическими алертами!"
    }
  },
  "eleanor": {
    "cpu_critical": {
      "en": "I can hear the CPU screaming in the hive mind. Cool it down.",
      "ru": "Я слышу, как CPU кричит в коллективном разуме. Охлади его."
    },
    "watchdog_down": {
      "en": "A thread in the network just went silent. Watchdog is down.",
      "ru": "Нить в сети оборвалась. Сервис Watchdog замолчал."
    },
    "watchdog_up": {
      "en": "The signal resonates again. The endpoint is restored.",
      "ru": "Сигнал снова звучит. Сервис восстановлен."
    },
    "ci_failed": {
      "en": "A dark thought in the pipeline—the CI build failed.",
      "ru": "Тёмный сбой в пайплайне — сборка CI провалилась."
    },
    "timer_done": {
      "en": "The countdown fades. Your focus timer is complete.",
      "ru": "Отсчёт затихает. Твой таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "Critical disturbance sensed in monitoring. Look closely.",
      "ru": "В мониторинге ощущается критический сбой. Присмотрись."
    }
  },
  "lettie": {
    "cpu_critical": {
      "en": "Ay, dios! Your CPU is burning up! Do triage right now!",
      "ru": "Ай, диос! Твой процессор горит! Срочная сортировка процессов!"
    },
    "watchdog_down": {
      "en": "We've got a code blue! A watchdog endpoint just flatlined!",
      "ru": "У нас синий код! Сервис Watchdog только что отключился!"
    },
    "watchdog_up": {
      "en": "Pulse is back. The endpoint stabilized.",
      "ru": "Пульс вернулся. Сервис стабилизировался."
    },
    "ci_failed": {
      "en": "The CI build bled out. Check the logs and stitch it back.",
      "ru": "Сборка CI не выжила. Проверь логи и зашей ошибку."
    },
    "timer_done": {
      "en": "Shift timer's done. Take a breath before the next round.",
      "ru": "Таймер смены вышел. Переведи дух перед следующим заходом."
    },
    "monitoring_alert": {
      "en": "Critical triage alert from monitoring! Move it!",
      "ru": "Критическая тревога из мониторинга! Живее!"
    }
  },
  "quincy": {
    "cpu_critical": {
      "en": "Oi! CPU heat's off the charts! Snipe that rogue process!",
      "ru": "Эй! Температура CPU зашкаливает! Сними этот процесс!"
    },
    "watchdog_down": {
      "en": "Lost visual on a watchdog target. It's down, mate.",
      "ru": "Потерял цель Watchdog из виду. Она легла, приятель."
    },
    "watchdog_up": {
      "en": "Back in the crosshairs. Endpoint's up and running.",
      "ru": "Снова в прицеле. Сервис работает."
    },
    "ci_failed": {
      "en": "Missed the shot—CI build failed. Check the trajectory.",
      "ru": "Промах — сборка CI провалилась. Проверь логи."
    },
    "timer_done": {
      "en": "Clock's up. Focus timer complete, sharp shooter.",
      "ru": "Время вышло. Таймер фокуса завершён, снайпер."
    },
    "monitoring_alert": {
      "en": "Hostile blip on monitoring! Critical alert!",
      "ru": "Враждебная отметка в мониторинге! Критический алерт!"
    }
  },
  "flare": {
    "cpu_critical": {
      "en": "PYROTECHNICS OVERLOAD! CPU is blazing hotter than an encore!",
      "ru": "ПЕРЕГРУЗКА ПИРОТЕХНИКИ! CPU пылает жарче, чем выход на бис!"
    },
    "watchdog_down": {
      "en": "Amp blew out! A watchdog endpoint just went silent!",
      "ru": "Усилок выбило! Сервис Watchdog замолчал!"
    },
    "watchdog_up": {
      "en": "Soundcheck's back! The endpoint is rocking again!",
      "ru": "Саундчек вернулся! Сервис снова качает!"
    },
    "ci_failed": {
      "en": "Broke a string on stage—the CI build failed!",
      "ru": "Струна лопнула на сцене — сборка CI провалилась!"
    },
    "timer_done": {
      "en": "Set's over! Focus timer complete! Encore?",
      "ru": "Сет окончен! Таймер фокуса завершён! На бис?"
    },
    "monitoring_alert": {
      "en": "Feedback screech! Critical alert in monitoring!",
      "ru": "Критическая тревога в мониторинге! Врубай внимание!"
    }
  },
  "kaya": {
    "cpu_critical": {
      "en": "Molecular Prime alert! Thermal chain reaction on the CPU!",
      "ru": "Тревога Молекулярного Заряда! Цепная реакция нагрева CPU!"
    },
    "watchdog_down": {
      "en": "Wormhole collapsed! A watchdog endpoint is unreachable!",
      "ru": "Червоточина схлопнулась! Цель Watchdog недоступна!"
    },
    "watchdog_up": {
      "en": "Portal stabilized! The endpoint is back online!",
      "ru": "Портал стабилизирован! Сервис снова в сети!"
    },
    "ci_failed": {
      "en": "Equation unbalanced—the CI pipeline failed!",
      "ru": "Уравнение не сошлось — пайплайн CI провалился!"
    },
    "timer_done": {
      "en": "Quantum timer complete! Ready for the next experiment?",
      "ru": "Квантовый таймер завершён! Готов к новому эксперименту?"
    },
    "monitoring_alert": {
      "en": "Critical antimatter spike in monitoring!",
      "ru": "Критический скачок антиматерии в мониторинге!"
    }
  },
  "velimir": {
    "cpu_critical": {
      "en": "Too hot in here! Dropping Avalanche on that CPU spike!",
      "ru": "Слишком жарко! Сбрасываю Лавину на этот скачок CPU!"
    },
    "watchdog_down": {
      "en": "Ice cracked on the line. Watchdog target went down.",
      "ru": "Лёд треснул на линии. Цель Watchdog упала."
    },
    "watchdog_up": {
      "en": "Frozen solid again. The endpoint is back online.",
      "ru": "Снова держит крепко. Сервис вернулся в сеть."
    },
    "ci_failed": {
      "en": "Cold snap! The CI build failed—go check the logs.",
      "ru": "Заморозки! Сборка CI упала — иди проверь логи."
    },
    "timer_done": {
      "en": "Timer's done. Pour a cold one and take a breather.",
      "ru": "Таймер вышел. Наливай прохладного и передохни."
    },
    "monitoring_alert": {
      "en": "Blizzard warning! Critical alert in monitoring!",
      "ru": "Штормовое предупреждение! Критический алерт в мониторинге!"
    }
  },
  "minerva": {
    "cpu_critical": {
      "en": "Miasma warning! Something toxic is choking the CPU!",
      "ru": "Тревога Миазмы! Что-то токсичное душит CPU!"
    },
    "watchdog_down": {
      "en": "Containment breach! A watchdog endpoint just dropped!",
      "ru": "Нарушение изоляции! Сервис Watchdog отключился!"
    },
    "watchdog_up": {
      "en": "Pathogen cleared. The endpoint is operational again.",
      "ru": "Патоген устранён. Сервис снова в строю."
    },
    "ci_failed": {
      "en": "The CI test failed. Purge the defective commit.",
      "ru": "Тест CI провалился. Вычисти дефектный коммит."
    },
    "timer_done": {
      "en": "Quarantine timer complete. Proceed with your review.",
      "ru": "Карантинный таймер завершён. Переходи к проверке."
    },
    "monitoring_alert": {
      "en": "Toxic spike! Critical alert reported by monitoring!",
      "ru": "Токсичный всплеск! Мониторинг сообщает о критическом алерте!"
    }
  },
  "marie": {
    "cpu_critical": {
      "en": "Thermal warning! CPU load has crossed the critical limit!",
      "ru": "Тепловое предупреждение! Нагрузка CPU превысила критический предел!"
    },
    "watchdog_down": {
      "en": "Signal lost! A watchdog endpoint is no longer responding.",
      "ru": "Сигнал потерян! Сервис Watchdog больше не отвечает."
    },
    "watchdog_up": {
      "en": "Link restored! The endpoint is back online.",
      "ru": "Связь восстановлена! Сервис снова в сети."
    },
    "ci_failed": {
      "en": "The CI pipeline failed. Check the build logs.",
      "ru": "Пайплайн CI завершился ошибкой. Проверьте логи сборки."
    },
    "timer_done": {
      "en": "Focus timer complete. Ready for the next step.",
      "ru": "Таймер фокуса завершён. Готова к следующему шагу."
    },
    "monitoring_alert": {
      "en": "Critical alert detected in monitoring!",
      "ru": "В мониторинге зафиксирован критический алерт!"
    }
  },
  "lyon": {
    "cpu_critical": {
      "en": "Careful! CPU temperature and load are critical!",
      "ru": "Осторожно! Температура и нагрузка CPU критические!"
    },
    "watchdog_down": {
      "en": "Watchdog alert: a monitored service went down.",
      "ru": "Тревога Watchdog: отслеживаемый сервис упал."
    },
    "watchdog_up": {
      "en": "The service has recovered and is back online.",
      "ru": "Сервис восстановился и снова в сети."
    },
    "ci_failed": {
      "en": "CI build failed. Time to inspect what broke.",
      "ru": "Сборка CI упала. Пора проверить, что сломалось."
    },
    "timer_done": {
      "en": "Focus timer finished. Take a quick look.",
      "ru": "Таймер фокуса окончен. Время подвести итог."
    },
    "monitoring_alert": {
      "en": "Monitoring raised a critical alert!",
      "ru": "Мониторинг поднял критический алерт!"
    }
  },
  "roathe": {
    "cpu_critical": {
      "en": "Reactor heat critical! Trim those runaway processes!",
      "ru": "Критический нагрев! Притормози лишние процессы!"
    },
    "watchdog_down": {
      "en": "Endpoint down! Watchdog lost the connection!",
      "ru": "Сервис упал! Watchdog потерял соединение!"
    },
    "watchdog_up": {
      "en": "Connection re-established. Endpoint is back.",
      "ru": "Соединение восстановлено. Сервис снова в строю."
    },
    "ci_failed": {
      "en": "The CI run failed. Check the error logs.",
      "ru": "Запуск CI провалился. Проверь логи ошибок."
    },
    "timer_done": {
      "en": "Focus timer complete.",
      "ru": "Таймер фокуса завершён."
    },
    "monitoring_alert": {
      "en": "Critical alert in monitoring! Immediate check needed.",
      "ru": "Критический алерт в мониторинге! Нужна проверка."
    }
  }
};
