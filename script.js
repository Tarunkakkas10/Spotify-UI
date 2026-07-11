// ---------- Track data (royalty-free demo audio) ----------
// Each track has multiple sources; if one fails to load, the player
// automatically falls back to the next one.
// To use your OWN music: create a "songs" folder next to index.html and add
// files named song1.mp3 ... song8.mp3. Local files are tried as a fallback.
const tracks = [
  { title: 'Midnight Drive',  artist: 'The Wavelengths', cover: 'https://picsum.photos/seed/track1/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 'https://storage.googleapis.com/media-session/sintel/snow-fight.mp3', 'songs/song1.mp3'] },
  { title: 'Neon Skyline',    artist: 'Echo District',   cover: 'https://picsum.photos/seed/track2/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 'https://storage.googleapis.com/media-session/big-buck-bunny/prelude.mp3', 'songs/song2.mp3'] },
  { title: 'Golden Hour',     artist: 'Luna Fields',     cover: 'https://picsum.photos/seed/track3/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 'https://storage.googleapis.com/media-session/elephants-dream/the-wires.mp3', 'songs/song3.mp3'] },
  { title: 'Ocean Bloom',     artist: 'Coral & Keys',    cover: 'https://picsum.photos/seed/track4/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 'https://storage.googleapis.com/media-session/caminandes/original-score.mp3', 'songs/song4.mp3'] },
  { title: 'City Lights',     artist: 'Metro Pulse',     cover: 'https://picsum.photos/seed/track5/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 'https://storage.googleapis.com/media-session/sintel/snow-fight.mp3', 'songs/song5.mp3'] },
  { title: 'Starlit Path',    artist: 'Aurora Lane',     cover: 'https://picsum.photos/seed/track6/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 'https://storage.googleapis.com/media-session/big-buck-bunny/prelude.mp3', 'songs/song6.mp3'] },
  { title: 'Velvet Morning',  artist: 'Sofia Reyes Trio', cover: 'https://picsum.photos/seed/track7/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', 'https://storage.googleapis.com/media-session/elephants-dream/the-wires.mp3', 'songs/song7.mp3'] },
  { title: 'Electric Dreams', artist: 'Volt Society',    cover: 'https://picsum.photos/seed/track8/300', srcs: ['https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', 'https://storage.googleapis.com/media-session/caminandes/original-score.mp3', 'songs/song8.mp3'] }
];

const playlists = [
  { title: 'Daily Mix 1',   desc: 'The Wavelengths, Echo District and more', cover: 'https://picsum.photos/seed/mix1/300' },
  { title: 'Chill Vibes',   desc: 'Kick back with laid-back beats',          cover: 'https://picsum.photos/seed/mix2/300' },
  { title: 'Workout Boost', desc: 'High-energy tracks to keep you moving',   cover: 'https://picsum.photos/seed/mix3/300' },
  { title: 'Focus Flow',    desc: 'Instrumental music for deep work',        cover: 'https://picsum.photos/seed/mix4/300' }
];

const podcasts = [
  { title: 'Tech Talks Daily', desc: 'Conversations about technology',   cover: 'https://picsum.photos/seed/pod1/300' },
  { title: 'Mind & Motion',    desc: 'Wellness and productivity tips',   cover: 'https://picsum.photos/seed/pod2/300' },
  { title: 'History Uncovered', desc: 'Stories from the past',           cover: 'https://picsum.photos/seed/pod3/300' },
  { title: 'The Startup Hour', desc: 'Founders share their journeys',    cover: 'https://picsum.photos/seed/pod4/300' }
];

// ---------- Element references ----------
const $ = (id) => document.getElementById(id);
const audio = $('audio');
const playBtn = $('playBtn'), prevBtn = $('prevBtn'), nextBtn = $('nextBtn');
const shuffleBtn = $('shuffleBtn'), repeatBtn = $('repeatBtn');
const progressBar = $('progressBar'), volumeBar = $('volumeBar'), volumeIcon = $('volumeIcon');
const currentTimeEl = $('currentTime'), totalTimeEl = $('totalTime');
const currentTitle = $('currentTitle'), currentArtist = $('currentArtist'), currentCover = $('currentCover');
const likeBtn = $('likeBtn');
const trackGrid = $('trackGrid'), playlistGrid = $('playlistGrid'), podcastGrid = $('podcastGrid');
const greeting = $('greeting');
const searchWrap = $('searchWrap'), searchInput = $('searchInput');
const navHome = $('navHome'), navSearch = $('navSearch');
const backBtn = $('backBtn'), fwdBtn = $('fwdBtn');
const authModal = $('authModal'), authForm = $('authForm'), authTitle = $('authTitle');
const authName = $('authName'), authEmail = $('authEmail'), authPassword = $('authPassword');
const authError = $('authError'), authSubmit = $('authSubmit');
const switchAuth = $('switchAuth'), switchText = $('switchText'), modalClose = $('modalClose');
const loginBtn = $('loginBtn'), signupBtn = $('signupBtn'), logoutBtn = $('logoutBtn');
const authButtons = $('authButtons'), userChip = $('userChip');
const userAvatar = $('userAvatar'), userNameEl = $('userName');
const createPlaylistBtn = $('createPlaylistBtn'), libraryAddBtn = $('libraryAddBtn'), browsePodcastsBtn = $('browsePodcastsBtn');
const userPlaylistsEl = $('userPlaylists');
const toastEl = $('toast');

let currentIndex = -1;
let currentSrcIdx = 0;   // which fallback source is in use for the current track
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let authMode = 'login';  // 'login' | 'signup'
let toastTimer = null;

// ---------- Toast helper ----------
function showToast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.toggle('error', isError);
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3000);
}

// ---------- Greeting based on time of day ----------
const hour = new Date().getHours();
greeting.textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

// ---------- Render cards ----------
function renderTracks() {
  trackGrid.innerHTML = tracks.map((t, i) => `
    <div class="card" data-index="${i}">
      <img src="${t.cover}" alt="${t.title}" />
      <button class="hover-play"><i class="fa-solid fa-play"></i></button>
      <h4>${t.title}</h4>
      <p>${t.artist}</p>
    </div>`).join('');
}

function renderCards(grid, items) {
  grid.innerHTML = items.map(p => `
    <div class="card">
      <img src="${p.cover}" alt="${p.title}" />
      <button class="hover-play"><i class="fa-solid fa-play"></i></button>
      <h4>${p.title}</h4>
      <p>${p.desc}</p>
    </div>`).join('');
}

renderTracks();
renderCards(playlistGrid, playlists);
renderCards(podcastGrid, podcasts);

// ---------- Playback ----------
function loadTrack(index, srcIdx = 0) {
  currentIndex = (index + tracks.length) % tracks.length;
  currentSrcIdx = srcIdx;
  const t = tracks[currentIndex];
  audio.src = t.srcs[currentSrcIdx];
  audio.load();
  currentTitle.textContent = t.title;
  currentArtist.textContent = t.artist;
  currentCover.src = t.cover;
  updateCardHighlight();
}

function startPlayback() {
  const promise = audio.play();
  if (promise !== undefined) {
    promise.catch((err) => {
      // NotAllowedError = browser autoplay policy; other errors are handled by 'error' event
      if (err.name === 'NotAllowedError') {
        showToast('Click the play button to start playback', true);
      }
    });
  }
}

function playTrack(index) {
  if (index !== currentIndex) loadTrack(index);
  startPlayback();
}

function togglePlay() {
  if (currentIndex === -1) { playTrack(0); return; }
  audio.paused ? startPlayback() : audio.pause();
}

function nextTrack() {
  if (isShuffle) {
    let rand;
    do { rand = Math.floor(Math.random() * tracks.length); } while (rand === currentIndex && tracks.length > 1);
    playTrack(rand);
  } else {
    playTrack(currentIndex + 1);
  }
}

function prevTrack() {
  // Restart the song if more than 3 seconds in, like Spotify does
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
  } else {
    playTrack(currentIndex - 1);
  }
}

function updateCardHighlight() {
  document.querySelectorAll('#trackGrid .card').forEach(card => {
    const idx = Number(card.dataset.index);
    card.classList.toggle('playing', idx === currentIndex);
    const icon = card.querySelector('.hover-play i');
    icon.className = (idx === currentIndex && isPlaying) ? 'fa-solid fa-pause' : 'fa-solid fa-play';
  });
}

// If a source fails to load, automatically try the next fallback source
audio.addEventListener('error', () => {
  if (currentIndex === -1) return;
  const t = tracks[currentIndex];
  if (currentSrcIdx + 1 < t.srcs.length) {
    loadTrack(currentIndex, currentSrcIdx + 1);
    startPlayback();
  } else {
    showToast(`Couldn't load "${t.title}". Check your internet connection.`, true);
  }
});

// ---------- UI helpers ----------
function formatTime(sec) {
  if (!isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function setSliderFill(slider, percent) {
  slider.style.setProperty('--fill', `${percent}%`);
}

// ---------- Player event listeners ----------
playBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
  showToast(isShuffle ? 'Shuffle on' : 'Shuffle off');
});

repeatBtn.addEventListener('click', () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle('active', isRepeat);
  showToast(isRepeat ? 'Repeat on' : 'Repeat off');
});

likeBtn.addEventListener('click', () => {
  likeBtn.classList.toggle('liked');
  likeBtn.classList.toggle('fa-regular');
  likeBtn.classList.toggle('fa-solid');
  showToast(likeBtn.classList.contains('liked') ? 'Added to Liked Songs' : 'Removed from Liked Songs');
});

audio.addEventListener('play', () => {
  isPlaying = true;
  playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
  updateCardHighlight();
});

audio.addEventListener('pause', () => {
  isPlaying = false;
  playBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
  updateCardHighlight();
});

audio.addEventListener('timeupdate', () => {
  const percent = (audio.currentTime / audio.duration) * 100 || 0;
  progressBar.value = percent;
  setSliderFill(progressBar, percent);
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  totalTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  isRepeat ? (audio.currentTime = 0, startPlayback()) : nextTrack();
});

progressBar.addEventListener('input', () => {
  if (audio.duration) {
    audio.currentTime = (progressBar.value / 100) * audio.duration;
    setSliderFill(progressBar, progressBar.value);
  }
});

volumeBar.addEventListener('input', () => {
  audio.volume = volumeBar.value / 100;
  audio.muted = false;
  setSliderFill(volumeBar, volumeBar.value);
  volumeIcon.className = audio.volume === 0
    ? 'fa-solid fa-volume-xmark'
    : audio.volume < 0.5 ? 'fa-solid fa-volume-low' : 'fa-solid fa-volume-high';
});

volumeIcon.addEventListener('click', () => {
  audio.muted = !audio.muted;
  volumeIcon.className = audio.muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
});

// Click on a track card to play/pause it
trackGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  const idx = Number(card.dataset.index);
  (idx === currentIndex && isPlaying) ? audio.pause() : playTrack(idx);
});

