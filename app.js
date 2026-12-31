
/* ============================================================
   SCHOOL OS 3.5
   CORE APPLICATION
   ============================================================ */

'use strict';

/* ============================================================
   01. CONFIGURATION
   ============================================================ */

const APP_VERSION = '3.5.0';
const STORAGE_KEY = 'school_os_23_data';

const LEGACY_KEYS = [
  'schoolos_2_data_v2',
  'school_os_24_data',
  'school_os_25_data',
  'school_os_26_data',
  'schoolos_data',
  'schoolOS'
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const uid = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const clone = value => JSON.parse(JSON.stringify(value));

const escapeHTML = value =>
  String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);

const pad = number => String(number).padStart(2, '0');

function localISO(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseLocalDate(value) {
  const [year, month, day] = String(value).split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

function shiftDate(value, days) {
  const date = parseLocalDate(value);
  date.setDate(date.getDate() + days);
  return localISO(date);
}

function formatDate(value, options = {}) {
  const date = parseLocalDate(value);

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    ...options
  }).format(date);
}

function todayISO() {
  return localISO();
}

function weekdayIndex(value) {
  const day = parseLocalDate(value).getDay();
  return day === 0 ? 6 : day - 1;
}

function isValidISO(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
  const date = parseLocalDate(value);
  return !Number.isNaN(date.getTime()) && localISO(date) === value;
}

function clamp(number, min, max) {
  return Math.min(max, Math.max(min, number));
}

function average(numbers) {
  const valid = numbers.filter(Number.isFinite);
  return valid.length
    ? valid.reduce((sum, value) => sum + value, 0) / valid.length
    : 0;
}

function formatAverage(value) {
  return value ? value.toFixed(2) : '—';
}

function getGradeColor(value) {
  if (value <= 2.5) return 'var(--danger)';
  if (value <= 3.5) return 'var(--warning)';
  if (value <= 4.4) return 'var(--success)';
  return '#559b71';
}

function getGradeLevel(value) {
  if (value < 2.5) return 2;
  if (value < 3.5) return 3;
  if (value < 4.5) return 4;
  return 5;
}

function getDayName(index) {
  return [
    'Понедельник',
    'Вторник',
    'Среда',
    'Четверг',
    'Пятница',
    'Суббота',
    'Воскресенье'
  ][index];
}

function getShortDay(index) {
  return ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'][index];
}

function getInitials(name, surname) {
  return `${String(name || '').trim()[0] || ''}${String(surname || '').trim()[0] || ''}`
    .toUpperCase() || 'У';
}

/* ============================================================
   02. DEFAULT SCHEDULE
   ============================================================ */

const DEFAULT_SCHEDULE = {
  0: [
    'Английский язык',
    'Кембридж',
    'Геометрия',
    'Основы дизайна',
    'Русский язык',
    'Литература',
    'Прогулка / обед',
    'История'
  ],
  1: [
    'Алгебра',
    'Химия',
    'Биология',
    'География',
    'Физика',
    'Теория вероятности',
    'Прогулка / обед',
    'Обществознание'
  ],
  2: [
    'Алгебра',
    'Английский язык',
    'Русский язык',
    'Литература',
    'Информатика',
    'ОБЗР',
    'Прогулка / обед',
    'История'
  ],
  3: [
    'Биология',
    'Геометрия',
    'География',
    'История',
    'Химия',
    'Кембридж',
    'Прогулка / обед',
    'Теннис'
  ],
  4: [
    'Физкультура',
    'Русский язык',
    'Физика',
    'Алгебра',
    'Английский язык',
    'Музыка',
    'Прогулка / обед',
    'Технология ИКТ'
  ]
};

const DEFAULT_ACHIEVEMENTS = [
  {
    id: 'first-grade',
    title: 'Первый результат',
    description: 'Получи первую оценку.',
    icon: '✦',
    secret: false,
    xp: 20,
    condition: s => s.grades.length >= 1
  },
  {
    id: 'grade-10',
    title: 'Начало пути',
    description: 'Получи 10 оценок.',
    icon: '◈',
    secret: false,
    xp: 40,
    condition: s => s.grades.length >= 10
  },
  {
    id: 'grade-50',
    title: 'Учебный марафон',
    description: 'Получи 50 оценок.',
    icon: '▦',
    secret: false,
    xp: 80,
    condition: s => s.grades.length >= 50
  },
  {
    id: 'perfect-grade',
    title: 'Отличный результат',
    description: 'Получи пятёрку.',
    icon: '★',
    secret: false,
    xp: 30,
    condition: s => s.grades.some(g => g.value === 5)
  },
  {
    id: 'all-five',
    title: 'Безупречно',
    description: 'Получи 10 пятёрок.',
    icon: '✧',
    secret: false,
    xp: 100,
    condition: s => s.grades.filter(g => g.value === 5).length >= 10
  },
  {
    id: 'homework-first',
    title: 'Выполнено',
    description: 'Заверши первое домашнее задание.',
    icon: '✓',
    secret: false,
    xp: 25,
    condition: s => s.homework.some(h => h.completed)
  },
  {
    id: 'homework-10',
    title: 'Последовательность',
    description: 'Заверши 10 домашних заданий.',
    icon: '▤',
    secret: false,
    xp: 70,
    condition: s => s.homework.filter(h => h.completed).length >= 10
  },
  {
    id: 'homework-50',
    title: 'Машина продуктивности',
    description: 'Заверши 50 домашних заданий.',
    icon: '⚙',
    secret: false,
    xp: 150,
    condition: s => s.homework.filter(h => h.completed).length >= 50
  },
  {
    id: 'goal-first',
    title: 'Есть цель',
    description: 'Создай первую цель.',
    icon: '◎',
    secret: false,
    xp: 20,
    condition: s => s.goals.length >= 1
  },
  {
    id: 'goal-complete',
    title: 'Достигнуто',
    description: 'Заверши одну цель.',
    icon: '◆',
    secret: false,
    xp: 80,
    condition: s => s.goals.some(g => g.progress >= 100)
  },
  {
    id: 'calendar-first',
    title: 'Планировщик',
    description: 'Добавь событие в календарь.',
    icon: '▣',
    secret: false,
    xp: 25,
    condition: s => s.events.length >= 1
  },
  {
    id: 'early-bird',
    title: 'Ранняя подготовка',
    description: 'Отметь выполненное задание до 08:00.',
    icon: '☼',
    secret: false,
    xp: 40,
    condition: s => s.earlyHomework === true
  },
  {
    id: 'streak-3',
    title: 'Ритм',
    description: 'Выполняй задания три дня подряд.',
    icon: '↗',
    secret: false,
    xp: 70,
    condition: s => s.homeworkStreak >= 3
  },
  {
    id: 'streak-7',
    title: 'Дисциплина',
    description: 'Выполняй задания семь дней подряд.',
    icon: '♜',
    secret: false,
    xp: 150,
    condition: s => s.homeworkStreak >= 7
  },
  {
    id: 'five-subjects',
    title: 'Разносторонний',
    description: 'Получи оценки по пяти предметам.',
    icon: '⌘',
    secret: false,
    xp: 80,
    condition: s => new Set(s.grades.map(g => g.subject)).size >= 5
  },
  {
    id: 'all-subjects',
    title: 'Широкий кругозор',
    description: 'Получи оценки по десяти предметам.',
    icon: '◉',
    secret: false,
    xp: 120,
    condition: s => new Set(s.grades.map(g => g.subject)).size >= 10
  },
  {
    id: 'secret-1',
    title: '???',
    description: 'Секретное достижение.',
    icon: '？',
    secret: true,
    xp: 100,
    condition: s => s.grades.length >= 25 && s.homework.filter(h => h.completed).length >= 10
  },
  {
    id: 'secret-2',
    title: '???',
    description: 'Секретное достижение.',
    icon: '？',
    secret: true,
    xp: 150,
    condition: s => s.goals.filter(g => g.progress >= 100).length >= 3
  },
  {
    id: 'secret-3',
    title: '???',
    description: 'Секретное достижение.',
    icon: '？',
    secret: true,
    xp: 200,
    condition: s => s.homeworkStreak >= 14
  },
  {
    id: 'legend',
    title: 'Легенда',
    description: 'Открой все остальные достижения.',
    icon: '♛',
    secret: true,
    xp: 500,
    condition: s => {
      const other = DEFAULT_ACHIEVEMENTS.filter(a => a.id !== 'legend');
      return other.every(a => s.unlockedAchievements.includes(a.id));
    }
  }
];

/* ============================================================
   03. DEFAULT DATA
   ============================================================ */

