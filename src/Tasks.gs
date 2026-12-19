/**
 * AI Hub — персональные задачи и очередь длительных заданий.
 */

const AIHubTasks = {
  TASKS_KEY: "PERSONAL_TASKS",
  QUEUE_KEY: "JOB_QUEUE",

  listTasks() {
    const list = AIHubConfig.getJson(this.TASKS_KEY, []);
    return Array.isArray(list) ? list : [];
  },

  saveTasks(list) {
    AIHubConfig.setJson(this.TASKS_KEY, list.slice(0, 50));
  },

  addTask(title) {
    const clean = String(title || "").trim().slice(0, 200);
    if (!clean) return { ok: false, error: "Текст задачи пуст." };
    const list = this.listTasks();
    const task = {
      id: list.length ? Math.max.apply(null, list.map(t => t.id || 0)) + 1 : 1,
      title: clean,
      done: false,
      createdAt: new Date().toISOString()
    };
    list.push(task);
    this.saveTasks(list);

    if (AIHubStorage.isSheetAvailable()) {
      try {
        const sheet = AIHubStorage.ensureSheet(AIHubStorage.SHEETS.TASKS, ["ID", "Создана", "Статус", "Задача"]);
        if (sheet) sheet.appendRow([task.id, task.createdAt, "open", task.title]);
      } catch (e) {
        // Не критично, основная копия уже сохранена
      }
    }
    return { ok: true, task: task };
  },

  completeTask(id) {
    const list = this.listTasks();
    const found = list.find(t => t.id === Number(id));
    if (!found) return { ok: false, error: "Задача №" + id + " не найдена." };
    found.done = true;
    found.doneAt = new Date().toISOString();
    this.saveTasks(list);
    return { ok: true, task: found };
  },

  formatTasks() {
    const open = this.listTasks().filter(t => !t.done);
    if (!open.length) {
      return "📋 Активных задач нет.\n\nДобавить: /task Купить тетрадь\nЗавершить: /done 1";
    }
    let out = "📋 Мои задачи (" + open.length + ")\n\n";
    open.forEach(t => {
      out += "⬜ " + t.id + ". " + t.title + "\n";
    });
    out += "\nЗавершить: /done <номер>\nДобавить: /task <текст>";
    return out;
  },

  // ── Очередь длительных заданий ──────────────────────────────

  listQueue() {
    const q = AIHubConfig.getJson(this.QUEUE_KEY, []);
    return Array.isArray(q) ? q : [];
  },

  enqueue(type, payload) {
    const q = this.listQueue();
    const job = {
      id: "job_" + Utilities.getUuid().slice(0, 8),
      type: String(type),
      payload: payload || {},
      status: "queued",
      attempts: 0,
      createdAt: new Date().toISOString()
    };
    q.push(job);
    AIHubConfig.setJson(this.QUEUE_KEY, q.slice(-25));
    return job;
  },

  processQueue() {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(1000)) return { processed: 0, reason: "locked" };
    const started = Date.now();
    let processed = 0;

    try {
      const q = this.listQueue();
      const remaining = [];
      for (let i = 0; i < q.length; i++) {
        const job = q[i];
        if (job.status !== "queued") continue;
        if (Date.now() - started > AIHUB_APP.TIMING.QUEUE_BUDGET_MS) {
          remaining.push(job);
          continue;
        }
        job.attempts++;
        try {
          if (job.type === "prune_memory") {
            AIHubMemory.pruneExpired();
          } else if (job.type === "daily_digest" && AIHubConfig.hasSecret("OWNER_ID")) {
            AIHubTelegram.send(AIHubCalendar.formatDaySchedule(0), AIHubKeyboard.calendarQuick());
          }
          job.status = "done";
          processed++;
        } catch (e) {
          if (job.attempts < 3) {
            remaining.push(job);
          } else {
            AIHubStorage.logAction("queue_error", job.type + ": " + AIHubSecurity.sanitizeError(e), "error");
          }
        }
      }
      AIHubConfig.setJson(this.QUEUE_KEY, remaining);
      return { processed: processed, remaining: remaining.length };
    } finally {
      lock.releaseLock();
    }
  }
};