// Playlist / podcast cards start playback from the first track
playlistGrid.addEventListener('click', (e) => {
  if (e.target.closest('.card')) playTrack(0);
});
podcastGrid.addEventListener('click', (e) => {
  if (e.target.closest('.card')) playTrack(Math.floor(Math.random() * tracks.length));
});

// Keyboard shortcut: spacebar toggles play/pause
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
    e.preventDefault();
    togglePlay();
  }
});

// ---------- Auth (login / sign up) ----------
function openAuthModal(mode) {
  authMode = mode;
  const isSignup = mode === 'signup';
  authTitle.textContent = isSignup ? 'Sign up for Musicify' : 'Log in to Musicify';
  authSubmit.textContent = isSignup ? 'Sign up' : 'Log in';
  switchText.textContent = isSignup ? 'Already have an account?' : "Don't have an account?";
  switchAuth.textContent = isSignup ? 'Log in' : 'Sign up';
  authName.classList.toggle('hidden', !isSignup);
  authError.classList.add('hidden');
  authModal.classList.remove('hidden');
  (isSignup ? authName : authEmail).focus();
}

function closeAuthModal() {
  authModal.classList.add('hidden');
  authForm.reset();
  authError.classList.add('hidden');
}

function setLoggedIn(user) {
  authButtons.classList.add('hidden');
  userChip.classList.remove('hidden');
  userNameEl.textContent = user.name;
  userAvatar.textContent = user.name.charAt(0).toUpperCase();
  greeting.textContent += `, ${user.name}`;
}

