/**
 * auth.js — Авторизація користувача
 * Підключається на ВСІХ сторінках.
 * Завдання 1: цикл for для перебору users.json
 * Завдання 2: querySelectorAll + for для вкладок та полів
 * Завдання 3: валідація if-else, динамічний DOM
 */

// Визначаємо шлях до data/ залежно від рівня вкладеності сторінки
function getBasePath() {
  if (window.location.pathname.indexOf('/pages/') !== -1) {
    return '../';
  }
  return './';
}

// ── Старт ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  injectAuthButton();
  injectAuthModal();
  updateAuthButton();
  updateCartBadge();
});

// ── Кнопка "Увійти" у хедері ─────────────────────────────────────────────────
function injectAuthButton() {
  var headerInner = document.querySelector('.header-inner');
  if (!headerInner) return;

  var btn         = document.createElement('button');
  btn.className   = 'btn-auth';
  btn.id          = 'authBtn';
  btn.textContent = '👤 Увійти';

  headerInner.appendChild(btn);

  btn.addEventListener('click', function () {
    if (getCurrentUser()) {
      logout();
    } else {
      openModal();
    }
  });
}

// ── Модальне вікно авторизації ────────────────────────────────────────────────
function injectAuthModal() {
  var modal       = document.createElement('div');
  modal.id        = 'authModal';
  modal.className = 'auth-modal hidden';

  modal.innerHTML =
    '<div class="auth-modal-box">' +
      '<button class="auth-modal-close" id="authModalClose">✕</button>' +

      '<div class="auth-tabs">' +
        '<button class="auth-tab active" data-tab="login">Вхід</button>' +
        '<button class="auth-tab" data-tab="register">Реєстрація</button>' +
      '</div>' +

      // Форма входу
      '<div class="auth-tab-content active" id="tab-login">' +
        '<h3>Вхід до акаунту</h3>' +
        '<div class="auth-form-group">' +
          '<label>Логін</label>' +
          '<input type="text" id="loginUsername" placeholder="Ваш логін" />' +
          '<span class="auth-error" id="loginUsernameErr"></span>' +
        '</div>' +
        '<div class="auth-form-group">' +
          '<label>Пароль</label>' +
          '<input type="password" id="loginPassword" placeholder="Ваш пароль" />' +
          '<span class="auth-error" id="loginPasswordErr"></span>' +
        '</div>' +
        '<span class="auth-error" id="loginGeneralErr"></span>' +
        '<button class="btn-auth-submit" id="loginSubmitBtn">Увійти</button>' +
        '<p class="auth-hint">Демо: <code>demo</code> / <code>demo123</code></p>' +
      '</div>' +

      // Форма реєстрації
      '<div class="auth-tab-content" id="tab-register">' +
        '<h3>Створити акаунт</h3>' +
        '<div class="auth-form-group">' +
          '<label>Ім\'я</label>' +
          '<input type="text" id="regName" placeholder="Ваше ім\'я" />' +
          '<span class="auth-error" id="regNameErr"></span>' +
        '</div>' +
        '<div class="auth-form-group">' +
          '<label>Email</label>' +
          '<input type="email" id="regEmail" placeholder="your@email.com" />' +
          '<span class="auth-error" id="regEmailErr"></span>' +
        '</div>' +
        '<div class="auth-form-group">' +
          '<label>Логін</label>' +
          '<input type="text" id="regUsername" placeholder="Мін. 4 символи" />' +
          '<span class="auth-error" id="regUsernameErr"></span>' +
        '</div>' +
        '<div class="auth-form-group">' +
          '<label>Пароль</label>' +
          '<input type="password" id="regPassword" placeholder="Мін. 6 символів" />' +
          '<span class="auth-error" id="regPasswordErr"></span>' +
        '</div>' +
        '<button class="btn-auth-submit" id="registerSubmitBtn">Зареєструватися</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(modal);

  document.getElementById('authModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  // Завдання 2: querySelectorAll + for для вкладок
  var tabs = document.querySelectorAll('.auth-tab');
  for (var i = 0; i < tabs.length; i++) {
    (function (tab) {
      tab.addEventListener('click', function () {
        switchTab(tab.dataset.tab);
      });
    })(tabs[i]);
  }

  document.getElementById('loginSubmitBtn').addEventListener('click', handleLogin);
  document.getElementById('registerSubmitBtn').addEventListener('click', handleRegister);

  // Enter у полях входу
  var loginInputs = document.querySelectorAll('#tab-login input');
  for (var j = 0; j < loginInputs.length; j++) {
    loginInputs[j].addEventListener('keydown', function (e) {
      if (e.key === 'Enter') handleLogin();
    });
  }
}

// ── Перемикання вкладок ───────────────────────────────────────────────────────
function switchTab(name) {
  var allTabs     = document.querySelectorAll('.auth-tab');
  var allContents = document.querySelectorAll('.auth-tab-content');

  for (var i = 0; i < allTabs.length; i++)     allTabs[i].classList.remove('active');
  for (var i = 0; i < allContents.length; i++) allContents[i].classList.remove('active');

  document.querySelector('.auth-tab[data-tab="' + name + '"]').classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
}

function openModal() {
  document.getElementById('authModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('authModal').classList.add('hidden');
  document.body.style.overflow = '';
  clearErrors();
}

function clearErrors() {
  var errs = document.querySelectorAll('.auth-error');
  for (var i = 0; i < errs.length; i++) errs[i].textContent = '';
  var inputs = document.querySelectorAll('.auth-modal-box input');
  for (var i = 0; i < inputs.length; i++) inputs[i].classList.remove('invalid');
}

// ── Логін ─────────────────────────────────────────────────────────────────────
function handleLogin() {
  clearErrors();
  var username = document.getElementById('loginUsername').value.trim();
  var password = document.getElementById('loginPassword').value.trim();
  var hasError = false;

  // Завдання 3: валідація if-else
  if (username === '') {
    document.getElementById('loginUsernameErr').textContent = 'Введіть логін';
    document.getElementById('loginUsername').classList.add('invalid');
    hasError = true;
  }
  if (password === '') {
    document.getElementById('loginPasswordErr').textContent = 'Введіть пароль';
    document.getElementById('loginPassword').classList.add('invalid');
    hasError = true;
  }
  if (hasError) return;

  fetch(getBasePath() + 'data/users.json')
    .then(function (res) { return res.json(); })
    .then(function (users) {
      var found = null;

      // Завдання 1: цикл for для перебору users.json
      for (var i = 0; i < users.length; i++) {
        if (users[i].username === username && users[i].password === password) {
          found = users[i];
          break;
        }
      }

      // Перевіряємо локально зареєстрованих користувачів
      if (!found) {
        var local = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        for (var j = 0; j < local.length; j++) {
          if (local[j].username === username && local[j].password === password) {
            found = local[j];
            break;
          }
        }
      }

      if (found) {
        localStorage.setItem('currentUser', JSON.stringify({
          id:          found.id,
          name:        found.name,
          email:       found.email,
          username:    found.username,
          memberSince: found.memberSince
        }));
        closeModal();
        updateAuthButton();
        // Якщо на сторінці акаунту — перезавантажуємо щоб показати дані
        if (window.location.pathname.indexOf('Account') !== -1) {
          location.reload();
        }
        showToast('Вітаємо, ' + found.name + '! 👋');
      } else {
        document.getElementById('loginGeneralErr').textContent = 'Невірний логін або пароль';
      }
    })
    .catch(function (err) {
      console.error('Помилка:', err);
      document.getElementById('loginGeneralErr').textContent =
        'Помилка завантаження. Запустіть через Live Server.';
    });
}

// ── Реєстрація ────────────────────────────────────────────────────────────────
function handleRegister() {
  clearErrors();
  var name     = document.getElementById('regName').value.trim();
  var email    = document.getElementById('regEmail').value.trim();
  var username = document.getElementById('regUsername').value.trim();
  var password = document.getElementById('regPassword').value.trim();
  var hasError = false;

  // Завдання 3: валідація if-else
  if (name === '') {
    document.getElementById('regNameErr').textContent = 'Введіть ім\'я';
    document.getElementById('regName').classList.add('invalid');
    hasError = true;
  }
  if (!email || email.indexOf('@') === -1) {
    document.getElementById('regEmailErr').textContent = 'Введіть коректний email';
    document.getElementById('regEmail').classList.add('invalid');
    hasError = true;
  }
  if (username.length < 4) {
    document.getElementById('regUsernameErr').textContent = 'Мінімум 4 символи';
    document.getElementById('regUsername').classList.add('invalid');
    hasError = true;
  }
  if (password.length < 6) {
    document.getElementById('regPasswordErr').textContent = 'Мінімум 6 символів';
    document.getElementById('regPassword').classList.add('invalid');
    hasError = true;
  }
  if (hasError) return;

  // Перевірка чи логін не зайнятий
  var local = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  for (var i = 0; i < local.length; i++) {
    if (local[i].username === username) {
      document.getElementById('regUsernameErr').textContent = 'Логін вже зайнятий';
      document.getElementById('regUsername').classList.add('invalid');
      return;
    }
  }

  var months     = ['Січень','Лютий','Березень','Квітень','Травень','Червень',
                    'Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
  var now        = new Date();
  var memberSince = months[now.getMonth()] + ' ' + now.getFullYear();

  var newUser = {
    id:          Date.now(),
    name:        name,
    email:       email,
    username:    username,
    password:    password,
    memberSince: memberSince
  };

  local.push(newUser);
  localStorage.setItem('registeredUsers', JSON.stringify(local));
  localStorage.setItem('currentUser', JSON.stringify({
    id:          newUser.id,
    name:        name,
    email:       email,
    username:    username,
    memberSince: memberSince
  }));

  closeModal();
  updateAuthButton();
  if (window.location.pathname.indexOf('Account') !== -1) {
    location.reload();
  }
  showToast('Акаунт створено! Вітаємо, ' + name + '! 🎉');
}

// ── Вихід ─────────────────────────────────────────────────────────────────────
function logout() {
  localStorage.removeItem('currentUser');
  updateAuthButton();
  showToast('Ви вийшли з акаунту');
  if (window.location.pathname.indexOf('Account') !== -1) {
    location.reload();
  }
}

// ── Оновлення кнопки авторизації ─────────────────────────────────────────────
function updateAuthButton() {
  var btn  = document.getElementById('authBtn');
  var user = getCurrentUser();
  if (!btn) return;

  if (user) {
    btn.textContent      = '👤 ' + user.name.split(' ')[0] + ' | Вийти';
    btn.style.background = 'rgba(255,255,255,0.18)';
  } else {
    btn.textContent      = '👤 Увійти';
    btn.style.background = '';
  }
}

// ── Оновлення лічильника кошика ───────────────────────────────────────────────
function updateCartBadge() {
  var badges = document.querySelectorAll('.badge');
  var cart   = JSON.parse(localStorage.getItem('cart') || '[]');
  var total  = 0;

  // Завдання 1: for для підрахунку
  for (var i = 0; i < cart.length; i++) {
    total += cart[i].qty;
  }

  // Завдання 2: for для оновлення всіх badge на сторінці
  for (var j = 0; j < badges.length; j++) {
    badges[j].textContent = total;
  }
}

// ── Toast-повідомлення ────────────────────────────────────────────────────────
function showToast(msg) {
  var old = document.getElementById('toast');
  if (old) old.remove();

  var t         = document.createElement('div');
  t.id          = 'toast';
  t.className   = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);

  setTimeout(function () { t.classList.add('toast-visible'); }, 10);
  setTimeout(function () {
    t.classList.remove('toast-visible');
    setTimeout(function () { if (t.parentNode) t.remove(); }, 400);
  }, 3000);
}

// ── Поточний користувач ───────────────────────────────────────────────────────
function getCurrentUser() {
  var raw = localStorage.getItem('currentUser');
  return raw ? JSON.parse(raw) : null;
}