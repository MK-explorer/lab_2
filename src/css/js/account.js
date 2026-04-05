/**
 * account.js — Сторінка акаунту 
 * Завдання 1: for loop для відображення замовлень
 * Завдання 2: if-else для перевірки авторизації та статусів
 * Завдання 3: динамічна генерація DOM
 */

document.addEventListener('DOMContentLoaded', function () {
  renderAccount();
});

function renderAccount() {
  var user      = getCurrentUser();
  var profileEl = document.querySelector('.account-profile');
  var historyEl = document.querySelector('.purchase-history');

  // Завдання 2: if-else — перевірка авторизації
  if (!user) {
    if (profileEl) {
      profileEl.innerHTML =
        '<div style="text-align:center;padding:20px">' +
          '<div style="font-size:3rem;margin-bottom:12px">🔒</div>' +
          '<h3>Увійдіть до акаунту</h3>' +
          '<p style="color:var(--text-light);margin:10px 0 20px;font-size:.9rem">' +
            'Щоб переглянути свій профіль та замовлення' +
          '</p>' +
          '<button class="btn-add" onclick="document.getElementById(\'authBtn\').click()">' +
            'Увійти / Зареєструватися' +
          '</button>' +
        '</div>';
    }
    if (historyEl) {
      historyEl.innerHTML =
        '<h3>Історія покупок</h3>' +
        '<p style="color:var(--text-light)">Увійдіть, щоб побачити свої замовлення.</p>';
    }
    return;
  }

  // Завдання 3: динамічне оновлення профілю
  if (profileEl) {
    var h3  = profileEl.querySelector('h3');
    var em  = profileEl.querySelector('.email');
    var mem = profileEl.querySelector('.member-since');
    if (h3)  h3.textContent  = user.name;
    if (em)  em.textContent  = user.email;
    if (mem) mem.textContent = 'Учасник з: ' + user.memberSince;
  }

  // Завдання 3: динамічна генерація замовлень
  if (historyEl) {
    var oldCards = historyEl.querySelectorAll('.order-card');
    for (var i = 0; i < oldCards.length; i++) oldCards[i].remove();

    var oldMsg = historyEl.querySelector('p');
    if (oldMsg) oldMsg.remove();

    var orders = JSON.parse(localStorage.getItem('orders') || '[]');

    if (orders.length === 0) {
      var msg         = document.createElement('p');
      msg.style.color = 'var(--text-light)';
      msg.textContent = 'У вас ще немає замовлень. Перейдіть до каталогу!';
      historyEl.appendChild(msg);
      return;
    }

    // Завдання 1: for loop для відображення замовлень
    for (var j = 0; j < orders.length; j++) {
      var order = orders[j];

      // Завдання 2: if-else для статусу замовлення
      var statusClass, statusText;
      if (order.status === 'delivered') {
        statusClass = 'delivered';
        statusText  = 'Доставлено';
      } else {
        statusClass = 'processing';
        statusText  = 'В обробці';
      }

      // Вкладений for для товарів у замовленні (Завдання 1)
      var itemsHtml = '';
      for (var k = 0; k < order.items.length; k++) {
        var it = order.items[k];
        itemsHtml +=
          '<li>' + it.title + ' × ' + it.qty +
          ' — <strong>' + (it.price * it.qty) + ' грн</strong></li>';
      }

      var card = document.createElement('div');
      card.className = 'order-card';
      card.innerHTML =
        '<div class="order-header">' +
          '<span class="order-num">Замовлення #' + order.id + '</span>' +
          '<span class="order-date">' + order.date + '</span>' +
          '<span class="order-status ' + statusClass + '">' + statusText + '</span>' +
        '</div>' +
        '<ul class="order-items">' + itemsHtml + '</ul>' +
        '<p class="order-total">Сума: ' + order.total + ' грн</p>';

      historyEl.appendChild(card);
    }
  }
}

function getCurrentUser() {
  var raw = localStorage.getItem('currentUser');
  return raw ? JSON.parse(raw) : null;
}