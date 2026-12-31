
/* ============================================================
   SCHOOL OS 3.5
   Core application
   Storage: school_os_23_data
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
   1. CONFIGURATION
------------------------------------------------------------ */

const APP_VERSION = "3.5";
const STORAGE_KEY = "school_os_23_data";

const DAYS = [
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница"
];

const SHORT_DAYS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ"];

const DEFAULT_SCHEDULE = {
  "Понедельник": [
    "Английский язык",
    "Кембридж",
    "Геометрия",
    "Основы дизайна",
    "Русский язык",
    "Литература",
    "Прогулка / обед",
    "История"
  ],

  "Вторник": [
    "Алгебра",
    "Химия",
    "Биология",
    "География",
    "Физика",
    "Теория вероятности",
    "Прогулка / обед",
    "Обществознание"
  ],

  "Среда": [
    "Алгебра",
    "Английский язык",
    "Русский язык",
    "Литература",
    "Информатика",
    "ОБЗР",
    "Прогулка / обед",
    "История"
  ],

  "Четверг": [
    "Биология",
    "Геометрия",
    "География",
    "История",
    "Химия",
    "Кембридж",
    "Прогулка / обед",
    "Теннис"
  ],

  "Пятница": [
    "Физкультура",
    "Русский язык",
    "Физика",
    "Алгебра",
    "Английский язык",
    "Музыка",
    "Прогулка / обед",
    "Технология ИКТ"
  ]
};

const SUBJECTS = [
  ...new Set(Object.values(DEFAULT_SCHEDULE).flat())
].filter(subject => subject !== "Прогулка / обед");

const ACHIEVEMENTS = [
  {
    id: "first-grade",
    title: "Первый результат",
    description: "Добавь первую оценку.",
    icon: "✦",
    category: "Учёба",
    condition: d => d.grades.length >= 1
  },
  {
    id: "ten-grades",
    title: "Всё по полочкам",
    description: "Получи 10 оценок.",
    icon: "▤",
    category: "Учёба",
    condition: d => d.grades.length >= 10
  },
  {
    id: "twenty-grades",
    title: "Стабильность",
    description: "Получи 20 оценок.",
    icon: "▥",
    category: "Учёба",
    condition: d => d.grades.length >= 20
  },
  {
    id: "all-subjects",
    title: "Широкий кругозор",
    description: "Получи оценки по пяти предметам.",
    icon: "◈",
    category: "Учёба",
    condition: d => new Set(d.grades.map(g => g.subject)).size >= 5
  },
  {
    id: "excellent",
    title: "Отличный результат",
    description: "Получи первую пятёрку.",
    icon: "★",
    category: "Учёба",
    condition: d => d.grades.some(g => Number(g.value) === 5)
  },
  {
    id: "perfect-week",
    title: "Неделя без долгов",
    description: "Выполни пять домашних заданий.",
    icon: "✓",
    category: "Учёба",
    condition: d => d.homework.filter(h => h.completed).length >= 5
  },
  {
    id: "homework-ten",
    title: "Работа сделана",
    description: "Выполни десять домашних заданий.",
    icon: "▣",
    category: "Учёба",
    condition: d => d.homework.filter(h => h.completed).length >= 10
  },
  {
    id: "homework-twenty",
    title: "Без отговорок",
    description: "Выполни двадцать домашних заданий.",
    icon: "◆",
    category: "Учёба",
    condition: d => d.homework.filter(h => h.completed).length >= 20
  },
  {
    id: "first-goal",
    title: "Есть цель",
    description: "Создай первую цель.",
    icon: "◎",
    category: "Развитие",
    condition: d => d.goals.length >= 1
  },
  {
    id: "goal-complete",
    title: "Цель достигнута",
    description: "Заверши первую цель.",
    icon: "◉",
    category: "Развитие",
    condition: d => d.goals.some(g => g.completed)
  },
  {
    id: "three-goals",
    title: "Большие планы",
    description: "Создай три цели.",
    icon: "⌖",
    category: "Развитие",
    condition: d => d.goals.length >= 3
  },
  {
    id: "level-three",
    title: "Новый уровень",
    description: "Достигни третьего уровня.",
    icon: "⬡",
    category: "Развитие",
    condition: d => d.level >= 3
  },
  {
    id: "level-five",
    title: "На высоте",
    description: "Достигни пятого уровня.",
    icon: "⬢",
    category: "Развитие",
    condition: d => d.level >= 5
  },
  {
    id: "xp-hundred",
    title: "Первые сто",
    description: "Набери 100 XP.",
    icon: "✧",
    category: "Развитие",
    condition: d => d.xp >= 100
  },
  {
    id: "xp-five-hundred",
    title: "Опытный пользователь",
    description: "Набери 500 XP.",
    icon: "✺",
    category: "Развитие",
    condition: d => d.xp >= 500
  },
  {
    id: "calendar-event",
    title: "Планировщик",
    description: "Добавь событие в календарь.",
    icon: "▦",
    category: "Развитие",
    condition: d => d.events.length >= 1
  },
  {
    id: "secret-early",
    title: "Ранняя пташка",
    description: "Секретное достижение.",
    icon: "◌",
    category: "Секретные",
    secret: true,
    condition: d => d.stats.earlyTasks >= 3
  },
  {
    id: "secret-perfect",
    title: "Безупречность",
    description: "Секретное достижение.",
    icon: "◇",
    category: "Секретные",
    secret: true,
    condition: d => getAverage(d) >= 4.9 && d.grades.length >= 10
  },
  {
    id: "secret-organized",
    title: "Идеальный порядок",
    description: "Секретное достижение.",
    icon: "⌘",
    category: "Секретные",
    secret: true,
    condition: d => d.homework.length >= 10 &&
      d.homework.every(h => h.completed)
  },
  {
    id: "secret-veteran",
    title: "Старая школа",
    description: "Секретное достижение.",
    icon: "♜",
    category: "Секретные",
    secret: true,
    condition: d => d.stats.appDays >= 30
  }
];

/* ------------------------------------------------------------
   2. DEFAULT DATA
------------------------------------------------------------ */

function createDefaultData() {
  return {
    version: APP_VERSION,

    profile: {
      firstName: "",
      lastName: "",
      className: "8",
      year: "2026–2027",
      specialization: "",
      avatar: ""
    },

    settings: {
      theme: "dark",
      accent: "graphite",
      animations: true,
      gradeDisplay: "gauge",
      scheduleMode: "weekdays",
      notifications: true
    },

    schedule: structuredClone(DEFAULT_SCHEDULE),
    scheduleOverrides: {},

    grades: [],
    homework: [],
    events: [],
    goals: [],

    xp: 0,
    level: 1,

    achievements: [],

    stats: {
      earlyTasks: 0,
      appDays: 0,
      lastVisit: null,
      firstLaunch: new Date().toISOString()
    },

    welcomeCompleted: false
  };
}

function mergeDefaults(saved) {
  const defaults = createDefaultData();

  if (!saved || typeof saved !== "object") return defaults;

  const result = {
    ...defaults,
    ...saved,

    profile: {
      ...defaults.profile,
      ...(saved.profile || {})
    },

    settings: {
      ...defaults.settings,
      ...(saved.settings || {})
    },

    schedule: {
      ...structuredClone(DEFAULT_SCHEDULE),
      ...(saved.schedule || {})
    },

    stats: {
      ...defaults.stats,
      ...(saved.stats || {})
    },

    scheduleOverrides: saved.scheduleOverrides || {},

    grades: Array.isArray(saved.grades) ? saved.grades : [],
    homework: Array.isArray(saved.homework) ? saved.homework : [],
    events: Array.isArray(saved.events) ? saved.events : [],
    goals: Array.isArray(saved.goals) ? saved.goals : [],
    achievements: Array.isArray(saved.achievements) ? saved.achievements : []
  };

  result.xp = Number(result.xp) || 0;
  result.level = Math.max(1, Number(result.level) || 1);

  return result;
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return createDefaultData();

    return mergeDefaults(JSON.parse(raw));
  } catch (error) {
    console.error("School OS: storage read error", error);
    return createDefaultData();
  }
}

let data = loadData();

function saveData() {
  try {
    data.version = APP_VERSION;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("School OS: storage write error", error);
    showToast("Не удалось сохранить данные");
    return false;
  }
}