function setLoggedOut() {
  userChip.classList.add('hidden');
  authButtons.classList.remove('hidden');
  const h = new Date().getHours();
  greeting.textContent = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

loginBtn.addEventListener('click', () => openAuthModal('login'));
signupBtn.addEventListener('click', () => openAuthModal('signup'));
modalClose.addEventListener('click', closeAuthModal);
authModal.addEventListener('click', (e) => { if (e.target === authModal) closeAuthModal(); });

switchAuth.addEventListener('click', (e) => {
  e.preventDefault();
  openAuthModal(authMode === 'login' ? 'signup' : 'login');
});

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = authEmail.value.trim();
  const password = authPassword.value;
  const name = authName.value.trim();

  // Simple front-end validation (demo only, no real authentication)
  if (authMode === 'signup' && name.length < 2) {
    authError.textContent = 'Please enter your name.';
    authError.classList.remove('hidden');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    authError.textContent = 'Please enter a valid email address.';
    authError.classList.remove('hidden');
    return;
  }
  if (password.length < 6) {
    authError.textContent = 'Password must be at least 6 characters.';
    authError.classList.remove('hidden');
    return;
  }

  const user = { name: name || email.split('@')[0], email };
  localStorage.setItem('musicify_user', JSON.stringify(user));
  setLoggedIn(user);
  closeAuthModal();
  showToast(authMode === 'signup' ? `Welcome to Musicify, ${user.name}!` : `Welcome back, ${user.name}!`);
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('musicify_user');
  setLoggedOut();
  showToast('Logged out');
});