function createDefaultData() {
  return {
    version: APP_VERSION,

    profile: {
      name: '',
      surname: '',
      className: '8',
      year: '2026',
      specialization: '',
      avatar: '',
      createdAt: Date.now()
    },

    settings: {
      theme: 'dark',
      accent: 'graphite',
      averageView: 'gauge',
      scheduleMode: 'weekdays',
      notifications: true,
      animations: true,
      weekStartsMonday: true
    },

    schedule: clone(DEFAULT_SCHEDULE),
    scheduleOverrides: {},

    grades: [],
    homework: [],
    events: [],
    goals: [],

    unlockedAchievements: [],
    xp: 0,
    level: 1,

    homeworkStreak: 0,
    homeworkDays: [],
    earlyHomework: false,

    selectedDate: todayISO(),
    selectedMonth: todayISO().slice(0, 7),

    notifications: [],
    history: [],

    onboardingComplete: false
  };
}

/* ============================================================
   04. STORAGE AND MIGRATION
   ============================================================ */

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (error) {
    console.error('Ошибка чтения данных:', error);
  }

  for (const key of LEGACY_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;

      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    } catch (error) {
      console.warn('Не удалось прочитать старые данные:', key);
    }
  }

  return null;
}

function normalizeData(raw) {
  const defaults = createDefaultData();

  if (!raw || typeof raw !== 'object') return defaults;

  const data = {
    ...defaults,
    ...raw,
    profile: {
      ...defaults.profile,
      ...(raw.profile || {})
    },
    settings: {
      ...defaults.settings,
      ...(raw.settings || {})
    }
  };

  if (!data.schedule || typeof data.schedule !== 'object') {
    data.schedule = clone(DEFAULT_SCHEDULE);
  } else {
    data.schedule = {
      ...clone(DEFAULT_SCHEDULE),
      ...data.schedule
    };
  }

  data.scheduleOverrides =
    data.scheduleOverrides &&
    typeof data.scheduleOverrides === 'object'
      ? data.scheduleOverrides
      : {};

  for (const key of ['grades', 'homework', 'events', 'goals']) {
    if (!Array.isArray(data[key])) data[key] = [];
  }

  if (!Array.isArray(data.unlockedAchievements)) {
    data.unlockedAchievements = [];
  }

  if (!Array.isArray(data.homeworkDays)) {
    data.homeworkDays = [];
  }

  if (!Array.isArray(data.notifications)) {
    data.notifications = [];
  }

  if (!Array.isArray(data.history)) {
    data.history = [];
  }

  data.grades = data.grades
    .filter(g => g && Number(g.value) >= 2 && Number(g.value) <= 5)
    .map(g => ({
      id: g.id || uid(),
      subject: String(g.subject || 'Без предмета'),
      value: Number(g.value),
      date: isValidISO(g.date) ? g.date : todayISO(),
      note: String(g.note || '')
    }));

  data.homework = data.homework.map(h => ({
    id: h.id || uid(),
    subject: String(h.subject || 'Без предмета'),
    title: String(h.title || 'Домашнее задание'),
    dueDate: isValidISO(h.dueDate) ? h.dueDate : todayISO(),
    completed: Boolean(h.completed),
    completedAt: h.completedAt || null,
    priority: ['low', 'medium', 'high'].includes(h.priority)
      ? h.priority
      : 'medium'
  }));

  data.events = data.events.map(e => ({
    id: e.id || uid(),
    title: String(e.title || 'Событие'),
    date: isValidISO(e.date) ? e.date : todayISO(),
    description: String(e.description || ''),
    type: e.type || 'event'
  }));

  data.goals = data.goals.map(g => ({
    id: g.id || uid(),
    title: String(g.title || 'Новая цель'),
    description: String(g.description || ''),
    progress: clamp(Number(g.progress) || 0, 0, 100),
    deadline: isValidISO(g.deadline) ? g.deadline : '',
    category: g.category || 'other'
  }));

  if (!isValidISO(data.selectedDate)) {
    data.selectedDate = todayISO();
  }

  data.xp = Math.max(0, Number(data.xp) || 0);
  data.level = Math.max(1, Number(data.level) || 1);

  return data;
}

let state = normalizeData(readStorage());

let activePage = 'home';
let calendarDate = todayISO();
let homeworkFilter = 'all';
let achievementFilter = 'all';
let editingScheduleDay = null;
let editingScheduleDate = null;
let activeSubject = null;
let saveTimeout = null;

function saveData() {
  try {
    state.version = APP_VERSION;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Ошибка сохранения:', error);
    toast('Не удалось сохранить данные', 'error');
  }
}

function saveSoon() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveData, 150);
}

/* ============================================================
   05. XP AND LEVELS
   ============================================================ */

function xpForLevel(level) {
  return 100 + (level - 1) * 50;
}

function calculateLevel() {
  let remaining = state.xp;
  let level = 1;

  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level++;
  }

  state.level = level;

  return {
    level,
    currentXP: remaining,
    nextXP: xpForLevel(level),
    progress: remaining / xpForLevel(level) * 100
  };
}

function addXP(amount, reason = 'Активность') {
  const before = state.level;

  state.xp += Math.max(0, Number(amount) || 0);

  const after = calculateLevel();

  if (after.level > before) {
    toast(`Новый уровень: ${after.level}!`, 'success');
    addNotification(
      'Новый уровень',
      `Ты достиг ${after.level}-го уровня.`
    );
  } else {
    toast(`+${amount} XP · ${reason}`, 'success');
  }

  saveData();
  renderProgress();
  renderProfileStats();
}

/* ============================================================
   06. NOTIFICATIONS
   ============================================================ */

function addNotification(title, message) {
  state.notifications.unshift({
    id: uid(),
    title,
    message,
    date: Date.now(),
    read: false
  });

  state.notifications = state.notifications.slice(0, 40);
  saveSoon();
  updateNotificationIndicator();
}

function updateNotificationIndicator() {
  const unread = state.notifications.filter(n => !n.read).length;

  const button = $('#notificationButton');
  if (!button) return;

  let dot = $('.notification-dot', button);

  if (unread && !dot) {
    dot = document.createElement('span');
    dot.className = 'notification-dot';
    button.appendChild(dot);
  }

  if (!unread && dot) dot.remove();
}

function openNotifications() {
  const unread = state.notifications.filter(n => !n.read);

  const content = state.notifications.length
    ? state.notifications.map(n => `
      <div class="list-row">
        <div class="list-row-main">
          <strong>${escapeHTML(n.title)}</strong>
          <small>${escapeHTML(n.message)}</small>
        </div>
        <span class="list-row-meta">
          ${n.read ? 'Прочитано' : 'Новое'}
        </span>
      </div>
    `).join('')
    : emptyState('Нет уведомлений', 'Здесь появятся важные события.');

  openModal('Уведомления', `
    <div class="list-stack">${content}</div>
    ${unread.length ? `
      <div class="form-actions">
        <button class="outline-button" data-action="read-notifications">
          Отметить все прочитанными
        </button>
      </div>
    ` : ''}
  `);
}

/* ============================================================
   07. TOASTS AND MODALS
   ============================================================ */

function toast(message, type = 'info') {
  const container = $('#toasts') || createToastContainer();

  const item = document.createElement('div');
  item.className = `toast ${type}`;
  item.textContent = message;

  container.appendChild(item);

  setTimeout(() => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(8px)';

    setTimeout(() => item.remove(), 300);
  }, 3000);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toasts';
  container.className = 'toast-container';
  document.body.appendChild(container);
  return container;
}

function openModal(title, content) {
  const overlay = $('#modal');
  if (!overlay) {
    console.error('Не найден #modal');
    return;
  }

  const titleNode = $('#modalTitle');
  const bodyNode = $('#modalBody');

  if (titleNode) titleNode.textContent = title;
  if (bodyNode) bodyNode.innerHTML = content;

  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = $('#modal');
  if (!overlay) return;

  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function openConfirm(title, message, action, confirmText = 'Подтвердить') {
  openModal(title, `
    <p class="settings-description">${escapeHTML(message)}</p>
    <div class="form-actions">
      <button class="outline-button" data-action="close-modal">
        Отмена
      </button>
      <button class="danger-button" data-action="${escapeHTML(action)}">
        ${escapeHTML(confirmText)}
      </button>
    </div>
  `);
}

/* ============================================================
   08. PAGE NAVIGATION
   ============================================================ */

const PAGE_NAMES = {
  home: 'Главная',
  grades: 'Оценки',
  analytics: 'Аналитика',
  homework: 'Домашние задания',
  calendar: 'Календарь',
  goals: 'Цели',
  achievements: 'Достижения',
  profile: 'Профиль',
  settings: 'Настройки'
};

function navigate(page) {
  if (!PAGE_NAMES[page]) return;

  activePage = page;

  $$('.page').forEach(element => {
    element.classList.toggle(
      'active',
      element.id === `page-${page}`
    );
  });

  $$('.nav-item, .bottom-nav-item').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.page === page
    );
  });

  closeSidebar();
  closeModal();

  if (page === 'home') renderHome();
  if (page === 'grades') renderGrades();
  if (page === 'analytics') renderAnalytics();
  if (page === 'homework') renderHomework();
  if (page === 'calendar') renderCalendar();
  if (page === 'goals') renderGoals();
  if (page === 'achievements') renderAchievements();
  if (page === 'profile') renderProfile();
  if (page === 'settings') renderSettings();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openSidebar() {
  $('#sidebar')?.classList.add('open');
  $('.sidebar-backdrop')?.classList.add('open');
}

