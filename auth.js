// BeatZone Auth Module
const Auth = (() => {
  const MAX_ATTEMPTS = 3;
  let failedAttempts = 0;
  let isBlocked = false;
  let blockTimeout = null;
  let generatedOTP = null;

  // Demo users
  const DEMO_USERS = [
    { email: 'user@beatzone.com', password: 'music123', name: 'Music Fan' },
    { email: 'test@gmail.com', password: 'test123', name: 'Test User' },
    { mobile: '9999999999', otp: '1234', name: 'Mobile User' },
  ];

  function isLoggedIn() {
    return !!localStorage.getItem('bz_user');
  }

  function getCurrentUser() {
    const u = localStorage.getItem('bz_user');
    return u ? JSON.parse(u) : null;
  }

  function setUser(user) {
    localStorage.setItem('bz_user', JSON.stringify(user));
    failedAttempts = 0;
    isBlocked = false;
  }

  function logout() {
    localStorage.removeItem('bz_user');
    failedAttempts = 0;
    isBlocked = false;
    App.showView('login');
  }

  function handleFailed() {
    failedAttempts++;
    const remaining = MAX_ATTEMPTS - failedAttempts;
    if (failedAttempts >= MAX_ATTEMPTS) {
      isBlocked = true;
      showLoginError('🚫 Too many failed attempts! Account blocked for 30 seconds.', true);
      blockTimeout = setTimeout(() => {
        isBlocked = false;
        failedAttempts = 0;
        showLoginError('✅ You can try again now.', false, 'success');
        enableLoginBtn();
      }, 30000);
    } else {
      showLoginError(`❌ Wrong credentials! ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`);
    }
  }

  function showLoginError(msg, disable = false, type = 'error') {
    const el = document.getElementById('login-error');
    if (!el) return;
    el.textContent = msg;
    el.className = `login-error ${type}`;
    el.style.display = 'block';
    if (disable) disableLoginBtn();
    if (type === 'success') {
      setTimeout(() => { el.style.display = 'none'; }, 3000);
    }
  }

  function disableLoginBtn() {
    const btn = document.getElementById('login-submit-btn');
    if (btn) { btn.disabled = true; btn.textContent = '🔒 Blocked (30s)'; }
    startBlockTimer();
  }

  function enableLoginBtn() {
    const btn = document.getElementById('login-submit-btn');
    if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
    const counter = document.getElementById('block-counter');
    if (counter) counter.style.display = 'none';
  }

  function startBlockTimer() {
    let seconds = 30;
    let counter = document.getElementById('block-counter');
    if (!counter) {
      counter = document.createElement('div');
      counter.id = 'block-counter';
      counter.className = 'block-counter';
      document.getElementById('login-form-container')?.appendChild(counter);
    }
    counter.style.display = 'block';
    const iv = setInterval(() => {
      seconds--;
      counter.textContent = `Retry in ${seconds}s`;
      if (seconds <= 0) { clearInterval(iv); }
    }, 1000);
  }

  // Email / Password Login
  function loginWithEmail(email, password) {
    if (isBlocked) { showLoginError('🚫 Account blocked. Please wait.', true); return; }
    const user = DEMO_USERS.find(u => u.email === email && u.password === password);
    if (user) {
      setUser({ name: user.name, email: user.email, avatar: '👤', method: 'email' });
      App.showView('home');
      showWelcomeToast(user.name);
    } else {
      handleFailed();
    }
  }

  // Google Login (simulated)
  function loginWithGoogle() {
    if (isBlocked) { showLoginError('🚫 Account blocked. Please wait.', true); return; }
    const popup = window.open('about:blank', 'Google Login', 'width=500,height=600');
    if (popup) popup.close();
    // Simulate successful Google login
    setTimeout(() => {
      const googleUser = { name: 'Google User', email: 'user@gmail.com', avatar: 'G', method: 'google' };
      setUser(googleUser);
      App.showView('home');
      showWelcomeToast(googleUser.name);
    }, 1000);
    showLoginError('Connecting to Google...', false, 'info');
  }

  // Facebook Login (simulated)
  function loginWithFacebook() {
    if (isBlocked) { showLoginError('🚫 Account blocked. Please wait.', true); return; }
    setTimeout(() => {
      const fbUser = { name: 'Facebook User', email: 'user@facebook.com', avatar: 'f', method: 'facebook' };
      setUser(fbUser);
      App.showView('home');
      showWelcomeToast(fbUser.name);
    }, 1000);
    showLoginError('Connecting to Facebook...', false, 'info');
  }

  // Mobile OTP
  function sendOTP(mobile) {
    if (!/^\d{10}$/.test(mobile)) {
      showLoginError('❌ Enter a valid 10-digit mobile number.');
      return false;
    }
    generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();
    console.log(`[BeatZone OTP] Your OTP: ${generatedOTP}`); // Dev mode
    alert(`📱 OTP Sent! (Demo OTP: ${generatedOTP})`);
    return true;
  }

  function verifyOTP(mobile, otp) {
    if (isBlocked) { showLoginError('🚫 Account blocked. Please wait.', true); return; }
    if (otp === generatedOTP) {
      const user = { name: `User (${mobile})`, mobile, avatar: '📱', method: 'mobile' };
      setUser(user);
      App.showView('home');
      showWelcomeToast(user.name);
      generatedOTP = null;
    } else {
      handleFailed();
    }
  }

  function showWelcomeToast(name) {
    const t = document.getElementById('toast');
    if (t) {
      t.textContent = `👋 Welcome back, ${name}!`;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 3000);
    }
  }

  return { isLoggedIn, getCurrentUser, loginWithEmail, loginWithGoogle, loginWithFacebook, sendOTP, verifyOTP, logout, showLoginError };
})();
