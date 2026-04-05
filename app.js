/* ============================================
   POMODORO — FOCUS FLOW — App Logic
   ============================================ */

(() => {
  'use strict';

  // --- State ---
  const state = {
    mode: 'pomodoro', // pomodoro | shortBreak | longBreak
    isRunning: false,
    timeLeft: 25 * 60, // seconds
    totalTime: 25 * 60,
    currentSession: 1,
    interval: null,
    tasks: [],
    settings: {
      pomodoro: 25,
      shortBreak: 5,
      longBreak: 15,
      totalSessions: 4,
      autoStart: false,
      sound: true,
    },
  };

  // --- DOM Elements ---
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const els = {
    timerDisplay: $('#timer-display'),
    timerLabel: $('#timer-label'),
    startBtn: $('#start-btn'),
    resetBtn: $('#reset-btn'),
    skipBtn: $('#skip-btn'),
    playIcon: $('.play-icon'),
    pauseIcon: $('.pause-icon'),
    ringProgress: $('.ring-progress'),
    sessionDots: $('#session-dots'),
    sessionInfo: $('#session-info'),
    settingsBtn: $('#settings-btn'),
    settingsModal: $('#settings-modal'),
    closeModal: $('#close-modal'),
    saveSettings: $('#save-settings'),
    taskInput: $('#task-input'),
    addTaskBtn: $('#add-task-btn'),
    taskList: $('#task-list'),
    tabs: $$('.tab'),
    tabIndicator: $('.tab-indicator'),
  };

  // --- Audio Context for notification sound ---
  function playNotificationSound() {
    if (!state.settings.sound) return;

    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();

      // Pleasant chime - two tones
      const playTone = (freq, startTime, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = ctx.currentTime;
      playTone(880, now, 0.3);
      playTone(1100, now + 0.15, 0.3);
      playTone(1320, now + 0.3, 0.5);

      // Close context after sounds finish
      setTimeout(() => ctx.close(), 1500);
    } catch (e) {
      console.warn('Audio not available:', e);
    }
  }

  // --- Timer Logic ---
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateDisplay() {
    els.timerDisplay.textContent = formatTime(state.timeLeft);
    document.title = `${formatTime(state.timeLeft)} — Pomodoro`;

    // Update ring progress
    const circumference = 2 * Math.PI * 145; // r=145
    const progress = state.timeLeft / state.totalTime;
    const offset = circumference * progress;
    els.ringProgress.style.strokeDashoffset = offset;
  }

  function startTimer() {
    if (state.isRunning) return;
    state.isRunning = true;

    els.playIcon.classList.add('hidden');
    els.pauseIcon.classList.remove('hidden');
    document.body.classList.add('timer-running');

    state.interval = setInterval(() => {
      state.timeLeft--;
      updateDisplay();

      if (state.timeLeft <= 0) {
        timerComplete();
      }
    }, 1000);
  }

  function pauseTimer() {
    state.isRunning = false;
    clearInterval(state.interval);

    els.playIcon.classList.remove('hidden');
    els.pauseIcon.classList.add('hidden');
    document.body.classList.remove('timer-running');
  }

  function resetTimer() {
    pauseTimer();
    state.timeLeft = state.totalTime;
    updateDisplay();
  }

  function timerComplete() {
    pauseTimer();
    playNotificationSound();

    // Notification
    if ('Notification' in window && Notification.permission === 'granted') {
      const messages = {
        pomodoro: '🎯 Focus session hoàn thành! Nghỉ ngơi thôi.',
        shortBreak: '☕ Hết giờ nghỉ! Quay lại tập trung nào.',
        longBreak: '🌟 Long break xong! Sẵn sàng cho vòng mới.',
      };
      new Notification('Pomodoro', { body: messages[state.mode] });
    }

    // Auto-advance
    if (state.mode === 'pomodoro') {
      // Mark session dot as completed
      updateSessionDots();
      state.currentSession++;

      if (state.currentSession > state.settings.totalSessions) {
        // All sessions done, long break
        state.currentSession = 1;
        switchMode('longBreak');
      } else {
        switchMode('shortBreak');
      }
    } else {
      // After break, switch to pomodoro
      switchMode('pomodoro');
    }

    if (state.settings.autoStart) {
      setTimeout(() => startTimer(), 500);
    }
  }

  function skipTimer() {
    pauseTimer();
    state.timeLeft = 0;
    timerComplete();
  }

  // --- Mode Switching ---
  function switchMode(mode) {
    state.mode = mode;
    pauseTimer();

    // Update body class
    document.body.className = `mode-${mode}`;

    // Set time
    const times = {
      pomodoro: state.settings.pomodoro * 60,
      shortBreak: state.settings.shortBreak * 60,
      longBreak: state.settings.longBreak * 60,
    };
    state.totalTime = times[mode];
    state.timeLeft = times[mode];

    // Update label
    const labels = {
      pomodoro: 'Tập trung',
      shortBreak: 'Nghỉ ngắn',
      longBreak: 'Nghỉ dài',
    };
    els.timerLabel.textContent = labels[mode];

    // Update tabs
    els.tabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.mode === mode);
    });
    updateTabIndicator();

    updateDisplay();
    updateSessionDots();
  }

  function updateTabIndicator() {
    const activeTab = $(`.tab[data-mode="${state.mode}"]`);
    if (activeTab && els.tabIndicator) {
      els.tabIndicator.style.width = `${activeTab.offsetWidth}px`;
      els.tabIndicator.style.left = `${activeTab.offsetLeft}px`;
    }
  }

  // --- Session Dots ---
  function updateSessionDots() {
    const container = els.sessionDots;
    container.innerHTML = '';

    for (let i = 1; i <= state.settings.totalSessions; i++) {
      const dot = document.createElement('span');
      dot.className = 'dot';
      if (i < state.currentSession) {
        dot.classList.add('completed');
      } else if (i === state.currentSession && state.mode === 'pomodoro') {
        dot.classList.add('active');
      }
      container.appendChild(dot);
    }

    els.sessionInfo.textContent = `Session ${Math.min(state.currentSession, state.settings.totalSessions)} / ${state.settings.totalSessions}`;
  }

  // --- Tasks ---
  function addTask(text) {
    if (!text.trim()) return;

    const task = {
      id: Date.now(),
      text: text.trim(),
      done: false,
    };

    state.tasks.push(task);
    renderTasks();
    saveTasks();
    els.taskInput.value = '';
  }

  function toggleTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (task) {
      task.done = !task.done;
      renderTasks();
      saveTasks();
    }
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    renderTasks();
    saveTasks();
  }

  function renderTasks() {
    els.taskList.innerHTML = '';

    state.tasks.forEach((task, index) => {
      const li = document.createElement('li');
      li.className = 'task-item';
      li.dataset.testid = 'task-item';
      li.style.animationDelay = `${index * 0.05}s`;
      li.innerHTML = `
        <button class="task-checkbox ${task.done ? 'checked' : ''}"
                data-id="${task.id}" data-testid="task-checkbox" aria-label="Toggle task"></button>
        <span class="task-text ${task.done ? 'done' : ''}" data-testid="task-text">${escapeHtml(task.text)}</span>
        <button class="task-delete" data-id="${task.id}" data-testid="task-delete" aria-label="Xóa task">✕</button>
      `;
      els.taskList.appendChild(li);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function saveTasks() {
    localStorage.setItem('pomodoro-tasks', JSON.stringify(state.tasks));
  }

  function loadTasks() {
    try {
      const saved = localStorage.getItem('pomodoro-tasks');
      if (saved) {
        state.tasks = JSON.parse(saved);
        renderTasks();
      }
    } catch (e) {
      console.warn('Failed to load tasks:', e);
    }
  }

  // --- Settings ---
  function openSettings() {
    els.settingsModal.classList.remove('hidden');
    $('#setting-pomodoro').value = state.settings.pomodoro;
    $('#setting-short').value = state.settings.shortBreak;
    $('#setting-long').value = state.settings.longBreak;
    $('#setting-sessions').value = state.settings.totalSessions;
    $('#setting-auto-start').checked = state.settings.autoStart;
    $('#setting-sound').checked = state.settings.sound;
  }

  function closeSettings() {
    els.settingsModal.classList.add('hidden');
  }

  function saveSettings() {
    state.settings.pomodoro = parseInt($('#setting-pomodoro').value) || 25;
    state.settings.shortBreak = parseInt($('#setting-short').value) || 5;
    state.settings.longBreak = parseInt($('#setting-long').value) || 15;
    state.settings.totalSessions = parseInt($('#setting-sessions').value) || 4;
    state.settings.autoStart = $('#setting-auto-start').checked;
    state.settings.sound = $('#setting-sound').checked;

    localStorage.setItem('pomodoro-settings', JSON.stringify(state.settings));

    // Reset timer with new settings
    switchMode(state.mode);
    closeSettings();
  }

  function loadSettings() {
    try {
      const saved = localStorage.getItem('pomodoro-settings');
      if (saved) {
        Object.assign(state.settings, JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to load settings:', e);
    }
  }

  // --- Event Listeners ---
  function initEvents() {
    // Start/Pause
    els.startBtn.addEventListener('click', () => {
      state.isRunning ? pauseTimer() : startTimer();
    });

    // Reset
    els.resetBtn.addEventListener('click', resetTimer);

    // Skip
    els.skipBtn.addEventListener('click', skipTimer);

    // Mode tabs
    els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        switchMode(tab.dataset.mode);
      });
    });

    // Settings
    els.settingsBtn.addEventListener('click', openSettings);
    els.closeModal.addEventListener('click', closeSettings);
    els.saveSettings.addEventListener('click', saveSettings);

    // Close modal on backdrop click
    els.settingsModal.addEventListener('click', (e) => {
      if (e.target === els.settingsModal) closeSettings();
    });

    // Tasks
    els.addTaskBtn.addEventListener('click', () => addTask(els.taskInput.value));
    els.taskInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTask(els.taskInput.value);
    });

    els.taskList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-id]');
      if (!btn) return;
      const id = parseInt(btn.dataset.id);

      if (btn.classList.contains('task-checkbox')) {
        toggleTask(id);
      } else if (btn.classList.contains('task-delete')) {
        deleteTask(id);
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target.tagName === 'INPUT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        state.isRunning ? pauseTimer() : startTimer();
      } else if (e.code === 'KeyR') {
        resetTimer();
      } else if (e.code === 'KeyS') {
        skipTimer();
      } else if (e.code === 'Escape') {
        closeSettings();
      }
    });

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Tab indicator resize
    window.addEventListener('resize', updateTabIndicator);
  }

  // --- Init ---
  function init() {
    loadSettings();
    loadTasks();
    switchMode('pomodoro');
    initEvents();

    // Set initial tab indicator position after fonts load
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        updateTabIndicator();
      });
    });
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