function closeSidebar() {
  $('#sidebar')?.classList.remove('open');
  $('.sidebar-backdrop')?.classList.remove('open');
}

/* ============================================================
   09. PROFILE
   ============================================================ */

function renderProfile() {
  const p = state.profile;
  const level = calculateLevel();

  const name = [p.name, p.surname].filter(Boolean).join(' ') || 'Ученик';
  const initials = getInitials(p.name, p.surname);

  const avatar = $('#profileAvatar');
  const nameNode = $('#profileName');
  const classNode = $('#profileClass');

  if (avatar) avatar.textContent = initials;
  if (nameNode) nameNode.textContent = name;
  if (classNode) {
    classNode.textContent = `${p.className || '8'} класс`;
  }

  const stats = $('#profileStats');

  if (stats) {
    stats.innerHTML = `
      <div class="profile-stats-grid">
        ${statCard('Оценки', state.grades.length)}
        ${statCard('Домашние задания', state.homework.filter(h => h.completed).length)}
        ${statCard('Цели', state.goals.filter(g => g.progress >= 100).length)}
        ${statCard('Достижения', state.unlockedAchievements.length)}
      </div>
    `;
  }

  const levelNode = $('#profileLevel');
  if (levelNode) levelNode.textContent = level.level;
}

function statCard(label, value) {
  return `
    <div class="panel stat-card">
      <span>${escapeHTML(label)}</span>
      <strong>${escapeHTML(value)}</strong>
    </div>
  `;
}

function renderProfileStats() {
  if (activePage === 'profile') renderProfile();
}

/* ============================================================
   10. SCHEDULE DATA
   ============================================================ */

function getScheduleForDate(date) {
  if (!isValidISO(date)) return [];

  if (Array.isArray(state.scheduleOverrides[date])) {
    return state.scheduleOverrides[date];
  }

  const day = weekdayIndex(date);

  if (day > 4) return [];

  return state.schedule[day] || [];
}

function getScheduleForWeekday(day) {
  return state.schedule[day] || [];
}

function getSelectedDate() {
  return state.selectedDate || todayISO();
}

function selectDate(date) {
  if (!isValidISO(date)) return;

  state.selectedDate = date;
  saveSoon();
  renderHome();
}

function renderWeekStrip() {
  const container = $('#weekStrip');
  if (!container) return;

  const selected = getSelectedDate();
  const day = weekdayIndex(selected);

  const monday = shiftDate(
    selected,
    -day
  );

  container.innerHTML = [0, 1, 2, 3, 4].map(index => {
    const date = shiftDate(monday, index);
    const parsed = parseLocalDate(date);
    const isToday = date === todayISO();
    const isSelected = date === selected;

    return `
      <button
        class="week-day ${isSelected ? 'active' : ''} ${isToday ? 'today' : ''}"
        data-action="select-date"
        data-date="${date}"
        type="button"
      >
        <span>${getShortDay(index)}</span>
        <span>${parsed.getDate()}</span>
      </button>
    `;
  }).join('');
}