// Restore session on page load
const savedUser = localStorage.getItem('musicify_user');
if (savedUser) {
  try { setLoggedIn(JSON.parse(savedUser)); } catch (e) { localStorage.removeItem('musicify_user'); }
}

// ---------- Search ----------
function toggleSearch(show) {
  searchWrap.classList.toggle('hidden', !show);
  navSearch.classList.toggle('active', show);
  navHome.classList.toggle('active', !show);
  if (show) {
    searchInput.focus();
  } else {
    searchInput.value = '';
    filterTracks('');
  }
}

navSearch.addEventListener('click', (e) => { e.preventDefault(); toggleSearch(true); });
navHome.addEventListener('click', (e) => { e.preventDefault(); toggleSearch(false); });

function filterTracks(query) {
  const q = query.toLowerCase();
  document.querySelectorAll('#trackGrid .card').forEach(card => {
    const t = tracks[Number(card.dataset.index)];
    const match = t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q);
    card.style.display = match ? '' : 'none';
  });
}

searchInput.addEventListener('input', () => filterTracks(searchInput.value));

// ---------- Library: create playlist & podcasts ----------
function renderUserPlaylists() {
  const saved = JSON.parse(localStorage.getItem('musicify_playlists') || '[]');
  userPlaylistsEl.innerHTML = saved.map(name => `
    <div class="playlist-item">
      <div class="pl-icon"><i class="fa-solid fa-music"></i></div>
      <div class="pl-meta">
        <h5>${name}</h5>
        <p>Playlist • You</p>
      </div>
    </div>`).join('');
}

function createPlaylist() {
  const name = prompt('Name your playlist:', `My Playlist #${(JSON.parse(localStorage.getItem('musicify_playlists') || '[]').length) + 1}`);
  if (!name || !name.trim()) return;
  const saved = JSON.parse(localStorage.getItem('musicify_playlists') || '[]');
  saved.push(name.trim());
  localStorage.setItem('musicify_playlists', JSON.stringify(saved));
  renderUserPlaylists();
  showToast(`Playlist "${name.trim()}" created`);
}

createPlaylistBtn.addEventListener('click', createPlaylist);
libraryAddBtn.addEventListener('click', createPlaylist);
renderUserPlaylists();

// Clicking a saved playlist starts playback
userPlaylistsEl.addEventListener('click', (e) => {
  if (e.target.closest('.playlist-item')) playTrack(0);
});

// "Browse podcasts" scrolls to the podcasts section and applies the filter
browsePodcastsBtn.addEventListener('click', () => {
  applyChipFilter('podcasts');
  document.querySelector('[data-section="podcasts"]').scrollIntoView({ behavior: 'smooth' });
});

// ---------- Chips (All / Music / Podcasts) ----------
function applyChipFilter(filter) {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.filter === filter);
  });
  document.querySelectorAll('.section').forEach(section => {
    section.style.display = (filter === 'all' || section.dataset.section === filter) ? '' : 'none';
  });
}

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => applyChipFilter(chip.dataset.filter));
});

// ---------- Nav arrows (view history: home <-> search) ----------
backBtn.addEventListener('click', () => toggleSearch(false));
fwdBtn.addEventListener('click', () => toggleSearch(true));

// ---------- Initial state ----------
audio.volume = 0.7;
setSliderFill(volumeBar, 70);
setSliderFill(progressBar, 0);
// Preload the first track so pressing play works instantly
loadTrack(0);
