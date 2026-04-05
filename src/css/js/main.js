/**
 * main.js — Каталог та рекомендації (тільки для index.html)
 * Завдання 1: for loop для генерації карток книг
 * Завдання 2: querySelectorAll + for для обробників та фільтрів
 * Завдання 3: fetch books.json → динамічний DOM
 */

document.addEventListener('DOMContentLoaded', function () {
  loadBooks();
});

// ── Завдання 3: Завантаження books.json 
function loadBooks() {
  // Шлях відносно index.html, який лежить у корені проекту
  fetch('data/books.json')
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (books) {
      renderRecommended(books);
      renderCatalog(books, null);
      buildGenreFilters(books);
    })
    .catch(function (err) {
      console.error('Помилка завантаження books.json:', err);
      var rg  = document.getElementById('recommendedGrid');
      var cg  = document.getElementById('catalogGrid');
      var msg = '<p style="color:red;padding:20px"> Помилка завантаження книг.<br>Відкрийте сторінку через Live Server (не подвійним кліком на файл).</p>';
      if (rg) rg.innerHTML = msg;
      if (cg) cg.innerHTML = msg;
    });
}

// ── Завдання 1: Рекомендації — for loop + Fisher-Yates shuffle 
function renderRecommended(books) {
  var grid = document.getElementById('recommendedGrid');
  if (!grid) return;

  // Перемішуємо копію масиву — Завдання 1: for loop
  var shuffled = books.slice();
  for (var i = shuffled.length - 1; i > 0; i--) {
    var j       = Math.floor(Math.random() * (i + 1));
    var tmp     = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  grid.innerHTML = '';

  // for loop для генерації 3 карток (Завдання 1)
  var count = shuffled.length < 3 ? shuffled.length : 3;
  for (var k = 0; k < count; k++) {
    grid.appendChild(createCard(shuffled[k]));
  }

  attachAddButtons(grid);
}

//  Завдання 3: Каталог — динамічна генерація 
function renderCatalog(books, genre) {
  var grid = document.getElementById('catalogGrid');
  if (!grid) return;

  var list = [];

  // Завдання 2: if-else для фільтрації
  if (genre === null || genre === 'all') {
    list = books.slice();
  } else {
    for (var i = 0; i < books.length; i++) {
      if (books[i].genre === genre) {
        list.push(books[i]);
      }
    }
  }

  grid.innerHTML = '';

  // Завдання 1: for loop для генерації карток
  for (var k = 0; k < list.length; k++) {
    grid.appendChild(createCard(list[k]));
  }

  attachAddButtons(grid);
}

//  Створення HTML-картки книги 
function createCard(book) {
  var inCart = isInCart(book.id);
  var stars  = buildStars(book.rating);

  var card       = document.createElement('article');
  card.className = 'book-card';
  card.innerHTML =
    '<img src="' + book.image + '" alt="' + book.title + '" loading="lazy" />' +
    '<div class="book-info">' +
      '<span class="book-genre">' + book.genre + '</span>' +
      '<h3>' + book.title + '</h3>' +
      '<p class="author">' + book.author + '</p>' +
      '<div class="rating">' + stars + ' <span>' + book.rating + ' (' + book.ratingCount + ')</span></div>' +
      '<p class="price">' + book.price + ' грн</p>' +
      '<button class="btn-add' + (inCart ? ' btn-add--added' : '') + '"' +
        ' data-id="'     + book.id     + '"' +
        ' data-title="'  + book.title  + '"' +
        ' data-author="' + book.author + '"' +
        ' data-price="'  + book.price  + '"' +
        ' data-image="'  + book.image  + '">' +
        (inCart ? '✓ Додано' : 'Додати до кошика') +
      '</button>' +
    '</div>';

  return card;
}

// ── Завдання 2: querySelectorAll + for для прив'язки обробників 
function attachAddButtons(container) {
  var btns = container.querySelectorAll('.btn-add');
  for (var i = 0; i < btns.length; i++) {
    btns[i].addEventListener('click', onAddToCart);
  }
}

// ── Обробник кнопки "Додати до кошика" 
function onAddToCart(e) {
  var btn    = e.currentTarget;
  var id     = parseInt(btn.dataset.id);
  var title  = btn.dataset.title;
  var author = btn.dataset.author;
  var price  = parseInt(btn.dataset.price);
  var image  = btn.dataset.image;

  // Завдання 2: if-else — якщо вже є, переходимо в кошик
  if (isInCart(id)) {
    window.location.href = 'pages/Cart.html';
    return;
  }

  addToCart({ id: id, title: title, author: author, price: price, image: image, qty: 1 });

  // Завдання 2: змінюємо колір всіх кнопок цієї книги (і в рекомендаціях, і в каталозі)
  var allSame = document.querySelectorAll('.btn-add[data-id="' + id + '"]');
  for (var i = 0; i < allSame.length; i++) {
    allSame[i].classList.add('btn-add--added');
    allSame[i].textContent = '✓ Додано';
  }

  updateCartBadge();
  showToast('"' + title + '" додано до кошика 🛒');
}

// ── Фільтри жанрів 
function buildGenreFilters(books) {
  var catalogGrid = document.getElementById('catalogGrid');
  if (!catalogGrid) return;

  // Збираємо унікальні жанри через for (Завдання 1)
  var genres = ['all'];
  for (var i = 0; i < books.length; i++) {
    var alreadyIn = false;
    for (var g = 0; g < genres.length; g++) {
      if (genres[g] === books[i].genre) { alreadyIn = true; break; }
    }
    if (!alreadyIn) genres.push(books[i].genre);
  }

  var wrap       = document.createElement('div');
  wrap.className = 'genre-filters';

  // Завдання 1+2: for для генерації кнопок + обробники подій
  for (var i = 0; i < genres.length; i++) {
    var btn           = document.createElement('button');
    btn.className     = 'genre-btn' + (i === 0 ? ' active' : '');
    btn.dataset.genre = genres[i];
    btn.textContent   = genres[i] === 'all' ? 'Всі' : genres[i];
    wrap.appendChild(btn);
  }

  catalogGrid.parentNode.insertBefore(wrap, catalogGrid);

  // Завдання 2: querySelectorAll + for для обробників фільтрів
  var filterBtns = wrap.querySelectorAll('.genre-btn');
  for (var j = 0; j < filterBtns.length; j++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        for (var x = 0; x < filterBtns.length; x++) filterBtns[x].classList.remove('active');
        btn.classList.add('active');
        renderCatalog(books, btn.dataset.genre);
      });
    })(filterBtns[j]);
  }
}

//  Хелпери кошика 
function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function addToCart(item) {
  var cart = getCart();
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === item.id) {
      cart[i].qty += 1;
      localStorage.setItem('cart', JSON.stringify(cart));
      return;
    }
  }
  cart.push(item);
  localStorage.setItem('cart', JSON.stringify(cart));
}

function isInCart(id) {
  var cart = getCart();
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === id) return true;
  }
  return false;
}

//  Зірочки рейтингу
function buildStars(rating) {
  var full  = Math.floor(rating);
  var empty = 5 - full;
  var s     = '';
  for (var i = 0; i < full;  i++) s += '★';
  for (var i = 0; i < empty; i++) s += '☆';
  return s;
}