function renderSchedule() {
  const container = $('#scheduleList');
  if (!container) return;

  const date = getSelectedDate();
  const schedule = getScheduleForDate(date);

  const title = $('#scheduleDateTitle');
  const subtitle = $('#scheduleDateSubtitle');

  if (title) {
    title.textContent = getDayName(weekdayIndex(date));
  }

  if (subtitle) {
    subtitle.textContent = formatDate(date, {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  if (!schedule.length) {
    container.innerHTML = emptyState(
      'На этот день уроков нет',
      'Можно отдохнуть или добавить занятия вручную.'
    );
    return;
  }

  container.innerHTML = schedule.map((subject, index) => {
    const isBreak = subject === 'Прогулка / обед';

    return `
      <button
        class="schedule-item ${isBreak ? 'schedule-break' : ''}"
        data-action="open-subject"
        data-subject="${escapeHTML(subject)}"
        data-date="${date}"
        type="button"
      >
        <span class="schedule-index">${index + 1}</span>

        <span class="schedule-info">
          <strong>${escapeHTML(subject)}</strong>
          <span>${isBreak ? 'Перерыв' : 'Урок'}</span>
        </span>

        <span class="schedule-arrow">›</span>
      </button>
    `;
  }).join('');
}

function renderHome() {
  renderWeekStrip();
  renderSchedule();
  renderProgress();
  renderHomeStats();
}

function renderHomeStats() {
  const completed = state.homework.filter(h => h.completed).length;
  const pending = state.homework.filter(h => !h.completed).length;

  const completedNode = $('#homeCompleted');
  const pendingNode = $('#homePending');

  if (completedNode) completedNode.textContent = completed;
  if (pendingNode) pendingNode.textContent = pending;

  const averageNode = $('#homeAverage');

  if (averageNode) {
    averageNode.textContent = formatAverage(
      average(state.grades.map(g => g.value))
    );
  }
}

function renderProgress() {
  const level = calculateLevel();

  const levelNode = $('#levelNumber');
  const xpNode = $('#xpText');
  const bar = $('#xpProgress');

  if (levelNode) levelNode.textContent = level.level;

  if (xpNode) {
    xpNode.textContent = `${level.currentXP} / ${level.nextXP} XP`;
  }

  if (bar) {
    bar.style.width = `${level.progress}%`;
  }

  const levelTitle = $('#levelTitle');

  if (levelTitle) {
    levelTitle.textContent =
      level.level < 5 ? 'Начинающий' :
      level.level < 10 ? 'Продвинутый' :
      level.level < 20 ? 'Опытный' :
      'Мастер';
  }
}

/* ============================================================
   11. SCHEDULE EDITOR
   ============================================================ */

function openScheduleEditor() {
  const date = getSelectedDate();
  const day = weekdayIndex(date);
  const isOverride = Array.isArray(state.scheduleOverrides[date]);

  const schedule = getScheduleForDate(date);

  editingScheduleDay = day;
  editingScheduleDate = isOverride ? date : null;

  openModal('Редактор расписания', `
    <p class="settings-description">
      ${escapeHTML(getDayName(day))} · ${escapeHTML(formatDate(date))}
    </p>

    <div id="scheduleEditorRows" class="list-stack">
      ${schedule.map((subject, index) => `
        <div class="form-group">
          <label>Урок ${index + 1}</label>
          <div class="inline-actions">
            <input
              class="schedule-editor-input"
              data-index="${index}"
              value="${escapeHTML(subject)}"
              placeholder="Название предмета"
            >
            <button
              class="round-button"
              data-action="remove-schedule-row"
              data-index="${index}"
              type="button"
            >×</button>
          </div>
        </div>
      `).join('')}
    </div>

    <div class="form-actions">
      <button class="outline-button" data-action="add-schedule-row">
        + Добавить урок
      </button>
      <button class="outline-button" data-action="reset-schedule-day">
        Сбросить день
      </button>
      <button class="primary-button" data-action="save-schedule">
        Сохранить
      </button>
    </div>

    <p class="subtle-label">
      Изменения для конкретной даты не изменяют расписание остальных недель.
    </p>
  `);
}

function addScheduleRow() {
  const container = $('#scheduleEditorRows');
  if (!container) return;

  const index = $$('.schedule-editor-input', container).length;

  const wrapper = document.createElement('div');
  wrapper.className = 'form-group';

  wrapper.innerHTML = `
    <label>Урок ${index + 1}</label>
    <div class="inline-actions">
      <input
        class="schedule-editor-input"
        data-index="${index}"
        placeholder="Название предмета"
      >
      <button
        class="round-button"
        data-action="remove-schedule-row"
        data-index="${index}"
        type="button"
      >×</button>
    </div>
  `;

  container.appendChild(wrapper);
}

function removeScheduleRow(index) {
  const container = $('#scheduleEditorRows');
  const input = container?.querySelector(
    `.schedule-editor-input[data-index="${index}"]`
  );

  input?.closest('.form-group')?.remove();

  $$('.schedule-editor-input', container).forEach((item, i) => {
    item.dataset.index = i;
    const label = item.closest('.form-group')?.querySelector('label');
    if (label) label.textContent = `Урок ${i + 1}`;

    const removeButton = item.parentElement?.querySelector('[data-action="remove-schedule-row"]');
    if (removeButton) removeButton.dataset.index = i;
  });
}

function saveSchedule() {
  const subjects = $$('.schedule-editor-input')
    .map(input => input.value.trim())
    .filter(Boolean);

  const date = getSelectedDate();

  if (editingScheduleDate) {
    state.scheduleOverrides[editingScheduleDate] = subjects;
  } else {
    state.schedule[editingScheduleDay] = subjects;
  }

  saveData();
  closeModal();
  renderHome();
  toast('Расписание сохранено', 'success');
}

function resetScheduleDay() {
  const date = getSelectedDate();

  if (Array.isArray(state.scheduleOverrides[date])) {
    delete state.scheduleOverrides[date];
  } else {
    state.schedule[weekdayIndex(date)] =
      clone(DEFAULT_SCHEDULE[weekdayIndex(date)] || []);
  }

  saveData();
  closeModal();
  renderHome();
  toast('Расписание восстановлено', 'success');
}

/* ============================================================
   12. SUBJECT DETAILS
   ============================================================ */

function openSubject(subject, date) {
  activeSubject = subject;

  const grades = state.grades.filter(g => g.subject === subject);
  const homework = state.homework.filter(h => h.subject === subject);

  const subjectAverage = average(grades.map(g => g.value));

  const gradesHTML = grades.length
    ? grades.slice().reverse().slice(0, 8).map(g => `
      <div class="grade-history-item">
        <div>
          <strong>${escapeHTML(g.subject)}</strong>
          <small>${escapeHTML(formatDate(g.date))}</small>
        </div>
        <span></span>
        <span class="grade-value">${g.value}</span>
      </div>
    `).join('')
    : '<p class="subtle-label">Оценок пока нет.</p>';

  const homeworkHTML = homework.length
    ? homework.map(h => `
      <div class="list-row">
        <div class="list-row-main">
          <strong>${escapeHTML(h.title)}</strong>
          <small>${h.completed ? 'Выполнено' : 'Не выполнено'}</small>
        </div>
      </div>
    `).join('')
    : '<p class="subtle-label">Домашних заданий пока нет.</p>';

  openModal(subject, `
    <div class="grade-overview-grid">
      <div class="panel">
        <span class="subtle-label">СРЕДНИЙ БАЛЛ</span>
        <div class="average-number">
          <strong>${formatAverage(subjectAverage)}</strong>
        </div>
      </div>

      <div class="panel">
        <span class="subtle-label">ОЦЕНОК</span>
        <div class="average-number">
          <strong>${grades.length}</strong>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Последние оценки</h2>
        <button class="text-button" data-action="add-grade-subject">
          + Добавить
        </button>
      </div>
      <div class="grade-history-list">${gradesHTML}</div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Домашние задания</h2>
        <button class="text-button" data-action="add-homework-subject">
          + Добавить
        </button>
      </div>
      <div class="list-stack">${homeworkHTML}</div>
    </div>
  `);
}

/* ============================================================
   13. GRADES
   ============================================================ */

function renderGrades() {
  const content = $('#gradesContent');
  if (!content) return;

  const grades = state.grades;
  const avg = average(grades.map(g => g.value));

  const subjects = [...new Set(grades.map(g => g.subject))];

  const averageDisplay = state.settings.averageView === 'gauge'
    ? `
      <div class="average-visual">
        <div class="average-number">
          <strong>${formatAverage(avg)}</strong>
          <span>из 5.00</span>
        </div>
      </div>
    `
    : `
      <div class="average-number">
        <strong>${formatAverage(avg)}</strong>
        <span>из 5.00</span>
      </div>
      <div class="progress-track">
        <div style="width:${avg / 5 * 100}%"></div>
      </div>
    `;

  const subjectCards = subjects.length
    ? subjects.map(subject => {
      const items = grades.filter(g => g.subject === subject);
      const subjectAvg = average(items.map(g => g.value));

      return `
        <button
          class="subject-card"
          data-action="open-subject"
          data-subject="${escapeHTML(subject)}"
          type="button"
        >
          <div class="subject-card-header">
            <strong>${escapeHTML(subject)}</strong>
            <span class="subject-average">${formatAverage(subjectAvg)}</span>
          </div>
          <div class="progress-track">
            <div style="width:${subjectAvg / 5 * 100}%"></div>
          </div>
          <div class="subject-card-footer">
            <span>${items.length} оценок</span>
            <span>Подробнее ›</span>
          </div>
        </button>
      `;
    }).join('')
    : emptyState('Пока нет оценок', 'Добавь первую оценку, чтобы начать статистику.');

  const history = grades.length
    ? grades.slice().sort((a, b) => b.date.localeCompare(a.date)).map(g => `
      <div class="grade-history-item">
        <div>
          <strong>${escapeHTML(g.subject)}</strong>
          <small>${escapeHTML(formatDate(g.date))}${g.note ? ` · ${escapeHTML(g.note)}` : ''}</small>
        </div>
        <span></span>
        <button
          class="grade-value"
          data-action="edit-grade"
          data-id="${g.id}"
          type="button"
        >${g.value}</button>
      </div>
    `).join('')
    : emptyState('История пуста', 'Добавленные оценки появятся здесь.');

  content.innerHTML = `
    <div class="grade-overview-grid">
      <div class="panel average-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">ОБЩИЙ РЕЗУЛЬТАТ</span>
            <h2>Средний балл</h2>
          </div>
          <select data-action="average-view">
            <option value="gauge" ${state.settings.averageView === 'gauge' ? 'selected' : ''}>Шкала</option>
            <option value="line" ${state.settings.averageView === 'line' ? 'selected' : ''}>Линия</option>
          </select>
        </div>
        ${averageDisplay}
        <p class="average-caption">
          ${grades.length ? `На основе ${grades.length} оценок` : 'Пока нет данных'}
        </p>
      </div>

      <div class="grade-stat-stack">
        <div class="panel stat-card">
          <span>Всего оценок</span>
          <strong>${grades.length}</strong>
        </div>
        <div class="panel stat-card">
          <span>Предметов</span>
          <strong>${subjects.length}</strong>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Предметы</h2>
        <button class="primary-button" data-action="add-grade">
          + Оценка
        </button>
      </div>
      <div class="subjects-grid">${subjectCards}</div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>История оценок</h2>
        <span class="subtle-label">${grades.length} записей</span>
      </div>
      <div class="grade-history-list">${history}</div>
    </div>
  `;

  renderHomeStats();
}

function openGradeForm(existing = null, presetSubject = '') {
  const subjects = [...new Set([
    ...Object.values(state.schedule).flat(),
    ...state.grades.map(g => g.subject)
  ])].filter(s => s !== 'Прогулка / обед');

  const options = subjects.map(subject => `
    <option value="${escapeHTML(subject)}"
      ${subject === (existing?.subject || presetSubject) ? 'selected' : ''}>
      ${escapeHTML(subject)}
    </option>
  `).join('');

  openModal(existing ? 'Редактировать оценку' : 'Новая оценка', `
    <form id="gradeForm">
      <input type="hidden" name="id" value="${escapeHTML(existing?.id || '')}">

      <div class="form-group">
        <label>Предмет</label>
        <input
          name="subject"
          list="subjectOptions"
          value="${escapeHTML(existing?.subject || presetSubject)}"
          placeholder="Например, Алгебра"
          required
        >
        <datalist id="subjectOptions">${options}</datalist>
      </div>

      <div class="form-group">
        <label>Оценка</label>
        <select name="value" required>
          ${[2,3,4,5].map(v => `
            <option value="${v}" ${Number(existing?.value) === v ? 'selected' : ''}>
              ${v}
            </option>
          `).join('')}
        </select>
      </div>

      <div class="form-group">
        <label>Дата</label>
        <input
          type="date"
          name="date"
          value="${escapeHTML(existing?.date || todayISO())}"
          required
        >
      </div>

      <div class="form-group">
        <label>Комментарий</label>
        <input
          name="note"
          value="${escapeHTML(existing?.note || '')}"
          placeholder="Необязательно"
        >
      </div>

      <div class="form-actions">
        ${existing ? `
          <button type="button" class="danger-button" data-action="delete-grade" data-id="${existing.id}">
            Удалить
          </button>
        ` : ''}
        <button type="submit" class="primary-button">Сохранить</button>
      </div>
    </form>
  `);
}

function saveGrade(form) {
  const data = new FormData(form);

  const id = String(data.get('id') || '');
  const subject = String(data.get('subject') || '').trim();
  const value = Number(data.get('value'));
  const date = String(data.get('date') || todayISO());

  if (!subject || ![2,3,4,5].includes(value) || !isValidISO(date)) {
    toast('Проверь данные оценки', 'error');
    return;
  }

  const item = {
    id: id || uid(),
    subject,
    value,
    date,
    note: String(data.get('note') || '').trim()
  };

  const index = state.grades.findIndex(g => g.id === id);

  if (index >= 0) {
    state.grades[index] = item;
  } else {
    state.grades.push(item);
    addXP(10, 'Новая оценка');
  }

  saveData();
  checkAchievements();
  closeModal();
  renderGrades();
  renderHomeStats();
  toast('Оценка сохранена', 'success');
}

function deleteGrade(id) {
  state.grades = state.grades.filter(g => g.id !== id);
  saveData();
  closeModal();
  renderGrades();
  toast('Оценка удалена');
}

/* ============================================================
   14. ANALYTICS
   ============================================================ */

function renderAnalytics() {
  const content = $('#analyticsContent');
  if (!content) return;

  const grades = state.grades;
  const avg = average(grades.map(g => g.value));

  const subjects = [...new Set(grades.map(g => g.subject))];

  const distribution = [5,4,3,2].map(value => ({
    value,
    count: grades.filter(g => g.value === value).length
  }));

  const completed = state.homework.filter(h => h.completed).length;
  const total = state.homework.length;

  const bars = subjects.length
    ? subjects.map(subject => {
      const subjectGrades = grades.filter(g => g.subject === subject);
      const value = average(subjectGrades.map(g => g.value));

      return `
        <div class="analytics-bar-row">
          <span class="analytics-bar-label">${escapeHTML(subject)}</span>
          <div class="analytics-bar-track">
            <div class="analytics-bar-fill" style="width:${value / 5 * 100}%"></div>
          </div>
          <span class="analytics-bar-value">${formatAverage(value)}</span>
        </div>
      `;
    }).join('')
    : emptyState('Недостаточно данных', 'Добавь оценки по предметам.');

  const distributionHTML = distribution.map(item => `
    <div class="distribution-item">
      <strong>${item.count}</strong>
      <span>${item.value}</span>
    </div>
  `).join('');

  content.innerHTML = `
    <div class="analytics-stats-grid">
      ${statCard('Средний балл', formatAverage(avg))}
      ${statCard('Всего оценок', grades.length)}
      ${statCard('Предметов', subjects.length)}
      ${statCard('Выполнено ДЗ', completed)}
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Успеваемость по предметам</h2>
      </div>
      ${bars}
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Распределение оценок</h2>
      </div>
      <div class="distribution-grid">${distributionHTML}</div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Домашние задания</h2>
        <span class="subtle-label">${total ? Math.round(completed / total * 100) : 0}% выполнено</span>
      </div>
      <div class="progress-track">
        <div style="width:${total ? completed / total * 100 : 0}%"></div>
      </div>
      <div class="progress-caption">
        <span>${completed} выполнено</span>
        <span>${total - completed} осталось</span>
      </div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Общая статистика</h2>
      </div>
      <div class="mini-stat-row">
        <span>Получено пятёрок</span>
        <strong>${grades.filter(g => g.value === 5).length}</strong>
      </div>
      <div class="mini-stat-row">
        <span>Получено четвёрок</span>
        <strong>${grades.filter(g => g.value === 4).length}</strong>
      </div>
      <div class="mini-stat-row">
        <span>Получено троек</span>
        <strong>${grades.filter(g => g.value === 3).length}</strong>
      </div>
      <div class="mini-stat-row">
        <span>Получено двоек</span>
        <strong>${grades.filter(g => g.value === 2).length}</strong>
      </div>
    </div>
  `;
}

/* ============================================================
   15. HOMEWORK
   ============================================================ */

function renderHomework() {
  const content = $('#homeworkContent');
  if (!content) return;

  const all = state.homework;
  const completed = all.filter(h => h.completed);
  const pending = all.filter(h => !h.completed);

  let filtered = all;

  if (homeworkFilter === 'pending') {
    filtered = pending;
  } else if (homeworkFilter === 'completed') {
    filtered = completed;
  } else if (homeworkFilter === 'today') {
    filtered = all.filter(h => h.dueDate === todayISO());
  }

  const cards = filtered.length
    ? filtered
      .slice()
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .map(h => `
        <div class="homework-card ${h.completed ? 'completed' : ''}">
          <input
            type="checkbox"
            class="homework-checkbox"
            data-action="toggle-homework"
            data-id="${h.id}"
            ${h.completed ? 'checked' : ''}
            aria-label="Выполнено"
          >

          <div class="homework-content">
            <div class="homework-title">${escapeHTML(h.title)}</div>
            <div class="homework-meta">
              <span>${escapeHTML(h.subject)}</span>
              <span>${escapeHTML(formatDate(h.dueDate))}</span>
              <span class="priority-tag priority-${h.priority}">
                ${{high:'Высокий',medium:'Средний',low:'Низкий'}[h.priority]}
              </span>
            </div>
          </div>

          <button
            class="round-button"
            data-action="edit-homework"
            data-id="${h.id}"
            type="button"
          >···</button>
        </div>
      `).join('')
    : emptyState(
      'Заданий нет',
      homeworkFilter === 'completed'
        ? 'Пока нет выполненных заданий.'
        : 'Добавь первое домашнее задание.'
    );

  content.innerHTML = `
    <div class="homework-summary">
      <div class="homework-summary-item">
        <span>Всего</span>
        <strong>${all.length}</strong>
      </div>
      <div class="homework-summary-item">
        <span>Выполнено</span>
        <strong>${completed.length}</strong>
      </div>
      <div class="homework-summary-item">
        <span>Осталось</span>
        <strong>${pending.length}</strong>
      </div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Домашние задания</h2>
        <button class="primary-button" data-action="add-homework">
          + Добавить
        </button>
      </div>

      <div class="filter-row">
        ${[
          ['all', 'Все'],
          ['pending', 'Активные'],
          ['today', 'На сегодня'],
          ['completed', 'Выполненные']
        ].map(([key, label]) => `
          <button
            class="filter-button ${homeworkFilter === key ? 'active' : ''}"
            data-action="homework-filter"
            data-filter="${key}"
            type="button"
          >${label}</button>
        `).join('')}
      </div>

      <div class="homework-list">${cards}</div>
    </div>
  `;
}

function openHomeworkForm(existing = null, presetSubject = '') {
  const subjects = [...new Set([
    ...Object.values(state.schedule).flat(),
    ...state.grades.map(g => g.subject)
  ])].filter(s => s !== 'Прогулка / обед');

  openModal(existing ? 'Редактировать задание' : 'Новое задание', `
    <form id="homeworkForm">
      <input type="hidden" name="id" value="${escapeHTML(existing?.id || '')}">

      <div class="form-group">
        <label>Название задания</label>
        <input
          name="title"
          value="${escapeHTML(existing?.title || '')}"
          placeholder="Например, упражнения 1–5"
          required
        >
      </div>

      <div class="form-group">
        <label>Предмет</label>
        <input
          name="subject"
          list="homeworkSubjects"
          value="${escapeHTML(existing?.subject || presetSubject)}"
          placeholder="Предмет"
          required
        >
        <datalist id="homeworkSubjects">
          ${subjects.map(s => `<option value="${escapeHTML(s)}"></option>`).join('')}
        </datalist>
      </div>

      <div class="form-group">
        <label>Срок выполнения</label>
        <input
          type="date"
          name="dueDate"
          value="${escapeHTML(existing?.dueDate || todayISO())}"
          required
        >
      </div>

      <div class="form-group">
        <label>Приоритет</label>
        <select name="priority">
          <option value="low" ${existing?.priority === 'low' ? 'selected' : ''}>Низкий</option>
          <option value="medium" ${!existing || existing.priority === 'medium' ? 'selected' : ''}>Средний</option>
          <option value="high" ${existing?.priority === 'high' ? 'selected' : ''}>Высокий</option>
        </select>
      </div>

      <div class="form-actions">
        ${existing ? `
          <button
            class="danger-button"
            type="button"
            data-action="delete-homework"
            data-id="${existing.id}"
          >Удалить</button>
        ` : ''}
        <button class="primary-button" type="submit">Сохранить</button>
      </div>
    </form>
  `);
}

function saveHomework(form) {
  const data = new FormData(form);
  const id = String(data.get('id') || '');

  const title = String(data.get('title') || '').trim();
  const subject = String(data.get('subject') || '').trim();
  const dueDate = String(data.get('dueDate') || '');

  if (!title || !subject || !isValidISO(dueDate)) {
    toast('Проверь заполненные поля', 'error');
    return;
  }

  const existing = state.homework.find(h => h.id === id);

  const item = {
    id: id || uid(),
    title,
    subject,
    dueDate,
    priority: String(data.get('priority') || 'medium'),
    completed: existing?.completed || false,
    completedAt: existing?.completedAt || null
  };

  const index = state.homework.findIndex(h => h.id === id);

  if (index >= 0) {
    state.homework[index] = item;
  } else {
    state.homework.push(item);
  }

  saveData();
  closeModal();
  renderHomework();
  checkAchievements();
  toast('Задание сохранено', 'success');
}

function toggleHomework(id, checked) {
  const item = state.homework.find(h => h.id === id);
  if (!item || item.completed === checked) return;

  item.completed = checked;
  item.completedAt = checked ? Date.now() : null;

  if (checked) {
    addXP(20, 'Домашнее задание');

    const now = new Date();
    if (now.getHours() < 8) {
      state.earlyHomework = true;
    }

    updateHomeworkStreak();
  }

  saveData();
  checkAchievements();
  renderHomework();
  renderHomeStats();
}

function updateHomeworkStreak() {
  const dates = new Set(state.homeworkDays);
  dates.add(todayISO());

  state.homeworkDays = [...dates].sort();

  let streak = 0;
  let date = todayISO();

  while (state.homeworkDays.includes(date)) {
    streak++;
    date = shiftDate(date, -1);
  }

  state.homeworkStreak = streak;
}

function deleteHomework(id) {
  state.homework = state.homework.filter(h => h.id !== id);
  saveData();
  closeModal();
  renderHomework();
  toast('Задание удалено');
}

/* ============================================================
   16. CALENDAR
   ============================================================ */

function renderCalendar() {
  const content = $('#calendarContent');
  if (!content) return;

  const [year, month] = calendarDate.slice(0, 7).split('-').map(Number);

  const firstDay = new Date(year, month - 1, 1, 12);
  const lastDay = new Date(year, month, 0, 12);

  const mondayOffset = (firstDay.getDay() + 6) % 7;

  const start = new Date(year, month - 1, 1 - mondayOffset, 12);

  const cells = [];

  for (let i = 0; i < 42; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);

    const iso = localISO(date);
    const inMonth = date.getMonth() === month - 1;
    const isToday = iso === todayISO();
    const isSelected = iso === calendarDate;
    const hasEvent = state.events.some(e => e.date === iso);

    cells.push(`
      <button
        class="calendar-day
          ${inMonth ? '' : 'other-month'}
          ${isToday ? 'today' : ''}
          ${isSelected ? 'selected' : ''}
          ${hasEvent ? 'has-event' : ''}"
        data-action="calendar-select"
        data-date="${iso}"
        type="button"
      >
        ${date.getDate()}
      </button>
    `);
  }

  const events = state.events
    .filter(e => e.date === calendarDate)
    .map(e => `
      <div class="list-row">
        <div class="list-row-main">
          <strong>${escapeHTML(e.title)}</strong>
          <small>${escapeHTML(e.description || 'Без описания')}</small>
        </div>
        <button
          class="round-button"
          data-action="delete-event"
          data-id="${e.id}"
          type="button"
        >×</button>
      </div>
    `).join('');

  content.innerHTML = `
    <div class="panel calendar-panel">
      <div class="calendar-heading">
        <button class="round-button" data-action="calendar-prev" type="button">‹</button>
        <h2>${new Intl.DateTimeFormat('ru-RU', {
          month: 'long',
          year: 'numeric'
        }).format(firstDay)}</h2>
        <button class="round-button" data-action="calendar-next" type="button">›</button>
      </div>

      <div class="calendar-weekdays">
        ${['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map(d => `<span>${d}</span>`).join('')}
      </div>

      <div class="calendar-grid">${cells.join('')}</div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">ВЫБРАННАЯ ДАТА</span>
          <h2>${escapeHTML(formatDate(calendarDate))}</h2>
        </div>
        <button class="primary-button" data-action="add-event">
          + Событие
        </button>
      </div>

      <div class="list-stack">
        ${events || emptyState('Событий нет', 'На эту дату ничего не запланировано.')}
      </div>
    </div>
  `;
}

function changeCalendarMonth(amount) {
  const [year, month] = calendarDate.slice(0, 7).split('-').map(Number);
  const next = new Date(year, month - 1 + amount, 1, 12);
  calendarDate = localISO(next);
  renderCalendar();
}

function openEventForm() {
  openModal('Новое событие', `
    <form id="eventForm">
      <div class="form-group">
        <label>Название</label>
        <input name="title" placeholder="Например, контрольная работа" required>
      </div>

      <div class="form-group">
        <label>Дата</label>
        <input name="date" type="date" value="${calendarDate}" required>
      </div>

      <div class="form-group">
        <label>Описание</label>
        <textarea name="description" placeholder="Дополнительная информация"></textarea>
      </div>

      <div class="form-actions">
        <button class="primary-button" type="submit">Добавить</button>
      </div>
    </form>
  `);
}

function saveEvent(form) {
  const data = new FormData(form);
  const title = String(data.get('title') || '').trim();
  const date = String(data.get('date') || '');

  if (!title || !isValidISO(date)) {
    toast('Проверь название и дату', 'error');
    return;
  }

  state.events.push({
    id: uid(),
    title,
    date,
    description: String(data.get('description') || ''),
    type: 'event'
  });

  calendarDate = date;

  saveData();
  addXP(10, 'Новое событие');
  checkAchievements();
  closeModal();
  renderCalendar();
  toast('Событие добавлено', 'success');
}

function deleteEvent(id) {
  state.events = state.events.filter(e => e.id !== id);
  saveData();
  renderCalendar();
  toast('Событие удалено');
}

/* ============================================================
   17. GOALS
   ============================================================ */

function renderGoals() {
  const content = $('#goalsContent');
  if (!content) return;

  const goals = state.goals;
  const completed = goals.filter(g => g.progress >= 100).length;

  const cards = goals.length
    ? goals.map(g => `
      <div class="goal-card">
        <div class="section-heading">
          <h3>${escapeHTML(g.title)}</h3>
          <button
            class="round-button"
            data-action="edit-goal"
            data-id="${g.id}"
            type="button"
          >···</button>
        </div>

        <p>${escapeHTML(g.description || 'Без описания')}</p>

        <div class="progress-track">
          <div style="width:${g.progress}%"></div>
        </div>

        <div class="goal-footer">
          <span>${g.progress}%</span>
          <span>${g.deadline ? escapeHTML(formatDate(g.deadline)) : 'Без срока'}</span>
        </div>
      </div>
    `).join('')
    : emptyState('Пока нет целей', 'Создай первую цель и отслеживай прогресс.');

  content.innerHTML = `
    <div class="goals-overview">
      <div class="goal-overview-item">
        <span>Всего целей</span>
        <strong>${goals.length}</strong>
      </div>
      <div class="goal-overview-item">
        <span>Выполнено</span>
        <strong>${completed}</strong>
      </div>
      <div class="goal-overview-item">
        <span>В процессе</span>
        <strong>${goals.length - completed}</strong>
      </div>
    </div>

    <div class="panel">
      <div class="panel-heading">
        <h2>Мои цели</h2>
        <button class="primary-button" data-action="add-goal">
          + Новая цель
        </button>
      </div>

      <div class="goals-list">${cards}</div>
    </div>
  `;
}

function openGoalForm(existing = null) {
  openModal(existing ? 'Редактировать цель' : 'Новая цель', `
    <form id="goalForm">
      <input type="hidden" name="id" value="${escapeHTML(existing?.id || '')}">

      <div class="form-group">
        <label>Название</label>
        <input
          name="title"
          value="${escapeHTML(existing?.title || '')}"
          placeholder="Например, улучшить знания английского"
          required
        >
      </div>

      <div class="form-group">
        <label>Описание</label>
        <textarea name="description">${escapeHTML(existing?.description || '')}</textarea>
      </div>

      <div class="form-group">
        <label>Прогресс</label>
        <input
          name="progress"
          type="number"
          min="0"
          max="100"
          value="${existing?.progress ?? 0}"
          required
        >
      </div>

      <div class="form-group">
        <label>Срок</label>
        <input
          name="deadline"
          type="date"
          value="${escapeHTML(existing?.deadline || '')}"
        >
      </div>

      <div class="form-actions">
        ${existing ? `
          <button
            type="button"
            class="danger-button"
            data-action="delete-goal"
            data-id="${existing.id}"
          >Удалить</button>
        ` : ''}
        <button type="submit" class="primary-button">Сохранить</button>
      </div>
    </form>
  `);
}

function saveGoal(form) {
  const data = new FormData(form);
  const id = String(data.get('id') || '');

  const title = String(data.get('title') || '').trim();
  const progress = clamp(Number(data.get('progress')) || 0, 0, 100);
  const deadline = String(data.get('deadline') || '');

  if (!title || (deadline && !isValidISO(deadline))) {
    toast('Проверь данные цели', 'error');
    return;
  }

  const existing = state.goals.find(g => g.id === id);

  const goal = {
    id: id || uid(),
    title,
    description: String(data.get('description') || ''),
    progress,
    deadline,
    category: existing?.category || 'other'
  };

  const index = state.goals.findIndex(g => g.id === id);

  if (index >= 0) {
    state.goals[index] = goal;
  } else {
    state.goals.push(goal);
    addXP(10, 'Новая цель');
  }

  if (progress === 100 && existing?.progress < 100) {
    addXP(50, 'Цель достигнута');
  }

  saveData();
  checkAchievements();
  closeModal();
  renderGoals();
  toast('Цель сохранена', 'success');
}

function deleteGoal(id) {
  state.goals = state.goals.filter(g => g.id !== id);
  saveData();
  closeModal();
  renderGoals();
  toast('Цель удалена');
}

/* ============================================================
   18. ACHIEVEMENTS
   ============================================================ */

function checkAchievements() {
  let unlocked = false;

  for (const achievement of DEFAULT_ACHIEVEMENTS) {
    if (state.unlockedAchievements.includes(achievement.id)) continue;

    if (achievement.condition(state)) {
      state.unlockedAchievements.push(achievement.id);
      state.xp += achievement.xp;
      unlocked = true;

      addNotification(
        'Новое достижение',
        achievement.secret
          ? 'Открыто секретное достижение!'
          : achievement.title
      );

      toast(
        `Достижение открыто: ${achievement.secret ? '???' : achievement.title}`,
        'success'
      );
    }
  }

  if (unlocked) {
    calculateLevel();
    saveData();
  }
}

function renderAchievements() {
  const content = $('#achievementsContent');
  if (!content) return;

  const unlocked = state.unlockedAchievements.length;

  let list = DEFAULT_ACHIEVEMENTS;

  if (achievementFilter === 'unlocked') {
    list = list.filter(a => state.unlockedAchievements.includes(a.id));
  } else if (achievementFilter === 'locked') {
    list = list.filter(a => !state.unlockedAchievements.includes(a.id));
  }

  content.innerHTML = `
    <div class="panel achievements-overview">
      <div class="achievement-progress-heading">
        <div>
          <span class="eyebrow">КОЛЛЕКЦИЯ</span>
          <strong>${unlocked} / ${DEFAULT_ACHIEVEMENTS.length}</strong>
        </div>
        <span>✦</span>
      </div>

      <div class="progress-track">
        <div style="width:${unlocked / DEFAULT_ACHIEVEMENTS.length * 100}%"></div>
      </div>

      <div class="progress-caption">
        <span>Открыто</span>
        <span>${Math.round(unlocked / DEFAULT_ACHIEVEMENTS.length * 100)}%</span>
      </div>
    </div>

    <div class="achievement-category-row">
      <button
        class="filter-button ${achievementFilter === 'all' ? 'active' : ''}"
        data-action="achievement-filter"
        data-filter="all"
      >Все</button>

      <button
        class="filter-button ${achievementFilter === 'unlocked' ? 'active' : ''}"
        data-action="achievement-filter"
        data-filter="unlocked"
      >Открытые</button>

      <button
        class="filter-button ${achievementFilter === 'locked' ? 'active' : ''}"
        data-action="achievement-filter"
        data-filter="locked"
      >Закрытые</button>
    </div>

    <div class="achievement-grid">
      ${list.map(a => {
        const isUnlocked = state.unlockedAchievements.includes(a.id);

        const title = a.secret && !isUnlocked ? '???' : a.title;
        const description = a.secret && !isUnlocked
          ? 'Секретное достижение. Условие неизвестно.'
          : a.description;

        return `
          <div class="achievement-card ${isUnlocked ? '' : 'locked'}">
            <div class="achievement-icon">${isUnlocked ? a.icon : '🔒'}</div>
            <strong>${escapeHTML(title)}</strong>
            <p>${escapeHTML(description)}</p>
            <small>
              ${isUnlocked ? 'ОТКРЫТО' : `НАГРАДА · ${a.xp} XP`}
            </small>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

/* ============================================================
   19. SETTINGS
   ============================================================ */

function renderSettings() {
  const content = $('#settingsContent');
  if (!content) return;

  content.innerHTML = `
    <div class="panel settings-group">
      <div class="settings-group-heading">
        <span class="eyebrow">ВНЕШНИЙ ВИД</span>
        <h2>Персонализация</h2>
      </div>

      <div class="setting-row">
        <span>
          <strong>Тема</strong>
          <small>Цветовая схема интерфейса</small>
        </span>
        <select data-action="change-theme">
          <option value="dark" ${state.settings.theme === 'dark' ? 'selected' : ''}>Тёмная</option>
          <option value="light" ${state.settings.theme === 'light' ? 'selected' : ''}>Светлая</option>
        </select>
      </div>

      <div class="setting-row">
        <span>
          <strong>Акцент</strong>
          <small>Цвет выделения элементов</small>
        </span>
        <select data-action="change-accent">
          <option value="graphite" ${state.settings.accent === 'graphite' ? 'selected' : ''}>Graphite</option>
          <option value="silver" ${state.settings.accent === 'silver' ? 'selected' : ''}>Silver</option>
          <option value="blue" ${state.settings.accent === 'blue' ? 'selected' : ''}>Dark Blue</option>
        </select>
      </div>

      <div class="setting-row">
        <span>
          <strong>Анимации</strong>
          <small>Плавные переходы интерфейса</small>
        </span>
        <input
          type="checkbox"
          data-action="toggle-animations"
          ${state.settings.animations ? 'checked' : ''}
        >
      </div>
    </div>

    <div class="panel settings-group">
      <div class="settings-group-heading">
        <span class="eyebrow">УВЕДОМЛЕНИЯ</span>
        <h2>Оповещения</h2>
      </div>

      <div class="setting-row">
        <span>
          <strong>Уведомления</strong>
          <small>Внутренние уведомления School OS</small>
        </span>
        <input
          type="checkbox"
          data-action="toggle-notifications"
          ${state.settings.notifications ? 'checked' : ''}
        >
      </div>
    </div>

    <div class="panel settings-group">
      <div class="settings-group-heading">
        <span class="eyebrow">ДАННЫЕ</span>
        <h2>Резервная копия</h2>
      </div>

      <p class="settings-description">
        Сохраняй резервную копию данных на устройство и восстанавливай её при необходимости.
      </p>

      <div class="settings-actions">
        <button class="outline-button" data-action="export-data">
          ↓ Экспортировать данные
        </button>

        <button class="outline-button" data-action="import-data">
          ↑ Импортировать данные
        </button>

        <input
          id="importFile"
          type="file"
          accept="application/json,.json"
          hidden
        >
      </div>
    </div>

    <div class="panel settings-group">
      <div class="settings-group-heading">
        <span class="eyebrow">ИНФОРМАЦИЯ</span>
        <h2>О приложении</h2>
      </div>

      <div class="setting-row">
        <span>
          <strong>School OS</strong>
          <small>Персональная школьная система</small>
        </span>
        <span class="subtle-label">${APP_VERSION}</span>
      </div>

      <div class="setting-row">
        <span>
          <strong>Хранение</strong>
          <small>Данные хранятся локально на устройстве</small>
        </span>
        <span class="success-text">Активно</span>
      </div>
    </div>

    <div class="panel settings-group danger-zone">
      <div class="settings-group-heading">
        <span class="eyebrow">ОПАСНАЯ ЗОНА</span>
        <h2>Сброс данных</h2>
      </div>

      <p class="settings-description">
        Полный сброс удалит оценки, задания, цели, события и настройки.
        Перед сбросом рекомендуется создать резервную копию.
      </p>

      <button class="danger-button" data-action="reset-data">
        Сбросить данные
      </button>
    </div>
  `;
}

function applySettings() {
  document.body.dataset.theme = state.settings.theme;
  document.body.dataset.accent = state.settings.accent;

  document.body.classList.toggle(
    'no-motion',
    !state.settings.animations
  );
}

/* ============================================================
   20. EXPORT AND IMPORT
   ============================================================ */

function exportData() {
  saveData();

  const payload = {
    app: 'School OS',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    data: state
  };

  const blob = new Blob(
    [JSON.stringify(payload, null, 2)],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `school-os-backup-${todayISO()}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  toast('Резервная копия создана', 'success');
}

function importData(file) {
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const incoming = parsed.data || parsed;

      if (!incoming || typeof incoming !== 'object') {
        throw new Error('Некорректный файл');
      }

      state = normalizeData(incoming);

      saveData();
      applySettings();
      renderAll();

      toast('Данные восстановлены', 'success');
    } catch (error) {
      console.error(error);
      toast('Не удалось импортировать файл', 'error');
    }
  };

  reader.readAsText(file);
}

function resetData() {
  state = createDefaultData();
  saveData();
  applySettings();
  closeModal();
  renderAll();
  toast('Данные сброшены');
}

/* ============================================================
   21. PROFILE EDITOR
   ============================================================ */

function openProfileEditor() {
  const p = state.profile;

  openModal('Редактировать профиль', `
    <form id="profileForm">
      <div class="form-group">
        <label>Имя</label>
        <input name="name" value="${escapeHTML(p.name)}" required>
      </div>

      <div class="form-group">
        <label>Фамилия</label>
        <input name="surname" value="${escapeHTML(p.surname)}">
      </div>

      <div class="form-group">
        <label>Класс</label>
        <select name="className">
          ${['5','6','7','8','9','10','11'].map(v => `
            <option value="${v}" ${p.className === v ? 'selected' : ''}>
              ${v} класс
            </option>
          `).join('')}
        </select>
      </div>

      <div class="form-group">
        <label>Учебный год</label>
        <input name="year" value="${escapeHTML(p.year)}">
      </div>

      <div class="form-group">
        <label>Специализация</label>
        <input
          name="specialization"
          value="${escapeHTML(p.specialization)}"
          placeholder="Необязательно"
        >
      </div>

      <div class="form-actions">
        <button class="primary-button" type="submit">Сохранить</button>
      </div>
    </form>
  `);
}

function saveProfile(form) {
  const data = new FormData(form);

  state.profile = {
    ...state.profile,
    name: String(data.get('name') || '').trim(),
    surname: String(data.get('surname') || '').trim(),
    className: String(data.get('className') || '8'),
    year: String(data.get('year') || '2026'),
    specialization: String(data.get('specialization') || '').trim()
  };

  saveData();
  closeModal();
  renderAll();

  toast('Профиль обновлён', 'success');
}

/* ============================================================
   22. EMPTY STATE
   ============================================================ */

function emptyState(title, description) {
  return `
    <div class="empty-state">
      <div class="empty-icon">◌</div>
      <strong>${escapeHTML(title)}</strong>
      <p>${escapeHTML(description)}</p>
    </div>
  `;
}

/* ============================================================
   23. EVENT DELEGATION
   ============================================================ */

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const action = button.dataset.action;

  switch (action) {
    case 'navigate':
      navigate(button.dataset.page);
      break;

    case 'open-menu':
      openSidebar();
      break;

    case 'close-menu':
      closeSidebar();
      break;

    case 'close-modal':
      closeModal();
      break;

    case 'open-notifications':
      openNotifications();
      break;

    case 'read-notifications':
      state.notifications.forEach(n => n.read = true);
      saveData();
      updateNotificationIndicator();
      closeModal();
      break;

    case 'select-date':
      selectDate(button.dataset.date);
      break;

    case 'schedule-edit':
    case 'open-schedule-editor':
      openScheduleEditor();
      break;

    case 'add-schedule-row':
      addScheduleRow();
      break;

    case 'remove-schedule-row':
      removeScheduleRow(Number(button.dataset.index));
      break;

    case 'save-schedule':
      saveSchedule();
      break;

    case 'reset-schedule-day':
      resetScheduleDay();
      break;

    case 'open-subject':
      openSubject(button.dataset.subject, button.dataset.date);
      break;

    case 'add-grade':
      openGradeForm();
      break;

    case 'add-grade-subject':
      openGradeForm(null, activeSubject || '');
      break;

    case 'edit-grade': {
      const grade = state.grades.find(g => g.id === button.dataset.id);
      if (grade) openGradeForm(grade);
      break;
    }

    case 'delete-grade':
      deleteGrade(button.dataset.id);
      break;

    case 'add-homework':
      openHomeworkForm();
      break;

    case 'add-homework-subject':
      openHomeworkForm(null, activeSubject || '');
      break;

    case 'edit-homework': {
      const homework = state.homework.find(h => h.id === button.dataset.id);
      if (homework) openHomeworkForm(homework);
      break;
    }

    case 'delete-homework':
      deleteHomework(button.dataset.id);
      break;

    case 'homework-filter':
      homeworkFilter = button.dataset.filter;
      renderHomework();
      break;

    case 'calendar-select':
      calendarDate = button.dataset.date;
      renderCalendar();
      break;

    case 'calendar-prev':
      changeCalendarMonth(-1);
      break;

    case 'calendar-next':
      changeCalendarMonth(1);
      break;

    case 'add-event':
      openEventForm();
      break;

    case 'delete-event':
      deleteEvent(button.dataset.id);
      break;

    case 'add-goal':
      openGoalForm();
      break;

    case 'edit-goal': {
      const goal = state.goals.find(g => g.id === button.dataset.id);
      if (goal) openGoalForm(goal);
      break;
    }

    case 'delete-goal':
      deleteGoal(button.dataset.id);
      break;

    case 'achievement-filter':
      achievementFilter = button.dataset.filter;
      renderAchievements();
      break;

    case 'edit-profile':
      openProfileEditor();
      break;

    case 'export-data':
      exportData();
      break;

    case 'import-data':
      $('#importFile')?.click();
      break;

    case 'reset-data':
      resetData();
      break;

    case 'close-sidebar':
      closeSidebar();
      break;

    case 'show-whats-new':
      openModal('Что нового?', `
        <div class="list-stack">
          <div class="list-row">
            <div class="list-row-main">
              <strong>School OS 3.5</strong>
              <small>Обновлённая система расписания и навигации.</small>
            </div>
          </div>
          <div class="list-row">
            <div class="list-row-main">
              <strong>Оценки и аналитика</strong>
              <small>История оценок, средний балл и статистика.</small>
            </div>
          </div>
          <div class="list-row">
            <div class="list-row-main">
              <strong>Система достижений</strong>
              <small>20 достижений и система опыта.</small>
            </div>
          </div>
          <div class="list-row">
            <div class="list-row-main">
              <strong>Резервные копии</strong>
              <small>Экспорт и восстановление данных.</small>
            </div>
          </div>
        </div>
      `);
      break;
  }
});

/* ============================================================
   24. INPUT EVENTS
   ============================================================ */

document.addEventListener('change', event => {
  const target = event.target;
  const action = target.dataset.action;

  if (action === 'toggle-homework') {
    toggleHomework(target.dataset.id, target.checked);
  }

  if (action === 'average-view') {
    state.settings.averageView = target.value;
    saveData();
    renderGrades();
  }

  if (action === 'change-theme') {
    state.settings.theme = target.value;
    applySettings();
    saveData();
  }

  if (action === 'change-accent') {
    state.settings.accent = target.value;
    applySettings();
    saveData();
  }

  if (action === 'toggle-animations') {
    state.settings.animations = target.checked;
    applySettings();
    saveData();
  }

  if (action === 'toggle-notifications') {
    state.settings.notifications = target.checked;
    saveData();
  }
});

document.addEventListener('submit', event => {
  event.preventDefault();

  switch (event.target.id) {
    case 'gradeForm':
      saveGrade(event.target);
      break;

    case 'homeworkForm':
      saveHomework(event.target);
      break;

    case 'eventForm':
      saveEvent(event.target);
      break;

    case 'goalForm':
      saveGoal(event.target);
      break;

    case 'profileForm':
      saveProfile(event.target);
      break;
  }
});

document.addEventListener('change', event => {
  if (event.target.id === 'importFile') {
    importData(event.target.files?.[0]);
    event.target.value = '';
  }
});

/* ============================================================
   25. KEYBOARD SUPPORT
   ============================================================ */

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeModal();
    closeSidebar();
  }

  if (
    event.key === 'Enter' &&
    event.target.classList.contains('schedule-editor-input')
  ) {
    event.preventDefault();
    addScheduleRow();
  }
});

/* ============================================================
   26. INITIALIZATION
   ============================================================ */

function renderAll() {
  applySettings();

  renderHome();
  renderGrades();
  renderAnalytics();
  renderHomework();
  renderCalendar();
  renderGoals();
  renderAchievements();
  renderProfile();
  renderSettings();

  calculateLevel();
  updateNotificationIndicator();
}

function bindStaticButtons() {
  $('#menuButton')?.addEventListener('click', openSidebar);
  $('#notificationButton')?.addEventListener('click', openNotifications);
  $('#avatarButton')?.addEventListener('click', () => navigate('profile'));

  $('#modalClose')?.addEventListener('click', closeModal);

  $('#modal')?.addEventListener('click', event => {
    if (event.target.id === 'modal') closeModal();
  });

  $('#sidebarBackdrop')?.addEventListener('click', closeSidebar);

  $('#editScheduleButton')?.addEventListener('click', openScheduleEditor);
  $('#profileEditButton')?.addEventListener('click', openProfileEditor);
}

function initNavigation() {
  $$('[data-page]').forEach(button => {
    button.addEventListener('click', () => {
      navigate(button.dataset.page);
    });
  });
}

function initApplication() {
  bindStaticButtons();
  initNavigation();

  if (!state.onboardingComplete) {
    state.onboardingComplete = true;
    saveData();
  }

  applySettings();
  renderAll();
  navigate('home');

  console.info(`School OS ${APP_VERSION} initialized`);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApplication);
} else {
  initApplication();
}

