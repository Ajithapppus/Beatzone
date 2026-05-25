// BeatZone Sleep Timer Module
const SleepTimer = (() => {
  let timerInterval = null;
  let remainingSeconds = 0;
  let isActive = false;

  const OPTIONS = [
    { label: '15 min', seconds: 900 },
    { label: '30 min', seconds: 1800 },
    { label: '45 min', seconds: 2700 },
    { label: '60 min', seconds: 3600 },
    { label: 'End of Song', seconds: -1 },
  ];

  function start(seconds) {
    clearTimer();
    isActive = true;
    remainingSeconds = seconds;

    if (seconds === -1) {
      // End of current song — handled by player
      updateDisplay('End of song');
      showTimerToast('⏰ Timer set: stops after current song');
      return;
    }

    updateDisplay(formatTime(remainingSeconds));
    showTimerToast(`⏰ Sleep timer: ${formatTime(remainingSeconds)}`);

    timerInterval = setInterval(() => {
      remainingSeconds--;
      updateDisplay(formatTime(remainingSeconds));
      if (remainingSeconds <= 0) {
        stopMusic();
        clearTimer();
        showTimerToast('😴 Sleep timer ended. Good night!');
      }
    }, 1000);
  }

  function stopMusic() {
    if (window.Player) Player.pause();
    isActive = false;
  }

  function clearTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    isActive = false;
    remainingSeconds = 0;
    updateDisplay('');
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateDisplay(text) {
    const el = document.getElementById('sleep-timer-display');
    if (el) {
      el.textContent = text;
      el.style.display = text ? 'block' : 'none';
    }
    const badge = document.getElementById('sleep-timer-badge');
    if (badge) { badge.textContent = text; badge.style.display = text ? 'inline-block' : 'none'; }
  }

  function showTimerToast(msg) {
    const t = document.getElementById('toast');
    if (t) {
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 3000);
    }
  }

  function renderOptions() {
    return OPTIONS.map(opt => `
      <button class="timer-option-btn" data-seconds="${opt.seconds}">
        ${opt.label}
      </button>
    `).join('');
  }

  function onEndOfSong() {
    if (isActive && remainingSeconds === -1) {
      stopMusic();
      clearTimer();
      showTimerToast('😴 Sleep timer ended. Good night!');
    }
  }

  return { start, clearTimer, isActive: () => isActive, renderOptions, onEndOfSong, OPTIONS };
})();
