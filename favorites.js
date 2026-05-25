// BeatZone Favourites Module
const Favorites = (() => {
  const KEY = 'bz_favorites';

  function getAll() {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  }

  function isFavorite(songId) {
    return getAll().includes(songId);
  }

  function toggle(songId) {
    const favs = getAll();
    const idx = favs.indexOf(songId);
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.unshift(songId);
    }
    localStorage.setItem(KEY, JSON.stringify(favs));
    updateFavButton(songId);
    return idx < 0; // true = added
  }

  function updateFavButton(songId) {
    const btn = document.getElementById('fav-btn');
    if (btn) {
      btn.classList.toggle('active', isFavorite(songId));
      btn.innerHTML = isFavorite(songId) ? '❤️' : '🤍';
    }
    // Update all song cards
    document.querySelectorAll(`[data-song-id="${songId}"] .fav-icon`).forEach(el => {
      el.textContent = isFavorite(songId) ? '❤️' : '🤍';
    });
  }

  function getFavoriteSongs() {
    const favIds = getAll();
    return favIds.map(id => getSongById(id)).filter(Boolean);
  }

  function renderFavoritesView() {
    const container = document.getElementById('favorites-list');
    if (!container) return;
    const favSongs = getFavoriteSongs();
    if (favSongs.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🤍</div>
          <h3>No Favourites Yet</h3>
          <p>Tap the heart icon on any song to add it here</p>
        </div>`;
      return;
    }
    container.innerHTML = favSongs.map((song, i) => renderSongCard(song, i)).join('');
    attachSongCardListeners(container);
  }

  return { getAll, isFavorite, toggle, updateFavButton, getFavoriteSongs, renderFavoritesView };
})();
