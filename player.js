// BeatZone Music Player Module (Dual Playback: Direct IFrame + HTML5 Local Audio)
const Player = (() => {
  let localAudio = null;
  let currentSong = null;
  let currentIndex = 0;
  let queue = [...SONGS];
  let isPlaying = false;
  let isShuffle = false;
  let repeatMode = 0; // 0=none, 1=all, 2=one
  let progressInterval = null;
  let playTimer = null;
  let simulatedSeconds = 0;
  let mockDurationSeconds = 240; // Default fallback duration 4 mins

  function initAudio() {
    if (!localAudio) {
      localAudio = document.getElementById('local-audio');
      if (!localAudio) {
        localAudio = document.createElement('audio');
        localAudio.id = 'local-audio';
        document.body.appendChild(localAudio);
      }

      localAudio.addEventListener('play', () => {
        isPlaying = true;
        updatePlayPauseBtn();
        startProgress();
      });
      localAudio.addEventListener('pause', () => {
        isPlaying = false;
        updatePlayPauseBtn();
        stopProgress();
      });
      localAudio.addEventListener('ended', () => {
        SleepTimer.onEndOfSong();
        if (!SleepTimer.isActive()) {
          handleSongEnd();
        }
      });
    }
  }

  function handleSongEnd() {
    if (repeatMode === 2) { playAt(currentIndex); }
    else if (repeatMode === 1 || currentIndex < queue.length - 1) { next(); }
    else { isPlaying = false; updatePlayPauseBtn(); }
  }

  function playSong(song) {
    currentSong = song;
    currentIndex = queue.findIndex(s => s.id === song.id);
    if (currentIndex < 0) { queue.unshift(song); currentIndex = 0; }

    initAudio();

    const iframe = document.getElementById('main-yt-iframe');
    const art = document.getElementById('album-art-img');

    stopSimulatedProgress();

    if (song.audioUrl) {
      // Play Offline Local MP3
      const unmuteOverlay = document.getElementById('yt-unmute-overlay');
      if (unmuteOverlay) unmuteOverlay.classList.remove('active');

      if (iframe) {
        iframe.src = "";
        iframe.classList.remove('active');
      }
      if (art) art.style.display = "block";

      localAudio.src = song.audioUrl;
      localAudio.play()
        .then(() => {
          isPlaying = true;
          updateNowPlayingUI();
          updatePlayPauseBtn();
          Favorites.updateFavButton(song.id);
        })
        .catch(err => {
          console.warn('[BeatZone] Local play blocked, user tap required:', err);
          isPlaying = false;
          updateNowPlayingUI();
          updatePlayPauseBtn();
        });
    } else {
      // Play Online YouTube link directly using iframe embeds!
      // Switched domain to youtube-nocookie.com to fix Error 153 configuration errors in sandboxed contexts
      if (localAudio) { localAudio.pause(); }

      // Show the sleek Unmute Overlay since browsers block unmuted autoplay on mobile
      const unmuteOverlay = document.getElementById('yt-unmute-overlay');
      if (unmuteOverlay) unmuteOverlay.classList.add('active');

      if (iframe) {
        iframe.classList.add('active');
        // Load muted (mute=1) to guarantee mobile webview/browser autoplay buffers and runs immediately!
        iframe.src = `https://www.youtube-nocookie.com/embed/${song.youtubeId}?autoplay=1&mute=1&playsinline=1&enablejsapi=1&rel=0&volume=100`;
        
        // ─── 🚀 ADVANCED UNMUTE fallbacks to bypass aggressive mobile browsers policies ───
        let unmuteTries = 0;
        const unmuteInterval = setInterval(() => {
          if (iframe && iframe.contentWindow) {
            try {
              iframe.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
              iframe.contentWindow.postMessage('{"event":"command","func":"setVolume","args":[100]}', '*');
              iframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
            } catch(e) {}
          }
          unmuteTries++;
          if (unmuteTries > 6) clearInterval(unmuteInterval);
        }, 800);
      }
      if (art) art.style.display = "none";

      isPlaying = true;
      updateNowPlayingUI();
      updatePlayPauseBtn();
      Favorites.updateFavButton(song.id);

      const parts = (song.duration || '4:00').split(':');
      mockDurationSeconds = (parseInt(parts[0]) * 60) + (parseInt(parts[1] || 0)) || 240;
      simulatedSeconds = 0;
      startSimulatedProgress();
    }

    const bar = document.getElementById('mini-player');
    if (bar) bar.classList.add('visible');

    renderPlaylistView();
  }

  function playAt(index) {
    if (index >= 0 && index < queue.length) {
      playSong(queue[index]);
    }
  }

  function play() {
    isPlaying = true;
    updatePlayPauseBtn();

    if (currentSong && currentSong.audioUrl) {
      if (localAudio) localAudio.play();
    } else {
      const iframe = document.getElementById('main-yt-iframe');
      if (iframe) {
        iframe.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
        iframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
      }
      startSimulatedProgress();
    }
  }

  function pause() {
    isPlaying = false;
    updatePlayPauseBtn();

    if (currentSong && currentSong.audioUrl) {
      if (localAudio) localAudio.pause();
    } else {
      const iframe = document.getElementById('main-yt-iframe');
      if (iframe) {
        iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
      }
      stopSimulatedProgress();
    }
  }

  function togglePlay() {
    isPlaying ? pause() : play();
  }

  function next() {
    let idx = currentIndex + 1;
    if (isShuffle) { idx = Math.floor(Math.random() * queue.length); }
    if (idx >= queue.length) idx = 0;
    playAt(idx);
  }

  function prev() {
    let idx = currentIndex - 1;
    if (idx < 0) idx = queue.length - 1;
    playAt(idx);
  }

  function toggleShuffle() {
    isShuffle = !isShuffle;
    const btn = document.getElementById('shuffle-btn');
    if (btn) btn.classList.toggle('active', isShuffle);
  }

  function toggleRepeat() {
    repeatMode = (repeatMode + 1) % 3;
    const btn = document.getElementById('repeat-btn');
    if (btn) {
      btn.textContent = repeatMode === 0 ? '🔁' : repeatMode === 1 ? '🔁' : '🔂';
      btn.classList.toggle('active', repeatMode > 0);
      btn.title = ['No repeat', 'Repeat all', 'Repeat one'][repeatMode];
    }
  }

  function seek(percent) {
    if (currentSong && currentSong.audioUrl) {
      if (localAudio && localAudio.duration) {
        localAudio.currentTime = localAudio.duration * percent / 100;
      }
    } else {
      simulatedSeconds = Math.floor(mockDurationSeconds * percent / 100);
      updateProgress();
      const iframe = document.getElementById('main-yt-iframe');
      if (iframe) {
        iframe.contentWindow.postMessage(`{"event":"command","func":"seekTo","args":[${simulatedSeconds}, true]}`, '*');
      }
    }
  }

  function setVolume(v) {
    if (localAudio) { localAudio.volume = v / 100; }
    const iframe = document.getElementById('main-yt-iframe');
    if (iframe) {
      iframe.contentWindow.postMessage(`{"event":"command","func":"setVolume","args":[${v}]}`, '*');
    }
  }

  function startProgress() {
    stopProgress();
    progressInterval = setInterval(updateProgress, 500);
  }

  function stopProgress() {
    if (progressInterval) { clearInterval(progressInterval); progressInterval = null; }
  }

  function startSimulatedProgress() {
    stopSimulatedProgress();
    playTimer = setInterval(() => {
      if (isPlaying) {
        simulatedSeconds++;
        updateProgress();
        if (simulatedSeconds >= mockDurationSeconds) {
          stopSimulatedProgress();
          SleepTimer.onEndOfSong();
          if (!SleepTimer.isActive()) {
            handleSongEnd();
          }
        }
      }
    }, 1000);
  }

  function stopSimulatedProgress() {
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
  }

  function updateProgress() {
    let cur = 0;
    let dur = 1;

    if (currentSong && currentSong.audioUrl) {
      if (localAudio) {
        cur = localAudio.currentTime || 0;
        dur = localAudio.duration || 1;
      }
    } else {
      cur = simulatedSeconds;
      dur = mockDurationSeconds;
    }

    const pct = (cur / dur) * 100;

    const bar = document.getElementById('progress-fill');
    if (bar) bar.style.width = pct + '%';

    const thumb = document.getElementById('progress-thumb');
    if (thumb) thumb.style.left = pct + '%';

    const curEl = document.getElementById('current-time');
    if (curEl) curEl.textContent = formatTime(cur);

    const durEl = document.getElementById('total-time');
    if (durEl) {
      if (currentSong && currentSong.audioUrl && dur === 1) {
        durEl.textContent = currentSong.duration || '00:00';
      } else {
        durEl.textContent = formatTime(dur);
      }
    }

    const miniBar = document.getElementById('mini-progress-fill');
    if (miniBar) miniBar.style.width = pct + '%';
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function updatePlayPauseBtn() {
    const btn = document.getElementById('play-pause-btn');
    const miniBtn = document.getElementById('mini-play-pause');
    if (btn) btn.innerHTML = isPlaying ? '⏸' : '▶';
    if (miniBtn) miniBtn.innerHTML = isPlaying ? '⏸' : '▶';

    const art = document.getElementById('album-art-img');
    if (art) art.classList.toggle('spinning', isPlaying);
  }

  function updateNowPlayingUI() {
    if (!currentSong) return;
    setEl('song-title', currentSong.title);
    setEl('song-artist', currentSong.artist);
    setEl('song-language-badge', currentSong.language);
    setEl('mini-song-title', currentSong.title);
    setEl('mini-song-artist', currentSong.artist);

    const art = document.getElementById('album-art-img');
    if (art) { art.src = currentSong.thumbnail; art.alt = currentSong.title; }

    const miniArt = document.getElementById('mini-album-art');
    if (miniArt) { miniArt.src = currentSong.thumbnail; }

    Favorites.updateFavButton(currentSong.id);
    document.title = `▶ ${currentSong.title} — BeatZone`;
  }

  function setEl(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }

  function renderPlaylistView() {
    const container = document.getElementById('playlist-list');
    if (!container) return;
    container.innerHTML = queue.map((song, i) => `
      <div class="playlist-item ${i === currentIndex ? 'active' : ''}" data-index="${i}" onclick="Player.playAt(${i})">
        <div class="playlist-item-thumb">
          <img src="${song.thumbnail}" alt="${song.title}" loading="lazy">
          ${i === currentIndex ? '<div class="playing-indicator"><span></span><span></span><span></span></div>' : ''}
        </div>
        <div class="playlist-item-info">
          <div class="playlist-item-title">${song.title}</div>
          <div class="playlist-item-artist">${song.artist} · ${song.language}</div>
        </div>
        <div class="playlist-item-duration">${song.duration}</div>
      </div>
    `).join('');
  }

  function setQueue(songs, startIndex = 0) {
    queue = [...songs];
    playAt(startIndex);
  }

  function getCurrentSong() { return currentSong; }
  function getQueue() { return queue; }
  function getIsPlaying() { return isPlaying; }

  return { initYT: () => {}, playSong, playAt, play, pause, togglePlay, next, prev, toggleShuffle, toggleRepeat, seek, setVolume, renderPlaylistView, setQueue, getCurrentSong, getQueue, getIsPlaying, updateNowPlayingUI };
})();

window.Player = Player;