/* ------------------------------------------------------------
   3. HELPERS
------------------------------------------------------------ */

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function uid() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getWeekday(date = new Date()) {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

function getAverage(source = data) {
  if (!source.grades.length) return 0;

  const total = source.grades.reduce(
    (sum, grade) => sum + Number(grade.value),
    0
  );

  return total / source.grades.length;
}

function getGradeColor(average) {
  if (average < 2.5) return "var(--danger)";
  if (average < 3.5) return "var(--warning)";
  if (average < 4.5) return "#a8c99e";
  return "var(--success)";
}

function getLevelFromXP(xp) {
  return Math.floor(Math.max(0, xp) / 100) + 1;
}

function getXPInLevel(xp) {
  return Math.max(0, xp) % 100;
}

function getInitials() {
  const first = data.profile.firstName?.trim()?.[0] || "";
  const last = data.profile.lastName?.trim()?.[0] || "";
  return (first + last).toUpperCase() || "SOS";
}

function getFullName() {
  const name = [
    data.profile.firstName,
    data.profile.lastName
  ].filter(Boolean).join(" ");

  return name || "Новый пользователь";
}

function showToast(message) {
  const container = $("#toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    <span class="toast-icon">✓</span>
    <span class="toast-message">${escapeHTML(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

function openModal(title, content, footer = "") {
  const overlay = $("#modalOverlay");
  const card = $("#modalCard");
  const contentNode = $("#modalContent");

  if (!overlay || !card || !contentNode) return;

  card.innerHTML = `
    <div class="modal-header">
      <div>
        <span class="eyebrow">SCHOOL OS 3.5</span>
        <h2>${escapeHTML(title)}</h2>
      </div>
      <button class="icon-button" data-action="close-modal" aria-label="Закрыть">×</button>
    </div>

    <div class="modal-content" id="modalContent">${content}</div>

    ${footer ? `<div class="modal-footer">${footer}</div>` : ""}
  `;

  overlay.classList.remove("hidden");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const overlay = $("#modalOverlay");
  if (!overlay) return;

  overlay.classList.add("hidden");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function setTheme() {
  document.body.dataset.theme = data.settings.theme;
  document.body.dataset.accent = data.settings.accent;

  if (!data.settings.animations) {
    document.body.classList.add("reduce-motion");
  } else {
    document.body.classList.remove("reduce-motion");
  }

  saveData();
}

function getTodayName() {
  return DAYS[getWeekday()];
}

function getScheduleForDate(date) {
  const key = dateKey(date);

  if (data.scheduleOverrides[key]) {
    return data.scheduleOverrides[key];
  }

  const weekday = getWeekday(date);

  if (weekday > 4) return [];

  return data.schedule[DAYS[weekday]] || [];
}

/* ------------------------------------------------------------
   4. XP AND ACHIEVEMENTS
------------------------------------------------------------ */

function addXP(amount, reason = "Получен опыт") {
  const previousLevel = data.level;

  data.xp += amount;
  data.level = getLevelFromXP(data.xp);

  saveData();

  if (data.level > previousLevel) {
    showToast(`Новый уровень! Теперь ты на уровне ${data.level}`);
  } else {
    showToast(`${reason}: +${amount} XP`);
  }

  checkAchievements();
  renderProfile();
}

function checkAchievements() {
  let changed = false;

  ACHIEVEMENTS.forEach(achievement => {
    const unlocked = data.achievements.includes(achievement.id);

    if (!unlocked && achievement.condition(data)) {
      data.achievements.push(achievement.id);
      changed = true;

      setTimeout(() => {
        showToast(`Достижение открыто: ${achievement.title}`);
      }, 350);
    }
  });

  if (changed) saveData();
}

/* ------------------------------------------------------------
   5. NAVIGATION
------------------------------------------------------------ */

const PAGE_TITLES = {
  home: "Главная",
  grades: "Оценки",
  analytics: "Аналитика",
  homework: "Домашние задания",
  calendar: "Календарь",
  goals: "Цели",
  achievements: "Достижения",
  profile: "Профиль",
  subject: "Предмет"
};

function navigate(page) {
  if (!PAGE_TITLES[page]) return;

  $$(".page, [id^='view-']").forEach(element => {
    element.classList.remove("active");
  });

  const view = $(`#view-${page}`);
  if (view) view.classList.add("active");

  $$(".nav-item, .bottom-nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  const title = $("#topbarTitle");
  if (title) title.textContent = PAGE_TITLES[page];

  const heading = $("#pageTitle");
  if (heading) heading.textContent = PAGE_TITLES[page];

  closeSidebar();

  const renderers = {
    home: renderHome,
    grades: renderGrades,
    analytics: renderAnalytics,
    homework: renderHomework,
    calendar: renderCalendar,
    goals: renderGoals,
    achievements: renderAchievements,
    profile: renderProfile
  };

  if (renderers[page]) renderers[page]();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openSidebar() {
  $("#sidebar")?.classList.add("open");
  document.body.classList.add("sidebar-open");
}

function closeSidebar() {
  $("#sidebar")?.classList.remove("open");
  document.body.classList.remove("sidebar-open");
}

/* ------------------------------------------------------------
   6. PROFILE HEADER
------------------------------------------------------------ */

function renderIdentity() {
  const initials = getInitials();

  const avatarInitials = $("#avatarInitials");
  const sidebarAvatar = $("#sidebarAvatar");
  const sidebarName = $("#sidebarName");
  const sidebarClass = $("#sidebarClass");

  if (avatarInitials) avatarInitials.textContent = initials;
  if (sidebarAvatar) sidebarAvatar.textContent = initials;
  if (sidebarName) sidebarName.textContent = getFullName();

  if (sidebarClass) {
    sidebarClass.textContent = `${data.profile.className || "8"} класс`;
  }
}

/* ------------------------------------------------------------
   7. HOME AND SCHEDULE
------------------------------------------------------------ */

let selectedDate = new Date();
let selectedWeekday = getWeekday();
let scheduleMode = data.settings.scheduleMode || "weekdays";

function renderHome() {
  const container = $("#homeContent");
  if (!container) return;

  const today = new Date();
  const date = selectedDate;
  const isToday = dateKey(date) === dateKey(today);

  const lessons = getScheduleForDate(date);
  const dayName = DAYS[getWeekday(date)] || "Выходной";

  const greeting = data.profile.firstName
    ? `Привет, ${escapeHTML(data.profile.firstName)}.`
    : "Твоя учебная неделя.";

  const weekdayButtons = DAYS.map((day, index) => `
    <button
      class="weekday-button ${getWeekday(date) === index ? "active" : ""}"
      data-action="select-weekday"
      data-day="${index}">
      <span>${SHORT_DAYS[index]}</span>
      <strong>${day.slice(0, 2)}</strong>
    </button>
  `).join("");

  const lessonHTML = lessons.length
    ? lessons.map((subject, index) => {
        const isBreak = subject === "Прогулка / обед";

        return `
          <button
            class="lesson-card ${isBreak ? "break-card" : ""}"
            data-action="open-subject"
            data-subject="${escapeHTML(subject)}"
            data-index="${index}">
            <span class="lesson-number">${String(index + 1).padStart(2, "0")}</span>
            <span class="lesson-main">
              <span class="lesson-name">${escapeHTML(subject)}</span>
              <span class="lesson-description">
                ${isBreak ? "Перерыв" : "Открыть информацию о занятии"}
              </span>
            </span>
            <span class="lesson-arrow">↗</span>
          </button>
        `;
      }).join("")
    : `
      <div class="empty-state">
        <span class="empty-icon">◷</span>
        <strong>На этот день уроков нет</strong>
        <p>Выходной или расписание ещё не заполнено.</p>
      </div>
    `;

  container.innerHTML = `
    <div class="page-heading home-heading">
      <div>
        <span class="eyebrow">SCHOOL OS / HOME</span>
        <h1>${greeting}</h1>
        <p class="page-description">
          <span class="status-pulse"></span>
          ${isToday ? "Сегодня" : "Выбранный день"} · ${escapeHTML(formatDate(date))}
        </p>
      </div>

      <div class="home-date-block">
        <span>${escapeHTML(dayName)}</span>
        <strong>${date.toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "long"
        })}</strong>
      </div>
    </div>

    <section class="schedule-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">YOUR DAY</span>
          <h2>Расписание</h2>
        </div>

        <button class="secondary-button"
          data-action="edit-schedule">
          Редактировать ↗
        </button>
      </div>

      <div class="schedule-toolbar">
        <div class="schedule-mode-switch">
          <button class="mode-button ${scheduleMode === "weekdays" ? "active" : ""}"
            data-action="schedule-mode" data-mode="weekdays">
            Дни недели
          </button>

          <button class="mode-button ${scheduleMode === "dates" ? "active" : ""}"
            data-action="schedule-mode" data-mode="dates">
            Даты
          </button>
        </div>

        <div class="schedule-navigation">
          <button class="icon-button small"
            data-action="schedule-prev" aria-label="Предыдущий день">‹</button>

          <span>${escapeHTML(dayName)}</span>

          <button class="icon-button small"
            data-action="schedule-next" aria-label="Следующий день">›</button>
        </div>
      </div>

      ${scheduleMode === "weekdays" ? `
        <div class="weekday-selector">${weekdayButtons}</div>
      ` : `
        <div class="date-selector">
          <div class="date-selector-heading">
            <span>ВЫБРАТЬ ДАТУ</span>
            <input type="date" id="scheduleDateInput" value="${dateKey(date)}">
          </div>
        </div>
      `}

      <div class="schedule-summary">
        <div>
          <span class="summary-label">ВЫБРАННЫЙ ДЕНЬ</span>
          <strong>${escapeHTML(dayName)}</strong>
        </div>

        <div class="summary-count">
          <strong>${lessons.filter(s => s !== "Прогулка / обед").length}</strong>
          <span>занятий</span>
        </div>
      </div>

      <div class="schedule-list">${lessonHTML}</div>
    </section>

    <section class="home-footer">
      <div class="home-footer-card">
        <div class="home-footer-icon">✦</div>
        <div>
          <span class="eyebrow">YOUR PROGRESS</span>
          <strong>Уровень ${data.level} · ${data.xp} XP</strong>
          <p>Выполняй домашние задания и отмечай достижения, чтобы накапливать опыт.</p>
        </div>
      </div>
    </section>
  `;
}

function selectWeekday(index) {
  const date = new Date(selectedDate);
  const currentDay = getWeekday(date);

  date.setDate(date.getDate() + (index - currentDay));

  selectedDate = date;
  renderHome();
}

function changeScheduleDate(amount) {
  const date = new Date(selectedDate);
  date.setDate(date.getDate() + amount);
  selectedDate = date;
  renderHome();
}

function setScheduleMode(mode) {
  scheduleMode = mode;
  data.settings.scheduleMode = mode;
  saveData();
  renderHome();
}

/* ------------------------------------------------------------
   8. SUBJECT DETAILS
------------------------------------------------------------ */

function openSubject(subject, index = 0) {
  const isBreak = subject === "Прогулка / обед";

  const relatedHomework = data.homework.filter(
    item => item.subject === subject
  );

  const relatedGrades = data.grades.filter(
    item => item.subject === subject
  );

  const average = relatedGrades.length
    ? (
        relatedGrades.reduce((sum, item) => sum + Number(item.value), 0) /
        relatedGrades.length
      ).toFixed(2)
    : "—";

  const content = $("#subjectContent");

  if (content) {
    content.innerHTML = `
      <div class="page-heading">
        <div>
          <span class="eyebrow">SUBJECT / DETAILS</span>
          <h1>${escapeHTML(subject)}</h1>
          <p class="page-description">Информация о предмете.</p>
        </div>
      </div>

      <div class="analytics-overview-grid">
        <div class="stat-card">
          <span class="eyebrow">СРЕДНИЙ БАЛЛ</span>
          <strong>${average}</strong>
        </div>

        <div class="stat-card">
          <span class="eyebrow">ОЦЕНОК</span>
          <strong>${relatedGrades.length}</strong>
        </div>
      </div>

      <section class="content-section">
        <div class="section-heading">
          <h2>Домашние задания</h2>
          <button class="primary-button"
            data-action="add-homework"
            data-subject="${escapeHTML(subject)}">
            + Добавить
          </button>
        </div>

        <div class="homework-list">
          ${relatedHomework.length ? relatedHomework.map(item => `
            <div class="homework-item ${item.completed ? "completed" : ""}">
              <button class="homework-check"
                data-action="toggle-homework"
                data-id="${item.id}"
                aria-label="Отметить выполнение"></button>

              <div class="homework-item-content">
                <strong class="homework-title">${escapeHTML(item.title)}</strong>
                <span class="homework-deadline">${escapeHTML(item.deadline || "Без срока")}</span>
              </div>
            </div>
          `).join("") : `
            <div class="empty-state">
              <strong>Пока нет заданий</strong>
              <p>Добавленные задания появятся здесь.</p>
            </div>
          `}
        </div>
      </section>
    `;
  }

  navigate("subject");
}

/* ------------------------------------------------------------
   9. GRADES
------------------------------------------------------------ */

function renderGrades() {
  const container = $("#gradesContent");
  if (!container) return;

  const average = getAverage();
  const displayAverage = data.grades.length ? average.toFixed(2) : "—";

  const subjectStats = SUBJECTS.map(subject => {
    const grades = data.grades.filter(g => g.subject === subject);

    if (!grades.length) return null;

    const avg = grades.reduce(
      (sum, grade) => sum + Number(grade.value), 0
    ) / grades.length;

    return { subject, average: avg, count: grades.length };
  }).filter(Boolean);

  const history = [...data.grades].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  const gauge = data.settings.gradeDisplay === "gauge";

  container.innerHTML = `
    <div class="page-heading">
      <div>
        <span class="eyebrow">ACADEMIC RECORD</span>
        <h1>Оценки</h1>
        <p class="page-description">История результатов и средний балл.</p>
      </div>

      <button class="primary-button" data-action="add-grade">+ Оценка</button>
    </div>

    <section class="grades-overview">
      <div class="grade-average-card">
        <div class="card-topline">
          <div>
            <span class="eyebrow">OVERALL AVERAGE</span>
            <h2 style="margin:7px 0 0;font-size:16px">Средний балл</h2>
          </div>

          <div class="segmented-control">
            <button class="${gauge ? "active" : ""}"
              data-action="grade-display" data-mode="gauge">Дуга</button>
            <button class="${!gauge ? "active" : ""}"
              data-action="grade-display" data-mode="linear">Линия</button>
          </div>
        </div>

        ${gauge ? `
          <div class="grade-gauge-container">
            <div class="grade-gauge">
              <div style="
                position:absolute;
                inset:0;
                border:12px solid ${getGradeColor(average)};
                border-bottom:0;
                border-radius:200px 200px 0 0;
                clip-path:inset(0 0 0 0);
                opacity:${data.grades.length ? 1 : .15};
              "></div>

              <div class="grade-gauge-inner">
                <strong>${displayAverage}</strong>
                <span>из 5.00</span>
              </div>
            </div>
          </div>
        ` : `
          <div class="grade-linear-container">
            <div class="grade-linear-track">
              <div class="grade-linear-fill"
                style="width:${data.grades.length ? average / 5 * 100 : 0}%;
                background:${getGradeColor(average)}"></div>
            </div>

            <div class="grade-linear-labels">
              <span>0</span><span>1</span><span>2</span>
              <span>3</span><span>4</span><span>5</span>
            </div>
          </div>
        `}

        <div class="grade-average-footer">
          <span class="grade-status-dot"></span>
          ${data.grades.length ? `Всего оценок: ${data.grades.length}` : "Добавь первую оценку"}
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">BY SUBJECT</span>
          <h2>Предметы</h2>
        </div>
      </div>

      <div class="subject-grid">
        ${subjectStats.length ? subjectStats.map(item => `
          <div class="subject-card">
            <strong>${escapeHTML(item.subject)}</strong>
            <span>${item.average.toFixed(2)} / 5 · ${item.count} оценок</span>
          </div>
        `).join("") : `
          <div class="empty-state" style="grid-column:1/-1">
            <strong>Пока нет оценок</strong>
            <p>Добавь оценки, чтобы увидеть статистику по предметам.</p>
          </div>
        `}
      </div>
    </section>

    <section class="content-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">HISTORY</span>
          <h2>Последние оценки</h2>
        </div>
      </div>

      <div class="grade-history-list">
        ${history.length ? history.map(grade => `
          <div class="grade-history-item">
            <div class="grade-history-subject">
              <strong>${escapeHTML(grade.subject)}</strong>
              <span>${escapeHTML(formatDate(new Date(grade.date)))}
                ${grade.comment ? " · " + escapeHTML(grade.comment) : ""}
              </span>
            </div>

            <span class="grade-value">${grade.value}</span>

            <button class="icon-button small"
              data-action="delete-grade"
              data-id="${grade.id}"
              aria-label="Удалить оценку">×</button>
          </div>
        `).join("") : `
          <div class="empty-state">
            <strong>История пока пуста</strong>
            <p>Здесь будут отображаться добавленные оценки.</p>
          </div>
        `}
      </div>
    </section>
  `;
}

function openGradeForm() {
  openModal(
    "Новая оценка",
    `
      <form id="gradeForm">
        <label class="form-field">
          <span>Предмет</span>
          <select name="subject" required>
            ${SUBJECTS.map(s => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join("")}
          </select>
        </label>

        <label class="form-field">
          <span>Оценка</span>
          <select name="value" required>
            <option value="5">5 — отлично</option>
            <option value="4">4 — хорошо</option>
            <option value="3">3 — удовлетворительно</option>
            <option value="2">2 — неудовлетворительно</option>
          </select>
        </label>

        <label class="form-field">
          <span>Комментарий</span>
          <input name="comment" maxlength="100" placeholder="Необязательно">
        </label>

        <label class="form-field">
          <span>Дата</span>
          <input name="date" type="date" value="${dateKey(new Date())}" required>
        </label>
      </form>
    `,
    `<button class="secondary-button" data-action="close-modal">Отмена</button>
     <button class="primary-button" data-action="save-grade">Сохранить</button>`
  );
}

function saveGrade() {
  const form = $("#gradeForm");
  if (!form || !form.reportValidity()) return;

  const values = new FormData(form);

  data.grades.push({
    id: uid(),
    subject: values.get("subject"),
    value: Number(values.get("value")),
    comment: values.get("comment") || "",
    date: values.get("date")
  });

  saveData();
  checkAchievements();
  closeModal();
  renderGrades();
  renderAnalytics();
  showToast("Оценка добавлена");
}

/* ------------------------------------------------------------
   10. HOMEWORK
------------------------------------------------------------ */

function renderHomework() {
  const container = $("#homeworkContent");
  if (!container) return;

  const completed = data.homework.filter(h => h.completed).length;
  const pending = data.homework.length - completed;

  const sorted = [...data.homework].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return String(a.deadline || "").localeCompare(String(b.deadline || ""));
  });

  container.innerHTML = `
    <div class="page-heading">
      <div>
        <span class="eyebrow">TASK MANAGER</span>
        <h1>Домашние задания</h1>
        <p class="page-description">Все задания в одном месте.</p>
      </div>

      <button class="primary-button" data-action="add-homework">+ Добавить</button>
    </div>

    <div class="homework-stats">
      <div class="stat-card">
        <span class="eyebrow">ВСЕГО</span>
        <strong>${data.homework.length}</strong>
      </div>

      <div class="stat-card">
        <span class="eyebrow">В РАБОТЕ</span>
        <strong>${pending}</strong>
      </div>

      <div class="stat-card">
        <span class="eyebrow">ГОТОВО</span>
        <strong>${completed}</strong>
      </div>
    </div>

    <section class="content-section">
      <div class="section-heading">
        <h2>Список заданий</h2>
        <span class="eyebrow">${completed}/${data.homework.length} DONE</span>
      </div>

      <div class="homework-list">
        ${sorted.length ? sorted.map(item => `
          <div class="homework-item ${item.completed ? "completed" : ""}">
            <button class="homework-check"
              data-action="toggle-homework"
              data-id="${item.id}"
              aria-label="Изменить статус"></button>

            <div class="homework-item-content">
              <strong class="homework-title">${escapeHTML(item.title)}</strong>
              <span class="homework-subject">${escapeHTML(item.subject)}</span>
              <span class="homework-deadline">${item.deadline ? "До " + escapeHTML(item.deadline) : "Без срока"}</span>
            </div>

            <button class="icon-button small homework-more"
              data-action="delete-homework"
              data-id="${item.id}"
              aria-label="Удалить задание">×</button>
          </div>
        `).join("") : `
          <div class="empty-state">
            <span class="empty-icon">✓</span>
            <strong>Заданий пока нет</strong>
            <p>Добавь домашнюю работу, чтобы не потерять её.</p>
          </div>
        `}
      </div>
    </section>
  `;
}

function openHomeworkForm(subject = "") {
  openModal(
    "Новое задание",
    `
      <form id="homeworkForm">
        <label class="form-field">
          <span>Название задания</span>
          <input name="title" required maxlength="160" placeholder="Например, упражнения 5–8">
        </label>

        <label class="form-field">
          <span>Предмет</span>
          <select name="subject" required>
            ${SUBJECTS.map(s => `
              <option value="${escapeHTML(s)}" ${s === subject ? "selected" : ""}>
                ${escapeHTML(s)}
              </option>
            `).join("")}
          </select>
        </label>

        <label class="form-field">
          <span>Срок выполнения</span>
          <input name="deadline" type="date">
        </label>

        <label class="form-field">
          <span>Дополнительная информация</span>
          <textarea name="description" maxlength="500" placeholder="Необязательно"></textarea>
        </label>
      </form>
    `,
    `<button class="secondary-button" data-action="close-modal">Отмена</button>
     <button class="primary-button" data-action="save-homework">Добавить</button>`
  );
}

function saveHomework() {
  const form = $("#homeworkForm");
  if (!form || !form.reportValidity()) return;

  const values = new FormData(form);

  data.homework.push({
    id: uid(),
    title: values.get("title").trim(),
    subject: values.get("subject"),
    deadline: values.get("deadline") || "",
    description: values.get("description") || "",
    completed: false,
    createdAt: new Date().toISOString()
  });

  saveData();
  closeModal();
  renderHomework();
  checkAchievements();
  showToast("Задание добавлено");
}

function toggleHomework(id) {
  const item = data.homework.find(h => h.id === id);
  if (!item) return;

  item.completed = !item.completed;

  if (item.completed) {
    item.completedAt = new Date().toISOString();
    addXP(15, "Задание выполнено");

    const hour = new Date().getHours();
    if (hour < 8) data.stats.earlyTasks++;
  } else {
    item.completedAt = null;
    data.xp = Math.max(0, data.xp - 15);
    data.level = getLevelFromXP(data.xp);
    showToast("Статус задания изменён");
  }

  saveData();
  checkAchievements();
  renderHomework();
  renderProfile();
}

/* ------------------------------------------------------------
   11. ANALYTICS
------------------------------------------------------------ */

function renderAnalytics() {
  const container = $("#analyticsContent");
  if (!container) return;

  const average = getAverage();
  const completed = data.homework.filter(h => h.completed).length;
  const totalHomework = data.homework.length;

  const subjectStats = SUBJECTS.map(subject => {
    const grades = data.grades.filter(g => g.subject === subject);
    if (!grades.length) return null;

    const avg = grades.reduce(
      (sum, g) => sum + Number(g.value), 0
    ) / grades.length;

    return { subject, avg, count: grades.length };
  }).filter(Boolean).sort((a, b) => b.avg - a.avg);

  const recent = [...data.grades]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-10);

  container.innerHTML = `
    <div class="page-heading">
      <div>
        <span class="eyebrow">PERFORMANCE REPORT</span>
        <h1>Аналитика</h1>
        <p class="page-description">Твоя учебная статистика.</p>
      </div>
    </div>

    <div class="analytics-overview-grid">
      <div class="analytics-card">
        <span class="eyebrow">СРЕДНИЙ БАЛЛ</span>
        <strong>${data.grades.length ? average.toFixed(2) : "—"}</strong>
        <span class="analytics-card-caption">Из 5.00</span>
      </div>

      <div class="analytics-card">
        <span class="eyebrow">ОЦЕНКИ</span>
        <strong>${data.grades.length}</strong>
        <span class="analytics-card-caption">Всего записей</span>
      </div>

      <div class="analytics-card">
        <span class="eyebrow">ВЫПОЛНЕНО</span>
        <strong>${completed}</strong>
        <span class="analytics-card-caption">Домашних заданий</span>
      </div>

      <div class="analytics-card">
        <span class="eyebrow">XP</span>
        <strong>${data.xp}</strong>
        <span class="analytics-card-caption">Накоплено опыта</span>
      </div>
    </div>

    <section class="content-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">GRADE HISTORY</span>
          <h2>Динамика оценок</h2>
        </div>
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <strong>Последние результаты</strong>
          <span class="chart-period">Последние ${recent.length}</span>
        </div>

        <div class="chart-container">
          ${renderGradeChart(recent)}
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">SUBJECT PERFORMANCE</span>
          <h2>Успеваемость по предметам</h2>
        </div>
      </div>

      <div class="analytics-subject-list">
        ${subjectStats.length ? subjectStats.map(item => `
          <div class="analytics-subject-row">
            <strong>${escapeHTML(item.subject)}</strong>
            <span>${item.avg.toFixed(2)}</span>
          </div>
        `).join("") : `
          <div class="empty-state">
            <strong>Недостаточно данных</strong>
            <p>Добавь несколько оценок для анализа.</p>
          </div>
        `}
      </div>
    </section>

    <section class="content-section">
      <div class="section-heading">
        <h2>Домашние задания</h2>
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <strong>Выполнение</strong>
          <span>${totalHomework ? Math.round(completed / totalHomework * 100) : 0}%</span>
        </div>

        <div class="grade-linear-track" style="margin-top:20px">
          <div class="grade-linear-fill"
            style="width:${totalHomework ? completed / totalHomework * 100 : 0}%">
          </div>
        </div>

        <div class="grade-linear-labels">
          <span>${completed} выполнено</span>
          <span>${totalHomework - completed} осталось</span>
        </div>
      </div>
    </section>
  `;
}

function renderGradeChart(grades) {
  if (!grades.length) {
    return `
      <div class="empty-state">
        <strong>Пока нет данных для графика</strong>
        <p>График появится после добавления оценок.</p>
      </div>
    `;
  }

  const width = 650;
  const height = 170;
  const padding = 22;

  const points = grades.map((grade, index) => {
    const x = grades.length === 1
      ? width / 2
      : padding + index * (width - padding * 2) / (grades.length - 1);

    const y = height - padding -
      (Number(grade.value) - 1) / 4 * (height - padding * 2);

    return { x, y, value: grade.value };
  });

  const path = points.map((point, index) =>
    `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
  ).join(" ");

  return `
    <svg viewBox="0 0 ${width} ${height}"
      width="100%" height="100%"
      role="img" aria-label="График оценок">

      ${[1, 2, 3, 4, 5].map(value => {
        const y = height - padding -
          (value - 1) / 4 * (height - padding * 2);

        return `
          <line x1="${padding}" y1="${y}"
            x2="${width - padding}" y2="${y}"
            stroke="var(--line-strong)" stroke-dasharray="4 5"/>
          <text x="3" y="${y + 3}"
            fill="var(--text-muted)" font-size="9">${value}</text>
        `;
      }).join("")}

      <path d="${path}"
        fill="none"
        stroke="var(--accent)"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"/>

      ${points.map(point => `
        <circle cx="${point.x}" cy="${point.y}" r="5"
          fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>
      `).join("")}
    </svg>
  `;
}

/* ------------------------------------------------------------
   12. CALENDAR
------------------------------------------------------------ */

let calendarDate = new Date();
let selectedCalendarDate = dateKey(new Date());

function renderCalendar() {
  const container = $("#calendarContent");
  if (!container) return;

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;

  const cells = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push(`<span></span>`);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const key = dateKey(date);

    const isToday = key === dateKey(new Date());
    const selected = key === selectedCalendarDate;
    const hasEvent = data.events.some(event => event.date === key);

    cells.push(`
      <button
        class="${isToday ? "today" : ""} ${selected ? "selected" : ""} ${hasEvent ? "has-event" : ""}"
        data-action="select-calendar-date"
        data-date="${key}">
        ${day}
      </button>
    `);
  }

  const selectedEvents = data.events.filter(
    event => event.date === selectedCalendarDate
  );

  container.innerHTML = `
    <div class="page-heading">
      <div>
        <span class="eyebrow">PLANNER</span>
        <h1>Календарь</h1>
        <p class="page-description">События и важные даты.</p>
      </div>

      <button class="primary-button" data-action="add-event">+ Событие</button>
    </div>

    <div class="calendar-card">
      <div class="calendar-header">
        <button class="icon-button" data-action="calendar-prev">‹</button>
        <h2>${calendarDate.toLocaleDateString("ru-RU", {
          month: "long",
          year: "numeric"
        })}</h2>
        <button class="icon-button" data-action="calendar-next">›</button>
      </div>

      <div class="calendar-weekdays">
        ${["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"].map(day =>
          `<span>${day}</span>`
        ).join("")}
      </div>

      <div class="calendar-grid">${cells.join("")}</div>
    </div>

    <section class="content-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">SELECTED DATE</span>
          <h2>${escapeHTML(formatDate(new Date(selectedCalendarDate + "T12:00:00")))}</h2>
        </div>
      </div>

      <div class="homework-list">
        ${selectedEvents.length ? selectedEvents.map(event => `
          <div class="homework-item">
            <div class="homework-item-content">
              <strong class="homework-title">${escapeHTML(event.title)}</strong>
              <span class="homework-subject">${escapeHTML(event.description || "Событие")}</span>
            </div>

            <button class="icon-button small"
              data-action="delete-event"
              data-id="${event.id}">×</button>
          </div>
        `).join("") : `
          <div class="empty-state">
            <strong>На эту дату событий нет</strong>
            <p>Добавь событие, чтобы оно появилось в календаре.</p>
          </div>
        `}
      </div>
    </section>
  `;
}

function changeCalendarMonth(amount) {
  calendarDate.setMonth(calendarDate.getMonth() + amount);
  renderCalendar();
}

function openEventForm() {
  openModal(
    "Новое событие",
    `
      <form id="eventForm">
        <label class="form-field">
          <span>Название</span>
          <input name="title" required maxlength="100" placeholder="Например, контрольная">
        </label>

        <label class="form-field">
          <span>Дата</span>
          <input name="date" type="date" value="${selectedCalendarDate}" required>
        </label>

        <label class="form-field">
          <span>Описание</span>
          <textarea name="description" maxlength="300"></textarea>
        </label>
      </form>
    `,
    `<button class="secondary-button" data-action="close-modal">Отмена</button>
     <button class="primary-button" data-action="save-event">Сохранить</button>`
  );
}

function saveEvent() {
  const form = $("#eventForm");
  if (!form || !form.reportValidity()) return;

  const values = new FormData(form);

  data.events.push({
    id: uid(),
    title: values.get("title").trim(),
    date: values.get("date"),
    description: values.get("description") || ""
  });

  saveData();
  closeModal();
  renderCalendar();
  checkAchievements();
  showToast("Событие добавлено");
}

/* ------------------------------------------------------------
   13. GOALS
------------------------------------------------------------ */

function renderGoals() {
  const container = $("#goalsContent");
  if (!container) return;

  const completed = data.goals.filter(g => g.completed).length;

  container.innerHTML = `
    <div class="page-heading">
      <div>
        <span class="eyebrow">PERSONAL DEVELOPMENT</span>
        <h1>Цели</h1>
        <p class="page-description">Планы, к которым ты движешься.</p>
      </div>

      <button class="primary-button" data-action="add-goal">+ Цель</button>
    </div>

    <div class="goals-overview">
      <div>
        <span class="eyebrow">ВСЕГО ЦЕЛЕЙ</span>
        <strong>${data.goals.length}</strong>
      </div>

      <div>
        <span class="eyebrow">ВЫПОЛНЕНО</span>
        <strong>${completed}</strong>
      </div>
    </div>

    <section class="content-section">
      <div class="section-heading">
        <h2>Мои цели</h2>
      </div>

      <div class="goals-list">
        ${data.goals.length ? data.goals.map(goal => `
          <div class="goal-card">
            <div class="goal-card-top">
              <strong class="goal-title">${escapeHTML(goal.title)}</strong>
              <span class="goal-status">${goal.completed ? "Выполнено" : "В процессе"}</span>
            </div>

            <p>${escapeHTML(goal.description || "Личная цель")}</p>

            <div class="goal-progress-track">
              <div class="goal-progress-fill"
                style="width:${goal.completed ? 100 : goal.progress || 0}%">
              </div>
            </div>

            <div class="goal-card-footer">
              <span>${goal.completed ? "100" : goal.progress || 0}%</span>
              <div>
                <button class="text-button"
                  data-action="edit-goal-progress"
                  data-id="${goal.id}">Изменить</button>

                <button class="text-button"
                  data-action="delete-goal"
                  data-id="${goal.id}">Удалить</button>
              </div>
            </div>
          </div>
        `).join("") : `
          <div class="empty-state">
            <strong>Целей пока нет</strong>
            <p>Создай цель и отслеживай свой прогресс.</p>
          </div>
        `}
      </div>
    </section>
  `;
}

function openGoalForm() {
  openModal(
    "Новая цель",
    `
      <form id="goalForm">
        <label class="form-field">
          <span>Название цели</span>
          <input name="title" required maxlength="100" placeholder="Чего хочешь достичь?">
        </label>

        <label class="form-field">
          <span>Описание</span>
          <textarea name="description" maxlength="300"></textarea>
        </label>
      </form>
    `,
    `<button class="secondary-button" data-action="close-modal">Отмена</button>
     <button class="primary-button" data-action="save-goal">Создать</button>`
  );
}

function saveGoal() {
  const form = $("#goalForm");
  if (!form || !form.reportValidity()) return;

  const values = new FormData(form);

  data.goals.push({
    id: uid(),
    title: values.get("title").trim(),
    description: values.get("description") || "",
    progress: 0,
    completed: false,
    createdAt: new Date().toISOString()
  });

  saveData();
  closeModal();
  renderGoals();
  checkAchievements();
  showToast("Цель создана");
}

function editGoalProgress(id) {
  const goal = data.goals.find(g => g.id === id);
  if (!goal) return;

  openModal(
    "Прогресс цели",
    `
      <form id="goalProgressForm">
        <p>${escapeHTML(goal.title)}</p>
        <label class="form-field">
          <span>Прогресс: 0–100%</span>
          <input name="progress" type="number" min="0" max="100"
            value="${goal.progress || 0}" required>
        </label>
      </form>
    `,
    `<button class="secondary-button" data-action="close-modal">Отмена</button>
     <button class="primary-button" data-action="save-goal-progress" data-id="${id}">Сохранить</button>`
  );
}

/* ------------------------------------------------------------
   14. ACHIEVEMENTS
------------------------------------------------------------ */

let achievementFilter = "Все";

function renderAchievements() {
  const container = $("#achievementsContent");
  if (!container) return;

  const unlocked = data.achievements.length;
  const categories = ["Все", "Учёба", "Развитие", "Секретные"];

  const visible = ACHIEVEMENTS.filter(item => {
    if (achievementFilter !== "Все" && item.category !== achievementFilter) {
      return false;
    }

    return true;
  });

  container.innerHTML = `
    <div class="page-heading">
      <div>
        <span class="eyebrow">ACHIEVEMENT SYSTEM</span>
        <h1>Достижения</h1>
        <p class="page-description">20 достижений. Некоторые ещё предстоит открыть.</p>
      </div>
    </div>

    <div class="achievement-progress-card">
      <div>
        <div>
          <span class="eyebrow">YOUR COLLECTION</span>
          <h2 style="margin:6px 0 0;font-size:17px">Коллекция достижений</h2>
        </div>

        <strong>${unlocked}/20</strong>
      </div>

      <div class="achievement-progress-track">
        <div style="width:${unlocked / ACHIEVEMENTS.length * 100}%"></div>
      </div>
    </div>

    <div class="achievement-categories">
      ${categories.map(category => `
        <button
          class="${achievementFilter === category ? "active" : ""}"
          data-action="achievement-filter"
          data-filter="${category}">
          ${category}
        </button>
      `).join("")}
    </div>

    <div class="achievement-grid">
      ${visible.map(item => {
        const isUnlocked = data.achievements.includes(item.id);
        const hiddenSecret = item.secret && !isUnlocked;

        return `
          <div class="achievement-card ${isUnlocked ? "" : "locked"}">
            <div class="achievement-icon">
              ${hiddenSecret ? "?" : item.icon}
            </div>

            <div class="achievement-info">
              <strong>${hiddenSecret ? "Секретное достижение" : escapeHTML(item.title)}</strong>
              <span class="achievement-description">
                ${hiddenSecret ? "Условия пока неизвестны." : escapeHTML(item.description)}
              </span>
            </div>

            <span class="achievement-state">${isUnlocked ? "✓" : "·"}</span>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

/* ------------------------------------------------------------
   15. PROFILE
------------------------------------------------------------ */

function renderProfile() {
  const container = $("#profileContent");
  if (!container) return;

  const completed = data.homework.filter(h => h.completed).length;
  const progress = getXPInLevel(data.xp);

  container.innerHTML = `
    <div class="page-heading">
      <div>
        <span class="eyebrow">PERSONAL ACCOUNT</span>
        <h1>Профиль</h1>
        <p class="page-description">Твои данные и прогресс.</p>
      </div>

      <button class="secondary-button" data-action="edit-profile">Изменить</button>
    </div>

    <div class="profile-hero">
      <div class="profile-avatar-large">${escapeHTML(getInitials())}</div>

      <div class="profile-identity">
        <h2>${escapeHTML(getFullName())}</h2>
        <span>${escapeHTML(data.profile.className)} класс · ${escapeHTML(data.profile.year)}</span>
        <span class="profile-specialization">${escapeHTML(data.profile.specialization || "Специализация не указана")}</span>
      </div>

      <div class="profile-level">
        <span class="eyebrow">LEVEL</span>
        <strong>${data.level}</strong>
      </div>
    </div>

    <section class="content-section">
      <div class="xp-card">
        <div class="xp-card-header">
          <div>
            <span class="eyebrow">EXPERIENCE</span>
            <strong>${data.xp} XP</strong>
          </div>

          <span>До уровня ${data.level + 1}<br>${100 - progress} XP</span>
        </div>

        <div class="xp-track">
          <div class="xp-fill" style="width:${progress}%"></div>
        </div>

        <div class="xp-footer">
          <span>Уровень ${data.level}</span>
          <span>${progress}/100 XP</span>
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="section-heading">
        <h2>Статистика</h2>
      </div>

      <div class="analytics-overview-grid">
        <div class="analytics-card">
          <span class="eyebrow">ОЦЕНКИ</span>
          <strong>${data.grades.length}</strong>
          <span class="analytics-card-caption">Записей</span>
        </div>

        <div class="analytics-card">
          <span class="eyebrow">ДОМАШКА</span>
          <strong>${completed}</strong>
          <span class="analytics-card-caption">Выполнено</span>
        </div>

        <div class="analytics-card">
          <span class="eyebrow">ЦЕЛИ</span>
          <strong>${data.goals.filter(g => g.completed).length}</strong>
          <span class="analytics-card-caption">Достигнуто</span>
        </div>

        <div class="analytics-card">
          <span class="eyebrow">АЧИВКИ</span>
          <strong>${data.achievements.length}/20</strong>
          <span class="analytics-card-caption">Открыто</span>
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="section-heading">
        <h2>Информация</h2>
      </div>

      <div class="profile-information">
        <div class="profile-info-item">
          <span>Имя</span>
          <strong>${escapeHTML(data.profile.firstName || "Не указано")}</strong>
        </div>

        <div class="profile-info-item">
          <span>Фамилия</span>
          <strong>${escapeHTML(data.profile.lastName || "Не указана")}</strong>
        </div>

        <div class="profile-info-item">
          <span>Класс</span>
          <strong>${escapeHTML(data.profile.className || "Не указан")}</strong>
        </div>

        <div class="profile-info-item">
          <span>Учебный год</span>
          <strong>${escapeHTML(data.profile.year || "Не указан")}</strong>
        </div>
      </div>
    </section>
  `;
}

function openProfileForm() {
  openModal(
    "Редактировать профиль",
    `
      <form id="profileForm">
        <div class="form-grid">
          <label class="form-field">
            <span>Имя</span>
            <input name="firstName" required maxlength="40"
              value="${escapeHTML(data.profile.firstName)}">
          </label>

          <label class="form-field">
            <span>Фамилия</span>
            <input name="lastName" maxlength="40"
              value="${escapeHTML(data.profile.lastName)}">
          </label>
        </div>

        <label class="form-field">
          <span>Класс</span>
          <select name="className">
            ${["5","6","7","8","9","10","11"].map(n => `
              <option value="${n}" ${data.profile.className === n ? "selected" : ""}>
                ${n} класс
              </option>
            `).join("")}
          </select>
        </label>

        <label class="form-field">
          <span>Учебный год</span>
          <input name="year" value="${escapeHTML(data.profile.year)}">
        </label>

        <label class="form-field">
          <span>Специализация</span>
          <select name="specialization">
            ${["Не выбрана", "Физико-математическая", "Гуманитарная", "Естественно-научная", "Технологическая", "Другая"].map(s => `
              <option value="${s}" ${data.profile.specialization === s ? "selected" : ""}>
                ${s}
              </option>
            `).join("")}
          </select>
        </label>
      </form>
    `,
    `<button class="secondary-button" data-action="close-modal">Отмена</button>
     <button class="primary-button" data-action="save-profile">Сохранить</button>`
  );
}

function saveProfile() {
  const form = $("#profileForm");
  if (!form || !form.reportValidity()) return;

  const values = new FormData(form);

  data.profile.firstName = values.get("firstName").trim();
  data.profile.lastName = values.get("lastName").trim();
  data.profile.className = values.get("className");
  data.profile.year = values.get("year");
  data.profile.specialization = values.get("specialization");

  saveData();
  renderIdentity();
  renderProfile();
  closeModal();
  showToast("Профиль обновлён");
}

/* ------------------------------------------------------------
   16. SCHEDULE EDITOR
------------------------------------------------------------ */

function openScheduleEditor() {
  const date = selectedDate;
  const weekday = getWeekday(date);
  const day = DAYS[weekday];

  if (weekday > 4) {
    showToast("Для выходного дня можно выбрать дату и добавить расписание отдельно");
    return;
  }

  const subjects = data.schedule[day] || [];

  openModal(
    `Расписание · ${day}`,
    `
      <form id="scheduleForm">
        <p style="color:var(--text-secondary);font-size:11px;line-height:1.6">
          Измени порядок или названия занятий. Изменения сохраняются для выбранного дня недели.
        </p>

        <div id="scheduleEditorRows">
          ${subjects.map((subject, index) => `
            <label class="form-field">
              <span>Занятие ${index + 1}</span>
              <input name="lesson" value="${escapeHTML(subject)}" maxlength="80">
            </label>
          `).join("")}
        </div>
      </form>

      <button class="secondary-button" data-action="add-schedule-row">
        + Добавить строку
      </button>
    `,
    `<button class="secondary-button" data-action="reset-schedule">Вернуть исходное</button>
     <button class="primary-button" data-action="save-schedule" data-day="${weekday}">Сохранить</button>`
  );
}

function saveSchedule(dayIndex) {
  const form = $("#scheduleForm");
  if (!form) return;

  const values = [...form.querySelectorAll('[name="lesson"]')]
    .map(input => input.value.trim())
    .filter(Boolean);

  if (!values.length) {
    showToast("Добавь хотя бы одно занятие");
    return;
  }

  data.schedule[DAYS[dayIndex]] = values;

  saveData();
  closeModal();
  renderHome();
  showToast("Расписание сохранено");
}

function resetSchedule() {
  data.schedule = structuredClone(DEFAULT_SCHEDULE);
  saveData();
  closeModal();
  renderHome();
  showToast("Исходное расписание восстановлено");
}

/* ------------------------------------------------------------
   17. SETTINGS
------------------------------------------------------------ */

function openSettings() {
  openModal(
    "Настройки",
    `
      <div class="settings-group">
        <div class="settings-group-heading">
          <span class="eyebrow">APPEARANCE</span>
          <h2>Оформление</h2>
        </div>

        <div class="setting-row">
          <div class="setting-description">
            <strong>Тема</strong>
            <span>Светлая или тёмная.</span>
          </div>

          <div class="segmented-control">
            <button class="${data.settings.theme === "dark" ? "active" : ""}"
              data-action="set-theme" data-theme="dark">Dark</button>

            <button class="${data.settings.theme === "light" ? "active" : ""}"
              data-action="set-theme" data-theme="light">Light</button>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-description">
            <strong>Акцентный цвет</strong>
            <span>Выбери цвет интерфейса.</span>
          </div>

          <div class="accent-options">
            ${["graphite", "silver", "dark-blue"].map(accent => `
              <button
                class="accent-option ${accent} ${data.settings.accent === accent ? "active" : ""}"
                data-action="set-accent"
                data-accent="${accent}"
                aria-label="${accent}">
              </button>
            `).join("")}
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-description">
            <strong>Анимации</strong>
            <span>Плавность переходов и эффекты.</span>
          </div>

          <label class="toggle-control">
            <input type="checkbox" data-action="toggle-animations"
              ${data.settings.animations ? "checked" : ""}>
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-heading">
          <span class="eyebrow">DATA</span>
          <h2>Данные</h2>
        </div>

        <div class="setting-row">
          <div class="setting-description">
            <strong>Резервная копия</strong>
            <span>Скачать все данные приложения.</span>
          </div>
          <button class="secondary-button" data-action="export-data">Экспорт</button>
        </div>

        <div class="setting-row">
          <div class="setting-description">
            <strong>Восстановление</strong>
            <span>Загрузить ранее созданную копию.</span>
          </div>
          <button class="secondary-button" data-action="import-data">Импорт</button>
        </div>

        <input id="importFileInput" type="file" accept=".json,application/json" hidden>
      </div>

      <div class="settings-group">
        <div class="settings-group-heading">
          <span class="eyebrow">ABOUT</span>
          <h2>О приложении</h2>
        </div>

        <div class="about-card">
          <strong>SOS.</strong>
          <span>SCHOOL OS · VERSION ${APP_VERSION}</span>
          <p>Персональная школьная операционная система.</p>
        </div>

        <button class="whats-new-card" data-action="whats-new">
          <span class="whats-new-icon">✧</span>
          <span>
            <strong>Что нового?</strong>
            <small>Посмотреть обновление 3.5</small>
          </span>
          <span class="whats-new-arrow">↗</span>
        </button>
      </div>
    `,
    `<button class="primary-button" data-action="close-modal">Готово</button>`
  );
}

function setAccent(accent) {
  if (!["graphite", "silver", "dark-blue"].includes(accent)) return;

  data.settings.accent = accent;
  setTheme();
  openSettings();
}

function setThemeMode(theme) {
  if (!["dark", "light"].includes(theme)) return;

  data.settings.theme = theme;
  setTheme();
  openSettings();
}

function toggleAnimations(enabled) {
  data.settings.animations = enabled;
  setTheme();
  showToast(enabled ? "Анимации включены" : "Анимации выключены");
}

function showWhatsNew() {
  openModal(
    "Что нового в 3.5",
    `
      <div class="homework-list">
        ${[
          ["01", "Обновлённый интерфейс", "Новый Premium Dark и обновлённая типографика."],
          ["02", "Темы оформления", "Graphite, Silver, Dark Blue и светлая тема."],
          ["03", "Анимации", "Плавные переходы и микроанимации."],
          ["04", "Расписание", "Редактор расписания и режим выбора дат."],
          ["05", "Аналитика", "Средний балл, графики и статистика."],
          ["06", "Прогресс", "XP, уровни и 20 достижений."],
          ["07", "Резервные копии", "Экспорт и восстановление данных."]
        ].map(item => `
          <div class="homework-item">
            <span class="lesson-number">${item[0]}</span>
            <div class="homework-item-content">
              <strong class="homework-title">${item[1]}</strong>
              <span class="homework-subject">${item[2]}</span>
            </div>
          </div>
        `).join("")}
      </div>
    `,
    `<button class="primary-button" data-action="close-modal">Понятно</button>`
  );
}

/* ------------------------------------------------------------
   18. BACKUP AND RESTORE
------------------------------------------------------------ */

function exportData() {
  const backup = {
    app: "School OS",
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    data
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `school-os-backup-${dateKey(new Date())}.json`;
  link.click();

  URL.revokeObjectURL(url);
  showToast("Резервная копия создана");
}

function importData(file) {
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const restored = parsed.data || parsed;

      if (!restored || typeof restored !== "object") {
        throw new Error("Invalid backup");
      }

      const confirmed = confirm(
        "Восстановить данные из файла? Текущие данные будут заменены."
      );

      if (!confirmed) return;

      data = mergeDefaults(restored);
      saveData();
      setTheme();
      renderAll();
      closeModal();
      showToast("Данные восстановлены");
    } catch (error) {
      console.error(error);
      showToast("Не удалось прочитать файл");
    }
  };

  reader.readAsText(file);
}

/* ------------------------------------------------------------
   19. ONBOARDING
------------------------------------------------------------ */

function startOnboarding() {
  if (data.welcomeCompleted) return;

  openModal(
    "Добро пожаловать",
    `
      <div class="onboarding-content">
        <div class="onboarding-brand">
          <span>SOS.</span>
          <small>SCHOOL OS · VERSION 3.5</small>
        </div>

        <h2>Твоя школьная система.</h2>

        <p style="color:var(--text-secondary);font-size:12px;line-height:1.8">
          Организуй расписание, оценки, домашние задания и личные цели
          в одном пространстве.
        </p>

        <form id="onboardingForm">
          <label class="form-field">
            <span>Имя</span>
            <input name="firstName" required maxlength="40"
              placeholder="Твоё имя">
          </label>

          <label class="form-field">
            <span>Фамилия</span>
            <input name="lastName" maxlength="40"
              placeholder="Твоя фамилия">
          </label>

          <div class="form-grid">
            <label class="form-field">
              <span>Класс</span>
              <select name="className">
                ${["5","6","7","8","9","10","11"].map(n =>
                  `<option value="${n}" ${n === "8" ? "selected" : ""}>${n}</option>`
                ).join("")}
              </select>
            </label>

            <label class="form-field">
              <span>Учебный год</span>
              <input name="year" value="2026–2027">
            </label>
          </div>

          <label class="form-field">
            <span>Специализация</span>
            <select name="specialization">
              <option value="">Не выбрана</option>
              <option>Физико-математическая</option>
              <option>Гуманитарная</option>
              <option>Естественно-научная</option>
              <option>Технологическая</option>
              <option>Другая</option>
            </select>
          </label>

          <label class="form-field">
            <span>Цветовая схема</span>
            <select name="accent">
              <option value="graphite">Graphite</option>
              <option value="silver">Silver</option>
              <option value="dark-blue">Dark Blue</option>
            </select>
          </label>

          <label class="form-field">
            <span>Тема</span>
            <select name="theme">
              <option value="dark">Premium Dark</option>
              <option value="light">Light</option>
            </select>
          </label>
        </form>
      </div>
    `,
    `<button class="primary-button" data-action="finish-onboarding">Начать работу ↗</button>`
  );
}

function finishOnboarding() {
  const form = $("#onboardingForm");
  if (!form || !form.reportValidity()) return;

  const values = new FormData(form);

  data.profile.firstName = values.get("firstName").trim();
  data.profile.lastName = values.get("lastName").trim();
  data.profile.className = values.get("className");
  data.profile.year = values.get("year");
  data.profile.specialization = values.get("specialization");

  data.settings.accent = values.get("accent");
  data.settings.theme = values.get("theme");

  data.welcomeCompleted = true;

  saveData();
  setTheme();
  renderAll();
  closeModal();
  showToast("School OS готов к работе");
}

/* ------------------------------------------------------------
   20. EVENT DELEGATION
------------------------------------------------------------ */

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;

  switch (action) {
    case "close-modal":
      closeModal();
      break;

    case "select-weekday":
      selectWeekday(Number(button.dataset.day));
      break;

    case "schedule-mode":
      setScheduleMode(button.dataset.mode);
      break;

    case "schedule-prev":
      changeScheduleDate(-1);
      break;

    case "schedule-next":
      changeScheduleDate(1);
      break;

    case "open-subject":
      openSubject(button.dataset.subject, Number(button.dataset.index));
      break;

    case "edit-schedule":
      openScheduleEditor();
      break;

    case "add-grade":
      openGradeForm();
      break;

    case "save-grade":
      saveGrade();
      break;

    case "delete-grade": {
      const id = button.dataset.id;
      data.grades = data.grades.filter(g => g.id !== id);
      saveData();
      renderGrades();
      renderAnalytics();
      showToast("Оценка удалена");
      break;
    }

    case "grade-display":
      data.settings.gradeDisplay = button.dataset.mode;
      saveData();
      renderGrades();
      break;

    case "add-homework":
      openHomeworkForm(button.dataset.subject || "");
      break;

    case "save-homework":
      saveHomework();
      break;

    case "toggle-homework":
      toggleHomework(button.dataset.id);
      break;

    case "delete-homework":
      data.homework = data.homework.filter(h => h.id !== button.dataset.id);
      saveData();
      renderHomework();
      showToast("Задание удалено");
      break;

    case "calendar-prev":
      changeCalendarMonth(-1);
      break;

    case "calendar-next":
      changeCalendarMonth(1);
      break;

    case "select-calendar-date":
      selectedCalendarDate = button.dataset.date;
      renderCalendar();
      break;

    case "add-event":
      openEventForm();
      break;

    case "save-event":
      saveEvent();
      break;

    case "delete-event":
      data.events = data.events.filter(e => e.id !== button.dataset.id);
      saveData();
      renderCalendar();
      showToast("Событие удалено");
      break;

    case "add-goal":
      openGoalForm();
      break;

    case "save-goal":
      saveGoal();
      break;

    case "edit-goal-progress":
      editGoalProgress(button.dataset.id);
      break;

    case "save-goal-progress": {
      const form = $("#goalProgressForm");
      if (!form || !form.reportValidity()) break;

      const goal = data.goals.find(g => g.id === button.dataset.id);
      if (!goal) break;

      const value = Number(new FormData(form).get("progress"));
      goal.progress = Math.min(100, Math.max(0, value));

      if (goal.progress === 100 && !goal.completed) {
        goal.completed = true;
        addXP(50, "Цель достигнута");
      } else {
        goal.completed = false;
      }

      saveData();
      closeModal();
      renderGoals();
      checkAchievements();
      break;
    }

    case "delete-goal":
      data.goals = data.goals.filter(g => g.id !== button.dataset.id);
      saveData();
      renderGoals();
      showToast("Цель удалена");
      break;

    case "achievement-filter":
      achievementFilter = button.dataset.filter;
      renderAchievements();
      break;

    case "edit-profile":
      openProfileForm();
      break;

    case "save-profile":
      saveProfile();
      break;

    case "open-settings":
      openSettings();
      break;

    case "set-theme":
      setThemeMode(button.dataset.theme);
      break;

    case "set-accent":
      setAccent(button.dataset.accent);
      break;

    case "export-data":
      exportData();
      break;

    case "import-data":
      $("#importFileInput")?.click();
      break;

    case "whats-new":
      showWhatsNew();
      break;

    case "finish-onboarding":
      finishOnboarding();
      break;

    case "add-schedule-row": {
      const rows = $("#scheduleEditorRows");
      if (!rows) break;

      const count = rows.querySelectorAll('[name="lesson"]').length + 1;
      const label = document.createElement("label");
      label.className = "form-field";
      label.innerHTML = `
        <span>Занятие ${count}</span>
        <input name="lesson" maxlength="80" placeholder="Название занятия">
      `;
      rows.appendChild(label);
      break;
    }

    case "save-schedule":
      saveSchedule(Number(button.dataset.day));
      break;

    case "reset-schedule":
      if (confirm("Вернуть исходное расписание на все дни?")) {
        resetSchedule();
      }
      break;

    case "open-sidebar":
      openSidebar();
      break;

    case "close-sidebar":
      closeSidebar();
      break;
  }
});

/* ------------------------------------------------------------
   21. CHANGE EVENTS
------------------------------------------------------------ */

document.addEventListener("change", event => {
  const target = event.target;

  if (target.id === "scheduleDateInput" && target.value) {
    selectedDate = new Date(target.value + "T12:00:00");
    renderHome();
    return;
  }

  if (target.id === "importFileInput") {
    importData(target.files?.[0]);
    target.value = "";
    return;
  }

  if (target.matches('[data-action="toggle-animations"]')) {
    toggleAnimations(target.checked);
  }
});

/* ------------------------------------------------------------
   22. NAVIGATION EVENTS
------------------------------------------------------------ */

document.addEventListener("click", event => {
  const nav = event.target.closest("[data-page]");
  if (!nav) return;

  navigate(nav.dataset.page);
});

document.addEventListener("click", event => {
  if (event.target.id === "modalOverlay") {
    closeModal();
  }
});

/* ------------------------------------------------------------
   23. TOPBAR
------------------------------------------------------------ */

$("#menuButton")?.addEventListener("click", openSidebar);
$("#modalClose")?.addEventListener("click", closeModal);

$("#avatarButton")?.addEventListener("click", openSettings);

$("#notificationButton")?.addEventListener("click", () => {
  const unfinished = data.homework.filter(h => !h.completed).length;
  const upcoming = data.events
    .filter(e => e.date >= dateKey(new Date()))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  openModal(
    "Уведомления",
    `
      <div class="homework-list">
        <div class="homework-item">
          <span class="lesson-number">!</span>
          <div class="homework-item-content">
            <strong class="homework-title">Домашние задания</strong>
            <span class="homework-subject">
              ${unfinished ? `Осталось выполнить: ${unfinished}` : "Все задания выполнены"}
            </span>
          </div>
        </div>

        ${upcoming.map(item => `
          <div class="homework-item">
            <span class="lesson-number">◷</span>
            <div class="homework-item-content">
              <strong class="homework-title">${escapeHTML(item.title)}</strong>
              <span class="homework-subject">${escapeHTML(item.date)}</span>
            </div>
          </div>
        `).join("")}
      </div>
    `,
    `<button class="primary-button" data-action="close-modal">Закрыть</button>`
  );
});

/* ------------------------------------------------------------
   24. INITIALIZATION
------------------------------------------------------------ */

function updateVisitStats() {
  const today = dateKey(new Date());

  if (data.stats.lastVisit !== today) {
    data.stats.appDays++;
    data.stats.lastVisit = today;
    saveData();
  }
}

function renderAll() {
  renderIdentity();
  renderHome();
  renderGrades();
  renderAnalytics();
  renderHomework();
  renderCalendar();
  renderGoals();
  renderAchievements();
  renderProfile();
}

function initializeApp() {
  updateVisitStats();

  // Не перезаписываем пользовательское расписание.
  // Заполняем только отсутствующие дни.
  for (const day of DAYS) {
    if (!Array.isArray(data.schedule[day])) {
      data.schedule[day] = [...DEFAULT_SCHEDULE[day]];
    }
  }

  data.level = getLevelFromXP(data.xp);

  setTheme();
  renderAll();
  checkAchievements();

  document.body.classList.add("app-enter");

  setTimeout(() => {
    document.body.classList.remove("app-enter");
  }, 1100);

  if (!data.welcomeCompleted) {
    setTimeout(startOnboarding, 250);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}

/* ------------------------------------------------------------
   END SCHOOL OS 3.5
------------------------------------------------------------ */
