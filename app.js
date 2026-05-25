// BeatZone App Controller

// Global State for Custom Songs (if not already defined globally)
if (typeof CUSTOM_KEY === 'undefined') {
  window.CUSTOM_KEY = 'bz_custom_songs';
}
if (typeof customSongs === 'undefined') {
  window.customSongs = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]');
}

const App = (() => {
  let currentView = 'login';
  const views = ['login', 'home', 'player', 'playlist', 'search', 'favorites', 'settings'];

  function init() {
    setupEventListeners();

    if (Auth.isLoggedIn()) {
      showView('home');
    } else {
      showView('login');
    }

    if (window.location.protocol === 'file:') {
      showFileProtocolWarning();
    }

    // Initialize Background Play default state if empty
    if (localStorage.getItem('bz_background_play') === null) {
      localStorage.setItem('bz_background_play', 'false');
    }

    // Page Visibility background playback control listener
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        const bgPlay = localStorage.getItem('bz_background_play') === 'true';
        if (!bgPlay) {
          if (window.Player && Player.getIsPlaying()) {
            Player.pause();
            showToast('⏸ Minimized: Song paused');
          }
        }
      }
    });
  }

  function showFileProtocolWarning() {
    const warnDiv = document.createElement('div');
    warnDiv.id = 'file-protocol-warning';
    warnDiv.style.cssText = `
      position: fixed; inset: 0; z-index: 10000;
      background: rgba(10, 0, 0, 0.96);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 30px 24px; text-align: center; font-family: sans-serif;
    `;
    warnDiv.innerHTML = `
      <div style="font-size: 4.5rem; margin-bottom: 24px; animation: pulseGlow 1.2s ease-in-out infinite alternate;">🚫</div>
      <h2 style="font-size: 1.8rem; font-weight: 800; color: #fff; margin-bottom: 16px; font-family: Outfit, sans-serif; text-transform: uppercase; letter-spacing: 1px;">
        BeatZone Launcher Required
      </h2>
      <p style="font-size: 0.95rem; color: #aaa; max-width: 460px; line-height: 1.6; margin-bottom: 32px; font-family: Outfit, sans-serif;">
        You opened BeatZone directly as a local file (<span style="color:#e50914; font-family:monospace; background:rgba(255,255,255,0.06); padding:2px 6px; border-radius:4px;">file:///</span>). 
        Modern browser security policies strictly block YouTube streams on local files, resulting in <strong>Error 153</strong>.
      </p>
      <div style="background: rgba(229, 9, 20, 0.1); border: 1px dashed #e50914; border-radius: 12px; padding: 20px; max-width: 440px; margin-bottom: 32px; text-align: left; font-family: Outfit, sans-serif;">
        <h4 style="color: #fff; margin-bottom: 8px; font-size: 1rem; font-weight: 700;">💡 How to run BeatZone normally:</h4>
        <ol style="color: #ccc; font-size: 0.88rem; padding-left: 20px; line-height: 1.6;">
          <li>Go to the BeatZone folder: <strong style="color: #fff; font-family: monospace;">d:\\Music app</strong></li>
          <li>Double-click the file named <strong style="color: #e50914; font-family: monospace;">Double-Click to Play.bat</strong></li>
          <li>This will instantly launch a secure local server and open your browser automatically!</li>
        </ol>
      </div>
      <button onclick="document.getElementById('file-protocol-warning').remove()" 
              style="background: #222; border: 1px solid rgba(255,255,255,0.15); color: #888; font-size: 0.8rem; font-weight: 600; padding: 12px 28px; border-radius: 30px; cursor: pointer; text-transform: uppercase; letter-spacing: 1px; transition: 0.25s;"
              onmouseover="this.style.borderColor='rgba(255,255,255,0.3)'; this.style.color='#fff'"
              onmouseout="this.style.borderColor='rgba(255,255,255,0.15)'; this.style.color='#888'">
        Close & Preview Anyway
      </button>
    `;
    document.body.appendChild(warnDiv);
  }

  function showView(viewName) {
    views.forEach(v => {
      const el = document.getElementById(`view-${v}`);
      if (el) el.classList.remove('active');
    });

    const target = document.getElementById(`view-${viewName}`);
    if (target) {
      target.classList.add('active');
      currentView = viewName;
    }

    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    const bottomNav = document.getElementById('bottom-nav');
    if (bottomNav) {
      bottomNav.style.display = (viewName === 'login') ? 'none' : 'flex';
    }

    if (viewName === 'home') renderHome();
    if (viewName === 'favorites') Favorites.renderFavoritesView();
    if (viewName === 'playlist') Player.renderPlaylistView();
    if (viewName === 'search') document.getElementById('search-input')?.focus();
    if (viewName === 'settings') renderSettings();

    target?.scrollTo(0, 0);
  }

  function renderHome() {
    renderFeatured();
    renderCustomSongsShelf();
    renderLanguageSection('Hindi', '🎵');
    renderLanguageSection('English', '🎸');
    renderLanguageSection('Tamil', '🥁');
    renderLanguageSection('Malayalam', '🎤');
  }

  function renderFeatured() {
    const container = document.getElementById('featured-songs');
    if (!container) return;
    const featured = [SONGS[0], SONGS[1], SONGS[2], SONGS[3]].filter(Boolean);
    container.innerHTML = featured.map(song => `
      <div class="featured-card" onclick="Player.playSong(getSongById('${song.id}')); App.showView('player')">
        <img src="${song.thumbnail}" alt="${song.title}" loading="lazy">
        <div class="featured-overlay">
          <div class="featured-lang">${song.language}</div>
          <div class="featured-title">${song.title}</div>
          <div class="featured-artist">${song.artist}</div>
        </div>
        <div class="featured-play">▶</div>
      </div>
    `).join('');
  }

  function renderCustomSongsShelf() {
    const container = document.getElementById('songs-custom');
    const section = document.getElementById('custom-songs-section');
    if (!container || !section) return;

    if (customSongs.length === 0) {
      section.style.display = 'none';
      return;
    }

    section.style.display = 'block';
    container.innerHTML = customSongs.map(song => renderSongCard(song)).join('');
    attachSongCardListeners(container);
  }

  function renderLanguageSection(lang, icon) {
    const containerId = `songs-${lang.toLowerCase()}`;
    const container = document.getElementById(containerId);
    if (!container) return;

    const songs = getSongsByLanguage(lang);
    container.innerHTML = songs.map(song => renderSongCard(song)).join('');
    attachSongCardListeners(container);
  }

  function setupEventListeners() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        if (view === 'player' && !Player.getCurrentSong()) return;
        showView(view);
      });
    });

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const results = searchSongs(e.target.value);
        renderSearchResults(results);
      });
    }

    document.getElementById('login-email-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('email-input')?.value;
      const pass = document.getElementById('pass-input')?.value;
      Auth.loginWithEmail(email, pass);
    });

    document.getElementById('send-otp-btn')?.addEventListener('click', () => {
      const mobile = document.getElementById('mobile-input')?.value;
      if (Auth.sendOTP(mobile)) {
        document.getElementById('otp-section')?.classList.remove('hidden');
      }
    });

    document.getElementById('verify-otp-btn')?.addEventListener('click', () => {
      const mobile = document.getElementById('mobile-input')?.value;
      const otp = document.getElementById('otp-input')?.value;
      Auth.verifyOTP(mobile, otp);
    });

    document.getElementById('play-pause-btn')?.addEventListener('click', () => Player.togglePlay());
    document.getElementById('next-btn')?.addEventListener('click', () => Player.next());
    document.getElementById('prev-btn')?.addEventListener('click', () => Player.prev());
    document.getElementById('shuffle-btn')?.addEventListener('click', () => Player.toggleShuffle());
    document.getElementById('repeat-btn')?.addEventListener('click', () => Player.toggleRepeat());
    document.getElementById('mini-play-pause')?.addEventListener('click', (e) => { e.stopPropagation(); Player.togglePlay(); });
    document.getElementById('mini-player')?.addEventListener('click', () => showView('player'));

    document.getElementById('fav-btn')?.addEventListener('click', () => {
      const song = Player.getCurrentSong();
      if (song) {
        const added = Favorites.toggle(song.id);
        showToast(added ? '❤️ Added to Favourites' : '💔 Removed from Favourites');
      }
    });

    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
      progressBar.addEventListener('click', (e) => {
        const rect = progressBar.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        Player.seek(pct);
      });
    }

    const volSlider = document.getElementById('volume-slider');
    if (volSlider) {
      volSlider.addEventListener('input', (e) => Player.setVolume(parseInt(e.target.value)));
    }

    document.querySelectorAll('.timer-option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const seconds = parseInt(btn.dataset.seconds);
        SleepTimer.start(seconds);
        document.querySelectorAll('.timer-option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    document.getElementById('cancel-timer-btn')?.addEventListener('click', () => {
      SleepTimer.clearTimer();
      document.querySelectorAll('.timer-option-btn').forEach(b => b.classList.remove('selected'));
    });

    document.querySelectorAll('.back-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.target || 'home';
        showView(target);
      });
    });

    document.getElementById('google-login-btn')?.addEventListener('click', () => Auth.loginWithGoogle());
    document.getElementById('fb-login-btn')?.addEventListener('click', () => Auth.loginWithFacebook());
    document.getElementById('logout-btn')?.addEventListener('click', () => Auth.logout());
    document.getElementById('playlist-btn')?.addEventListener('click', () => showView('playlist'));

    document.querySelectorAll('.login-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.login-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`panel-${tab.dataset.tab}`)?.classList.add('active');
        document.getElementById('login-error') && (document.getElementById('login-error').style.display = 'none');
      });
    });

    // YouTube Modal controls
    const ytModal = document.getElementById('modal-yt-link');

    document.getElementById('action-yt-music')?.addEventListener('click', () => {
      ytModal.classList.add('active');
      document.getElementById('yt-url-input')?.focus();
    });

    document.getElementById('close-yt-modal')?.addEventListener('click', () => {
      ytModal.classList.remove('active');
    });

    // Bulletproof parser to extract Video ID from ALL YouTube patterns
    function extractYouTubeId(url) {
      url = url.trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
        return url;
      }
      try {
        const regExp = /^.*(?:(?:youtu\.be\/|v\/|vi\/|u\/\w\/|embed\/|shorts\/)|(?:(?:watch)?\?vi?=|&vi?=))([^#\&\?]*).*/;
        const match = url.match(regExp);
        if (match && match[1] && match[1].length === 11) {
          return match[1];
        }
        const urlObj = new URL(url);
        if (urlObj.searchParams.has('v')) {
          return urlObj.searchParams.get('v');
        }
      } catch(e) {}
      
      const parts = url.split(/[\/\?]/);
      for (let part of parts) {
        if (/^[a-zA-Z0-9_-]{11}$/.test(part)) {
          return part;
        }
      }
      return null;
    }

    document.getElementById('yt-link-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const urlInput = document.getElementById('yt-url-input');
      const urlValue = urlInput.value.trim();
      const videoId = extractYouTubeId(urlValue);

      if (!videoId || videoId.length !== 11) {
        alert('❌ Paste a valid YouTube URL or Video ID');
        return;
      }

      const songId = 'yt_' + Date.now();
      const fallbackTitle = 'Custom Song ' + (customSongs.length + 1);
      const artistName = 'YouTube Music';
      const songLanguage = 'English'; // fallback

      const newSong = {
        id: songId,
        title: fallbackTitle,
        artist: artistName,
        language: songLanguage,
        genre: 'Custom Stream',
        youtubeId: videoId,
        thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
        duration: '4:00'
      };

      SONGS.unshift(newSong);
      customSongs.unshift(newSong);
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(customSongs));

      ytModal.classList.remove('active');
      document.getElementById('yt-url-input').value = ''; // Reset input safely

      renderHome();
      Player.playSong(newSong);
      showView('player');

      showToast('🔗 Loading song details...');

      // Dynamic Title & Artist fetching using noembed (free, public, no-key API)
      fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.title) {
            let title = data.title;
            let artist = data.author_name || 'YouTube Music';
            
            if (title.includes(' - ')) {
              const parts = title.split(' - ');
              artist = parts[0].trim();
              title = parts.slice(1).join(' - ').trim();
            } else if (title.includes(' | ')) {
              const parts = title.split(' | ');
              title = parts[0].trim();
              artist = parts[1].trim();
            }

            newSong.title = title;
            newSong.artist = artist;

            const sIdx = SONGS.findIndex(s => s.id === songId);
            if (sIdx >= 0) SONGS[sIdx] = newSong;

            const cIdx = customSongs.findIndex(s => s.id === songId);
            if (cIdx >= 0) {
              customSongs[cIdx] = newSong;
              localStorage.setItem(CUSTOM_KEY, JSON.stringify(customSongs));
            }

            renderHome();

            if (Player.getCurrentSong()?.id === songId) {
              Player.updateNowPlayingUI();
            }
            showToast('✨ Resolved: ' + title);
          }
        })
        .catch(err => {
          console.warn('[BeatZone] Dynamic title fetch failed, keeping fallback:', err);
        });
    });

    document.getElementById('redeem-code-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('redeem-input');
      const val = input.value.trim();
      if (!val.startsWith('bz_')) {
        alert('❌ Invalid share code format! It should start with bz_');
        return;
      }
      try {
        const base64Data = val.substring(3);
        const decoded = JSON.parse(decodeURIComponent(escape(atob(base64Data))));
        
        if (!decoded.title || !decoded.artist || !decoded.youtubeId) {
          throw new Error('Missing fields');
        }

        const songId = 'yt_' + Date.now();
        const newSong = {
          id: songId,
          title: decoded.title,
          artist: decoded.artist,
          language: decoded.language || 'English',
          genre: decoded.genre || 'Custom Share',
          youtubeId: decoded.youtubeId,
          thumbnail: `https://img.youtube.com/vi/${decoded.youtubeId}/mqdefault.jpg`,
          duration: decoded.duration || '4:00'
        };

        SONGS.unshift(newSong);
        customSongs.unshift(newSong);
        localStorage.setItem(CUSTOM_KEY, JSON.stringify(customSongs));

        const ytModal = document.getElementById('modal-yt-link');
        if (ytModal) ytModal.classList.remove('active');
        input.value = ''; // Clear input

        renderHome();
        Player.playSong(newSong);
        showView('player');
        showToast('🎉 Song Redeemed: ' + decoded.title);
      } catch (err) {
        alert('❌ Error decoding share code! Please make sure you copied the entire code.');
        console.error(err);
      }
    });

    // Unmute Overlay handler
    const unmuteOverlay = document.getElementById('yt-unmute-overlay');
    unmuteOverlay?.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent duplicate triggers
      const iframe = document.getElementById('main-yt-iframe');
      if (iframe) {
        try {
          iframe.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
          iframe.contentWindow.postMessage('{"event":"command","func":"setVolume","args":[100]}', '*');
          iframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
        } catch(err) {}
      }
      unmuteOverlay.classList.remove('active');
      showToast('🔊 Audio activated!');
    });

    // Global document interaction listener to automatically unmute active player
    const autoUnmute = () => {
      const iframe = document.getElementById('main-yt-iframe');
      if (iframe && iframe.classList.contains('active')) {
        try {
          iframe.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
          iframe.contentWindow.postMessage('{"event":"command","func":"setVolume","args":[100]}', '*');
        } catch(e) {}
      }
      const unmuteOverlay = document.getElementById('yt-unmute-overlay');
      if (unmuteOverlay && unmuteOverlay.classList.contains('active')) {
        unmuteOverlay.classList.remove('active');
        showToast('🔊 Audio activated!');
      }
    };
    document.addEventListener('click', autoUnmute);
    document.addEventListener('touchstart', autoUnmute, { passive: true });

    // Focus-tracking window blur listener to detect when they click inside the YouTube iframe
    window.addEventListener('blur', () => {
      setTimeout(() => {
        if (document.activeElement === document.getElementById('main-yt-iframe')) {
          const unmuteOverlay = document.getElementById('yt-unmute-overlay');
          if (unmuteOverlay && unmuteOverlay.classList.contains('active')) {
            unmuteOverlay.classList.remove('active');
            showToast('🔊 Audio activated!');
          }
        }
      }, 100);
    });
  }

  function renderSearchResults(songs) {
    const container = document.getElementById('search-results');
    if (!container) return;
    if (!songs || songs.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><h3>No songs found</h3><p>Try a different search term</p></div>`;
      return;
    }
    container.innerHTML = songs.map(song => renderSongCard(song)).join('');
    attachSongCardListeners(container);
  }

  function renderSettings() {
    const container = document.getElementById('timer-options');
    if (container) container.innerHTML = SleepTimer.renderOptions();
    document.querySelectorAll('.timer-option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const seconds = parseInt(btn.dataset.seconds);
        SleepTimer.start(seconds);
        document.querySelectorAll('.timer-option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    // Initialize Background Play Toggle Checkbox
    const bgPlayCheckbox = document.getElementById('setting-bg-play');
    if (bgPlayCheckbox) {
      const bgPlay = localStorage.getItem('bz_background_play') === 'true';
      bgPlayCheckbox.checked = bgPlay;
      
      // Remove older listener by replacing element if already bound, to prevent duplicate events
      const newCheckbox = bgPlayCheckbox.cloneNode(true);
      bgPlayCheckbox.parentNode.replaceChild(newCheckbox, bgPlayCheckbox);
      
      newCheckbox.addEventListener('change', (e) => {
        const isChecked = e.target.checked;
        localStorage.setItem('bz_background_play', isChecked.toString());
        showToast(isChecked ? '🔊 Background Playback Enabled' : '⏸ Background Playback Disabled');
        
        // Immediately pause or play current song to reflect the setting action
        if (window.Player && Player.getCurrentSong()) {
          if (isChecked) {
            Player.play();
          } else {
            Player.pause();
          }
        }
      });
    }

    const user = Auth.getCurrentUser();
    if (user) {
      setEl('settings-user-name', user.name);
      setEl('settings-user-email', user.email || user.mobile || '');
    }
  }

  function setEl(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    if (t) {
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 3000);
    }
  }

  return { init, showView, renderHome, renderSearchResults, showToast };
})();

// Global rendering and parsing helpers
function getSongById(id) {
  return SONGS.find(s => s.id === id);
}

function renderSongCard(song) {
  const isFav = Favorites.isFavorite(song.id);
  const isCustom = song.id.startsWith('yt_');
  const shareBtn = isCustom ? `<button class="share-song-btn" onclick="shareSong('${song.id}', event)" title="Share Song" style="position:absolute; top:8px; left:8px; background:rgba(0,0,0,0.7); border:none; color:#fff; border-radius:50%; width:28px; height:28px; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:0.75rem; transition:0.2s; z-index:10;" onmouseover="this.style.background='#e50914'" onmouseout="this.style.background='rgba(0,0,0,0.7)'">🔗</button>` : '';
  return `
    <div class="song-card" data-song-id="${song.id}">
      <div class="song-thumb">
        <img src="${song.thumbnail}" alt="${song.title}" loading="lazy">
        ${shareBtn}
        <div class="song-thumb-overlay" onclick="Player.playSong(getSongById('${song.id}')); App.showView('player')">
          <span class="play-icon">▶</span>
        </div>
      </div>
      <div class="song-info">
        <div class="song-name">${song.title}</div>
        <div class="song-meta">${song.artist} · ${song.duration}</div>
        <div class="song-lang-tag">${song.language}</div>
      </div>
      <button class="fav-icon" onclick="Favorites.toggle('${song.id}'); this.textContent = Favorites.isFavorite('${song.id}') ? '❤️' : '🤍'" title="${isFav ? 'Remove from' : 'Add to'} favourites">${isFav ? '❤️' : '🤍'}</button>
    </div>
  `;
}

function attachSongCardListeners(container) {
  container.querySelectorAll('.song-card').forEach(card => {
    const id = card.dataset.songId;
    card.addEventListener('click', (e) => {
      if (e.target.closest('.fav-icon') || e.target.closest('.share-song-btn')) return;
      Player.playSong(getSongById(id));
      App.showView('player');
    });
  });
}

function shareSong(songId, event) {
  if (event) event.stopPropagation();
  const song = getSongById(songId);
  if (!song) return;
  try {
    const shareData = {
      title: song.title,
      artist: song.artist,
      youtubeId: song.youtubeId,
      duration: song.duration,
      genre: song.genre || 'Custom Share'
    };
    const code = 'bz_' + btoa(unescape(encodeURIComponent(JSON.stringify(shareData))));
    navigator.clipboard.writeText(code).then(() => {
      App.showToast('📋 Share code copied! Send it to your friends!');
    }).catch(() => {
      alert('Here is your share code:\n\n' + code);
    });
  } catch (e) {
    console.error('Error generating share code:', e);
  }
}

window.shareSong = shareSong;
window.addEventListener('DOMContentLoaded', () => App.init());
