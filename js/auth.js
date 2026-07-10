/**
 * StudySphere AI — Authentication Scripts (login.html / register.html)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Apply saved theme immediately on auth pages
  if (window.applyStoredTheme) window.applyStoredTheme();

  // If already logged in with a VALID token, skip auth pages → go to dashboard
  const existingToken = localStorage.getItem('accessToken');
  if (existingToken) {
    try {
      const payload = JSON.parse(atob(existingToken.split('.')[1]));
      // Robustly handle numeric or string `exp`. If exp is missing or invalid, treat as expired.
      let exp = payload.exp;
      if (typeof exp === 'string' && /^\d+$/.test(exp)) exp = parseInt(exp, 10);
      const isExpired = !exp ? true : (exp * 1000 < Date.now());
      if (!isExpired) {
        window.location.replace('dashboard.html');
        return;
      } else {
        // Token expired — clean up and show login form
        localStorage.removeItem('accessToken');
        localStorage.removeItem('userSession');
      }
    } catch (e) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userSession');
    }
  }

  initPasswordVisibility();
  initPasswordStrengthMeter();
  initFormValidation();
});

// ─── Password Visibility Toggle ───────────────────────────────────────────────
function initPasswordVisibility() {
  document.querySelectorAll('.password-toggle-icon').forEach(icon => {
    icon.addEventListener('click', () => {
      const input = icon.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
      } else {
        input.type = 'password';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
      }
    });
  });
}

// ─── Password Strength Meter ──────────────────────────────────────────────────
function initPasswordStrengthMeter() {
  const passwordInput = document.getElementById('registerPassword');
  const segments      = document.querySelectorAll('.password-strength-segment');
  const strengthText  = document.querySelector('.password-strength-text');

  if (!passwordInput || !segments.length) return;

  passwordInput.addEventListener('input', () => {
    const val = passwordInput.value;
    if (!val) { updateStrengthUI(0); return; }

    let score = 0;
    if (val.length >= 6)           score++;
    if (val.length >= 10)          score++;
    if (/[A-Z]/.test(val))         score++;
    if (/[0-9]/.test(val))         score++;
    if (/[^A-Za-z0-9]/.test(val))  score++;

    updateStrengthUI(score);
  });

  function updateStrengthUI(score) {
    segments.forEach(seg => { seg.className = 'password-strength-segment'; });
    if (!strengthText) return;

    if (score === 0) {
      strengthText.textContent = '';
    } else if (score <= 2) {
      segments[0]?.classList.add('strength-weak');
      strengthText.textContent  = 'Weak Password';
      strengthText.className    = 'password-strength-text text-danger';
    } else if (score <= 4) {
      segments[0]?.classList.add('strength-medium');
      segments[1]?.classList.add('strength-medium');
      strengthText.textContent  = 'Good Password';
      strengthText.className    = 'password-strength-text text-warning';
    } else {
      segments[0]?.classList.add('strength-strong');
      segments[1]?.classList.add('strength-strong');
      segments[2]?.classList.add('strength-strong');
      strengthText.textContent  = 'Strong Password';
      strengthText.className    = 'password-strength-text text-success';
    }
  }
}

// ─── Form Validation & Submission ─────────────────────────────────────────────
function initFormValidation() {
  handleLoginForm();
  handleRegisterForm();
}

function handleLoginForm() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  loginForm.addEventListener('submit', async e => {
    e.preventDefault();

    const emailEl = document.getElementById('loginEmail');
    const passEl  = document.getElementById('loginPassword');

    resetError(emailEl);
    resetError(passEl);

    let valid = true;
    if (!validateEmail(emailEl.value)) {
      showFieldError(emailEl, 'Please enter a valid email address.'); valid = false;
    }
    if (!passEl.value) {
      showFieldError(passEl, 'Please enter your password.'); valid = false;
    }
    if (!valid) return;

    const submitBtn = loginForm.querySelector('[type="submit"]');
    setLoading(submitBtn, true);

    try {
      // OAuth2PasswordRequestForm expects urlencoded form data
      const urlEncoded = new URLSearchParams();
      urlEncoded.append('username', emailEl.value);
      urlEncoded.append('password', passEl.value);

      const tokenRes = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: urlEncoded.toString(),
      });
      if (!tokenRes.ok) {
        // Try JSON first, fall back to text for HTML/errors
        let errMsg = 'Invalid email or password.';
        try {
          const errJson = await tokenRes.json();
          errMsg = errJson.detail || errMsg;
        } catch (jsonErr) {
          try { const txt = await tokenRes.text(); if (txt) errMsg = txt; } catch (_) {}
        }
        throw new Error(errMsg);
      }
      const { access_token } = await tokenRes.json();

      localStorage.setItem('accessToken', access_token);

      // Fetch user info
      const meRes = await fetch(`${API_BASE}/auth/me`, {
        headers: { 'Authorization': `Bearer ${access_token}` }
      });
      if (!meRes.ok) throw new Error('Could not load user profile.');
      const userData = await meRes.json();

      localStorage.setItem('userSession', JSON.stringify({
        name:   userData.full_name || userData.email,
        email:  userData.email,
        id:     userData.id,
        streak: 5,
        xp:     1200,
      }));

      window.showToast('Login successful! Redirecting…', 'success');
      // Replace history so back button won't return here
      setTimeout(() => { window.location.replace('dashboard.html'); }, 1200);

    } catch (err) {
      showFieldError(passEl, err.message);
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

function handleRegisterForm() {
  const registerForm = document.getElementById('registerForm');
  if (!registerForm) return;

  registerForm.addEventListener('submit', async e => {
    e.preventDefault();

    const nameEl        = document.getElementById('registerName');
    const emailEl       = document.getElementById('registerEmail');
    const passEl        = document.getElementById('registerPassword');
    const confirmPassEl = document.getElementById('registerConfirmPassword');
    const termsEl       = document.getElementById('registerTerms');

    resetError(nameEl);
    resetError(emailEl);
    resetError(passEl);
    resetError(confirmPassEl);

    let valid = true;
    if (nameEl.value.trim().length < 2) {
      showFieldError(nameEl, 'Name must be at least 2 characters.'); valid = false;
    }
    if (!validateEmail(emailEl.value)) {
      showFieldError(emailEl, 'Please enter a valid email address.'); valid = false;
    }
    if (passEl.value.length < 6) {
      showFieldError(passEl, 'Password must be at least 6 characters.'); valid = false;
    }
    if (passEl.value !== confirmPassEl.value) {
      showFieldError(confirmPassEl, 'Passwords do not match.'); valid = false;
    }
    if (termsEl && !termsEl.checked) {
      window.showToast('You must agree to the Terms & Conditions.', 'warning'); valid = false;
    }
    if (!valid) return;

    const submitBtn = registerForm.querySelector('[type="submit"]');
    setLoading(submitBtn, true);

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          email:     emailEl.value,
          password:  passEl.value,
          full_name: nameEl.value.trim(),
        })
      });

      if (!res.ok) {
        let errMsg = 'Registration failed. Please try again.';
        try {
          const errJson = await res.json();
          errMsg = errJson.detail || errMsg;
        } catch (jsonErr) {
          try { const txt = await res.text(); if (txt) errMsg = txt; } catch (_) {}
        }
        throw new Error(errMsg);
      }

      window.showToast('Account created! Redirecting to login…', 'success');
      setTimeout(() => { window.location.href = 'login.html'; }, 1500);

    } catch (err) {
      showFieldError(emailEl, err.message);
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
}

function showFieldError(inputEl, msg) {
  if (!inputEl) return;
  inputEl.classList.add('is-invalid-custom');
  const fb = inputEl.parentElement?.querySelector('.invalid-feedback-custom');
  if (fb) { fb.textContent = msg; fb.style.display = 'block'; }
}

function resetError(inputEl) {
  if (!inputEl) return;
  inputEl.classList.remove('is-invalid-custom');
  const fb = inputEl.parentElement?.querySelector('.invalid-feedback-custom');
  if (fb) { fb.textContent = ''; fb.style.display = 'none'; }
}

function setLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Please wait…';
    btn.disabled = true;
  } else {
    btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
    btn.disabled = false;
  }
}
