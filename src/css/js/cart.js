/**
 * cart.js — Кошик (тільки для Cart.html)
 * Завдання 1: for loop для відображення товарів
 * Завдання 2: querySelectorAll + for для кнопок +/−
 * Завдання 3: підрахунок суми в реальному часі
 */

document.addEventListener('DOMContentLoaded', function () {
  renderCart();

  //  кнопка "Оформити" прив'язується одразу при завантаженні,
  // бо вона статична в HTML — не залежить від renderCart()
  var orderBtn = document.querySelector('.btn-order');
  if (orderBtn) orderBtn.addEventListener('click', handleOrder);
});

// ── Завдання 3: Рендер кошика з localStorage 
function renderCart() {
  var container = document.querySelector('.cart-items');
  var summaryEl = document.querySelector('.cart-summary');
  if (!container) return;

  var cart = getCart();
  container.innerHTML = '';

  // Завдання 2: if-else для порожнього кошика
  if (cart.length === 0) {
    container.innerHTML =
      '<div class="cart-empty-msg">' +
        '<p style="font-size:3rem">🛒</p>' +
        '<h3>Кошик порожній</h3>' +
        '<p>Перейдіть до <a href="../index.html">каталогу</a>, щоб додати книги</p>' +
      '</div>';
    if (summaryEl) summaryEl.style.display = 'none';
    updateCartBadge();
    return;
  }

  if (summaryEl) summaryEl.style.display = '';

  // Завдання 1: for loop для генерації рядків кошика
  for (var i = 0; i < cart.length; i++) {
    var item     = cart[i];
    var subtotal = item.price * item.qty;

    var div        = document.createElement('div');
    div.className  = 'cart-item';
    div.dataset.id = item.id;
    div.innerHTML  =
      '<img src="' + item.image + '" alt="' + item.title + '" />' +
      '<div class="cart-item-info">' +
        '<h4>' + item.title + '</h4>' +
        '<p class="author">' + item.author + '</p>' +
        '<p class="item-price">' +
          item.price + ' грн × ' + item.qty +
          ' = <strong>' + subtotal + ' грн</strong>' +
        '</p>' +
      '</div>' +
      '<div class="cart-item-actions">' +
        '<div class="quantity-control">' +
          '<button class="qty-btn" data-action="minus" data-id="' + item.id + '">−</button>' +
          '<span class="qty">' + item.qty + '</span>' +
          '<button class="qty-btn" data-action="plus"  data-id="' + item.id + '">+</button>' +
        '</div>' +
        '<button class="btn-remove" data-id="' + item.id + '">🗑 Видалити</button>' +
      '</div>';

    container.appendChild(div);
  }

  // Завдання 2: querySelectorAll + for для прив'язки обробників
  var qtyBtns    = document.querySelectorAll('.qty-btn');
  var removeBtns = document.querySelectorAll('.btn-remove');

  for (var j = 0; j < qtyBtns.length; j++) {
    qtyBtns[j].addEventListener('click', handleQtyChange);
  }
  for (var k = 0; k < removeBtns.length; k++) {
    removeBtns[k].addEventListener('click', handleRemove);
  }

  updateSummary();
  updateCartBadge();
}

// ── Завдання 2+3: Зміна кількості → реальний час 
function handleQtyChange(e) {
  var action = e.currentTarget.dataset.action;
  var id     = parseInt(e.currentTarget.dataset.id);
  var cart   = getCart();

  // Завдання 1: for для пошуку товару
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      // Завдання 2: if-else для дії
      if (action === 'plus') {
        cart[i].qty += 1;
      } else if (action === 'minus') {
        if (cart[i].qty > 1) {
          cart[i].qty -= 1;
        } else {
          cart.splice(i, 1);
          saveCart(cart);
          renderCart();
          return;
        }
      }
      break;
    }
  }

  saveCart(cart);

  // Оновлюємо тільки змінений рядок без повного перерендеру (реальний час)
  var itemEl  = document.querySelector('.cart-item[data-id="' + id + '"]');
  if (itemEl) {
    var updated = null;
    for (var j = 0; j < cart.length; j++) {
      if (cart[j].id === id) { updated = cart[j]; break; }
    }
    if (updated) {
      itemEl.querySelector('.qty').textContent = updated.qty;
      var priceEl    = itemEl.querySelector('.item-price');
      priceEl.innerHTML =
        updated.price + ' грн × ' + updated.qty +
        ' = <strong>' + (updated.price * updated.qty) + ' грн</strong>';
      priceEl.classList.add('price-updated');
      setTimeout(function () { priceEl.classList.remove('price-updated'); }, 400);
    }
  }

  // Завдання 3: перерахунок підсумку в реальному часі
  updateSummary();
  updateCartBadge();
}

// ── Видалення товару 
function handleRemove(e) {
  var id   = parseInt(e.currentTarget.dataset.id);
  var cart = getCart();
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === id) { cart.splice(i, 1); break; }
  }
  saveCart(cart);
  renderCart();
  showToast('Товар видалено з кошика');
}

// ── Завдання 3: підрахунок суми 
function updateSummary() {
  var cart       = getCart();
  var totalQty   = 0;
  var totalPrice = 0;

  // Завдання 1: for для підрахунку
  for (var i = 0; i < cart.length; i++) {
    totalQty   += cart[i].qty;
    totalPrice += cart[i].price * cart[i].qty;
  }

  // Завдання 2: if-else для доставки
  var delivery, deliveryCost;
  if (totalPrice >= 500) {
    delivery     = 'Безкоштовно';
    deliveryCost = 0;
  } else {
    delivery     = '75 грн';
    deliveryCost = 75;
  }

  var rows = document.querySelectorAll('.summary-row');
  if (rows[0]) rows[0].innerHTML = '<span>Товари (' + totalQty + ' шт):</span><span>' + totalPrice + ' грн</span>';
  if (rows[1]) rows[1].innerHTML = '<span>Доставка:</span><span>' + delivery + '</span>';
  if (rows[2]) {
    rows[2].innerHTML = '<span>Разом:</span><span>' + (totalPrice + deliveryCost) + ' грн</span>';
    rows[2].classList.add('price-updated');
    setTimeout(function () { rows[2].classList.remove('price-updated'); }, 500);
  }
}

//  Оформлення замовлення
function handleOrder() {
  var user = getCurrentUser();

  // Завдання 2: if-else — перевірка авторизації
  if (!user) {
    showToast('Увійдіть до акаунту для оформлення замовлення');
    setTimeout(function () {
      var btn = document.getElementById('authBtn');
      if (btn) btn.click();
    }, 800);
    return;
  }

  var cart  = getCart();
  if (cart.length === 0) {
    showToast('Кошик порожній');
    return;
  }

  var total = 0;
  for (var i = 0; i < cart.length; i++) total += cart[i].price * cart[i].qty;

  var orders = JSON.parse(localStorage.getItem('orders') || '[]');
  var now    = new Date();
  orders.unshift({
    id:     Math.floor(Math.random() * 90000) + 10000,
    date:   now.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }),
    status: 'processing',
    items:  cart,
    total:  total
  });
  localStorage.setItem('orders', JSON.stringify(orders));
  localStorage.removeItem('cart');

  renderCart();
  showToast('Замовлення оформлено! Дякуємо! 🎉');
}

//  Хелпери 
function getCart()        { return JSON.parse(localStorage.getItem('cart') || '[]'); }
function saveCart(cart)   { localStorage.setItem('cart', JSON.stringify(cart)); }
function getCurrentUser() { var r = localStorage.getItem('currentUser'); return r ? JSON.parse(r) : null; }