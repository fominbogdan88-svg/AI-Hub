/**
 * AI Hub — учёт токенов (дневной и месячный), запросов, локальных команд
 * и опциональной стоимости Arena API (ТОЛЬКО при заданных пользователем проверенных тарифах).
 */

const AIHubStats = {
  todayStamp(now) {
    return Utilities.formatDate(now || new Date(), AIHubConfig.timezone(), "yyyyMMdd");
  },

  monthStamp(now) {
    return Utilities.formatDate(now || new Date(), AIHubConfig.timezone(), "yyyyMM");
  },

  dailyKey(provider, now) {
    return "TOK_D_" + provider + "_" + this.todayStamp(now);
  },

  monthlyKey(provider, now) {
    return "TOK_M_" + provider + "_" + this.monthStamp(now);
  },

  usedToday(provider, now) {
    return AIHubConfig.getNum(this.dailyKey(provider, now), 0);
  },

  usedMonth(provider, now) {
    return AIHubConfig.getNum(this.monthlyKey(provider, now), 0);
  },

  dailyLimit(provider) {
    return provider === "arena"
      ? AIHubConfig.getNum("ARENA_DAILY_LIMIT", AIHUB_APP.ARENA.DEFAULT_DAILY_LIMIT)
      : AIHubConfig.getNum("GIGA_DAILY_LIMIT", AIHUB_APP.GIGA.DEFAULT_DAILY_LIMIT);
  },

  monthlyLimit(provider) {
    return provider === "arena"
      ? AIHubConfig.getNum("ARENA_MONTHLY_LIMIT", AIHUB_APP.ARENA.DEFAULT_MONTHLY_LIMIT)
      : AIHubConfig.getNum("GIGA_MONTHLY_LIMIT", AIHUB_APP.GIGA.DEFAULT_MONTHLY_LIMIT);
  },

  /**
   * Консервативная оценка входных токенов (для кириллицы/JSON ~ 1 токен на 2 символа).
   */
  estimateTokens(messages) {
    const raw = typeof messages === "string" ? messages : JSON.stringify(messages);
    return Math.max(1, Math.ceil(raw.length / 2));
  },

  /**
   * Проверка дневного и месячного бюджетов перед запросом к модели.
   */
  checkBudget(provider, inputEstimate, desiredOutput) {
    const dUsed = this.usedToday(provider);
    const dLimit = this.dailyLimit(provider);
    const mUsed = this.usedMonth(provider);
    const mLimit = this.monthlyLimit(provider);

    const dRemaining = dLimit - dUsed;
    const mRemaining = mLimit - mUsed;
    const remaining = Math.min(dRemaining, mRemaining);
    const allowedOutput = Math.min(desiredOutput, remaining - inputEstimate);

    if (dRemaining <= inputEstimate) {
      return {
        ok: false,
        reason: "daily_limit_exceeded",
        allowedOutput: 0,
        dailyRemaining: Math.max(0, dRemaining),
        monthlyRemaining: Math.max(0, mRemaining)
      };
    }
    if (mRemaining <= inputEstimate) {
      return {
        ok: false,
        reason: "monthly_limit_exceeded",
        allowedOutput: 0,
        dailyRemaining: Math.max(0, dRemaining),
        monthlyRemaining: Math.max(0, mRemaining)
      };
    }
    if (!Number.isFinite(allowedOutput) || allowedOutput < 60) {
      return {
        ok: false,
        reason: "insufficient_budget_for_output",
        allowedOutput: 0,
        dailyRemaining: Math.max(0, dRemaining),
        monthlyRemaining: Math.max(0, mRemaining)
      };
    }
    return {
      ok: true,
      allowedOutput: Math.floor(allowedOutput),
      dailyRemaining: dRemaining,
      monthlyRemaining: mRemaining
    };
  },

  /**
   * Расчёт стоимости Arena только если пользователь явно указал проверенные тарифы за 1M токенов.
   */
  computeArenaCost(usage) {
    const inRateRaw = AIHubConfig.get("ARENA_INPUT_PRICE_PER_1M", "");
    const outRateRaw = AIHubConfig.get("ARENA_OUTPUT_PRICE_PER_1M", "");
    if (!inRateRaw || !outRateRaw) return null;

    const inRate = Number(inRateRaw);
    const outRate = Number(outRateRaw);
    if (!Number.isFinite(inRate) || !Number.isFinite(outRate) || inRate < 0 || outRate < 0) {
      return null;
    }

    const promptTokens = Number(usage && usage.prompt_tokens) || 0;
    const completionTokens = Number(usage && usage.completion_tokens) || 0;
    return (promptTokens / 1000000) * inRate + (completionTokens / 1000000) * outRate;
  },

  recordUsage(provider, usage, fallbackEstimate) {
    const total = Number(usage && usage.total_tokens) > 0
      ? Number(usage.total_tokens)
      : Math.max(0, Number(fallbackEstimate) || 0);

    AIHubConfig.inc(this.dailyKey(provider), total);
    AIHubConfig.inc(this.monthlyKey(provider), total);
    AIHubConfig.inc("TOTAL_" + provider, total);
    AIHubConfig.inc("CALLS_" + provider, 1);

    if (provider === "arena") {
      const cost = this.computeArenaCost(usage);
      if (cost !== null) {
        const prev = AIHubConfig.getNum("ARENA_EST_COST_M_" + this.monthStamp(), 0);
        AIHubConfig.set("ARENA_EST_COST_M_" + this.monthStamp(), (prev + cost).toFixed(6));
      }
    }

    AIHubConfig.set("LAST_SYNC_AT", new Date().toISOString());
    return total;
  },

  incLocal() {
    return AIHubConfig.inc("LOCAL_COMMANDS", 1);
  },

  snapshot() {
    const month = this.monthStamp();
    const hasArenaTariff = Boolean(
      AIHubConfig.get("ARENA_INPUT_PRICE_PER_1M", "") &&
      AIHubConfig.get("ARENA_OUTPUT_PRICE_PER_1M", "")
    );
    return {
      provider: AIHubConfig.provider(),
      giga: {
        today: this.usedToday("giga"),
        dailyLimit: this.dailyLimit("giga"),
        month: this.usedMonth("giga"),
        monthlyLimit: this.monthlyLimit("giga"),
        total: AIHubConfig.getNum("TOTAL_giga", 0),
        calls: AIHubConfig.getNum("CALLS_giga", 0)
      },
      arena: {
        today: this.usedToday("arena"),
        dailyLimit: this.dailyLimit("arena"),
        month: this.usedMonth("arena"),
        monthlyLimit: this.monthlyLimit("arena"),
        total: AIHubConfig.getNum("TOTAL_arena", 0),
        calls: AIHubConfig.getNum("CALLS_arena", 0),
        hasTariff: hasArenaTariff,
        estimatedMonthlyCost: hasArenaTariff
          ? AIHubConfig.getNum("ARENA_EST_COST_M_" + month, 0)
          : null
      },
      localCommands: AIHubConfig.getNum("LOCAL_COMMANDS", 0),
      lastSyncAt: AIHubConfig.get("LAST_SYNC_AT", "")
    };
  },

  formatTelegram() {
    const s = this.snapshot();
    let out =
      "📊 AI Hub — статистика\n\n" +
      "🟢 GigaChat\n" +
      "Сегодня: " + s.giga.today + " / " + s.giga.dailyLimit + "\n" +
      "За месяц: " + s.giga.month + " / " + s.giga.monthlyLimit + "\n" +
      "Всего: " + s.giga.total + " · Запросов: " + s.giga.calls + "\n\n" +
      "🔵 Arena API\n" +
      "Сегодня: " + s.arena.today + " / " + s.arena.dailyLimit + "\n" +
      "За месяц: " + s.arena.month + " / " + s.arena.monthlyLimit + "\n" +
      "Всего: " + s.arena.total + " · Запросов: " + s.arena.calls + "\n";

    if (s.arena.hasTariff && s.arena.estimatedMonthlyCost !== null) {
      out += "Оценка за месяц (по вашим тарифам): $" + s.arena.estimatedMonthlyCost.toFixed(4) + "\n";
    } else {
      out += "Стоимость: тарифы не заданы\n";
    }

    out +=
      "\n⚡ Локальных команд: " + s.localCommands + "\n" +
      "Активный провайдер: " + AIHubConfig.providerLabel(s.provider);

    return out;
  }
};
