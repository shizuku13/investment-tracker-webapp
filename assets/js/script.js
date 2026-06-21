/* ============================================================
   FinanceTrackerFF — Живі ціни з API

   Криптовалюти : CoinGecko API (безкоштовний, без ключа)
   Акції та ETF : Finnhub API   (безкоштовний ключ, 60 запитів/хв)

   Реєстрація Finnhub: https://finnhub.io/register
   ============================================================ */

// ===================== НАЛАШТУВАННЯ =====================

// Ключ Finnhub API завантажується з config.js

// Інтервал автооновлення (мілісекунди)
var UPDATE_INTERVAL = 60000; // 1 хвилина

// ===================== ДОПОМІЖНІ ФУНКЦІЇ =====================
// formatPrice() та formatChange() — завантажуються з config.js

/**
 * Додає коротку "спалах"-анімацію при оновленні ціни
 */
function flashElement(el) {
  el.classList.add('price-flash');
  setTimeout(function () {
    el.classList.remove('price-flash');
  }, 800);
}

/**
 * Оновлює мітку "Оновлено о HH:MM:SS"
 */
function updateTimestamp(elementId) {
  var el = document.getElementById(elementId);
  if (el) {
    el.textContent = '• ' + new Date().toLocaleTimeString();
  }
}

// ===================== КРИПТОВАЛЮТИ — CoinGecko API =====================
//
// Endpoint: GET /api/v3/simple/price
// Параметри:
//   ids                  — перелік монет через кому
//   vs_currencies        — базова валюта (usd)
//   include_24hr_change  — включити 24-годинну зміну (%)
//
// Безкоштовний, без API-ключа. Ліміт ~30 запитів/хвилину.
// Документація: https://docs.coingecko.com/reference/simple-price
// ========================================================================

function fetchCryptoPrices() {
  var url =
    'https://api.coingecko.com/api/v3/simple/price' +
    '?ids=bitcoin,ethereum,tether,usd-coin' +
    '&vs_currencies=usd' +
    '&include_24hr_change=true';

  fetch(url)
    .then(function (response) {
      if (!response.ok) throw new Error('CoinGecko HTTP ' + response.status);
      return response.json();
    })
    .then(function (data) {
      var coins = ['bitcoin', 'ethereum', 'tether', 'usd-coin'];

      coins.forEach(function (coinId) {
        var row = document.querySelector('[data-coin="' + coinId + '"]');
        if (!row || !data[coinId]) return;

        var price = data[coinId].usd;
        var change = data[coinId].usd_24h_change || 0;

        // Оновлюємо ціну
        var priceEl = row.querySelector('.price-value strong');
        if (priceEl) {
          priceEl.textContent = formatPrice(price);
          flashElement(priceEl);
        }

        // Оновлюємо відсоток зміни та колір
        var changeEl = row.querySelector('.price-value span');
        if (changeEl) {
          changeEl.textContent = formatChange(change);
          changeEl.className =
            change >= 0 ? 'change--positive' : 'change--negative';
        }
      });

      updateTimestamp('crypto-update-time');
      console.log('✅ Крипто ціни оновлено');
    })
    .catch(function (error) {
      console.error('❌ Помилка крипто:', error.message);
    });
}

// ===================== АКЦІЇ ТА ETF — Finnhub API =====================
//
// Endpoint: GET /api/v1/quote
// Параметри:
//   symbol — тікер (наприклад AAPL)
//   token  — API-ключ
//
// Відповідь API:
//   c  — поточна ціна (current price)
//   d  — зміна за день ($)
//   dp — зміна за день (%)
//   h  — максимум дня (high)
//   l  — мінімум дня (low)
//   o  — ціна відкриття (open)
//   pc — попереднє закриття (previous close)
//
// Безкоштовний ключ: 60 запитів/хвилину.
// Документація: https://finnhub.io/docs/api/quote
// ========================================================================

var STOCK_SYMBOLS = ['AAPL', 'MSFT', 'GOOGL', 'NVDA', 'TSLA', 'SPY', 'QQQ', 'VOO', 'GLD'];

/**
 * Завантажує котирування одного символу з Finnhub
 */
function fetchStockQuote(symbol) {
  var url =
    'https://finnhub.io/api/v1/quote' +
    '?symbol=' + symbol +
    '&token=' + FINNHUB_API_KEY;

  return fetch(url).then(function (response) {
    if (!response.ok) throw new Error('Finnhub HTTP ' + response.status);
    return response.json();
  });
}

/**
 * Послідовно завантажує ціни всіх акцій/ETF
 * з невеликою затримкою між запитами (200мс).
 * Finnhub free: 60 запитів/хвилину — достатньо.
 */
function fetchAllStockPrices() {
  // Перевіряємо чи встановлено ключ
  if (!FINNHUB_API_KEY || FINNHUB_API_KEY === 'YOUR_FINNHUB_API_KEY') {
    console.warn(
      '⚠️ Встановіть ключ Finnhub API у script.js для отримання цін акцій/ETF.\n' +
      '   Безкоштовна реєстрація: https://finnhub.io/register'
    );
    return;
  }

  var index = 0;

  function fetchNext() {
    if (index >= STOCK_SYMBOLS.length) {
      updateTimestamp('stock-update-time');
      console.log('✅ Ціни акцій/ETF оновлено');
      return;
    }

    var symbol = STOCK_SYMBOLS[index];
    index++;

    fetchStockQuote(symbol)
      .then(function (data) {
        var card = document.querySelector('[data-symbol="' + symbol + '"]');

        // data.c === 0 означає ринок закритий або символ не знайдено
        if (!card || !data.c) {
          setTimeout(fetchNext, 200);
          return;
        }

        var priceEl = card.querySelector('.rate');
        var changeEl = card.querySelector('.change');

        if (priceEl) {
          priceEl.textContent = formatPrice(data.c);
          flashElement(priceEl);
        }

        if (changeEl) {
          var dp = data.dp || 0;
          changeEl.textContent = formatChange(dp);
          changeEl.className = 'change ' + (dp >= 0 ? 'positive' : 'negative');
        }

        setTimeout(fetchNext, 200);
      })
      .catch(function (error) {
        console.error('❌ Помилка для ' + symbol + ':', error.message);
        setTimeout(fetchNext, 200);
      });
  }

  fetchNext();
}

// ===================== CSS АНІМАЦІЯ =====================

/**
 * Вставляє CSS @keyframes для "спалах"-ефекту при оновленні ціни.
 * Ціна коротко підсвічується зеленим кольором.
 */
function injectFlashStyles() {
  var style = document.createElement('style');
  style.textContent =
    '@keyframes priceFlash {' +
    '  0%   { color: #10b981; text-shadow: 0 0 8px rgba(16,185,129,0.4); }' +
    '  100% { color: inherit; text-shadow: none; }' +
    '}' +
    '.price-flash {' +
    '  animation: priceFlash 0.8s ease-out;' +
    '}';
  document.head.appendChild(style);
}

// ===================== ПЕРЕХІД НА MARKETS =====================
// При кліку на крипто/акції/ETF → markets.html?type=...&id=...&symbol=...

function initClickToMarkets() {
  // Крипто рядки (.price-row[data-coin])
  var cryptoRows = document.querySelectorAll('.price-row[data-coin]');
  cryptoRows.forEach(function (row) {
    row.style.cursor = 'pointer';
    row.addEventListener('click', function () {
      var coinId = row.getAttribute('data-coin');
      var symbol = row.querySelector('small') ? row.querySelector('small').textContent : '';
      var name = row.querySelector('strong') ? row.querySelector('strong').textContent : '';
      window.location.href = 'markets.html?type=crypto&id=' + coinId + '&symbol=' + symbol + '&name=' + encodeURIComponent(name);
    });
  });

  // Акції та ETF картки (.card[data-symbol])
  var stockCards = document.querySelectorAll('.card[data-symbol]');
  stockCards.forEach(function (card) {
    card.style.cursor = 'pointer';
    card.addEventListener('click', function () {
      var symbol = card.getAttribute('data-symbol');
      var name = card.querySelector('h4') ? card.querySelector('h4').textContent : symbol;
      // ETF символи: SPY, QQQ, VOO, GLD
      var etfSymbols = ['SPY', 'QQQ', 'VOO', 'VTI', 'GLD', 'IWM', 'EEM', 'AGG'];
      var type = etfSymbols.indexOf(symbol) >= 0 ? 'etf' : 'stock';
      window.location.href = 'markets.html?type=' + type + '&id=' + symbol + '&symbol=' + symbol + '&name=' + encodeURIComponent(name);
    });
  });
}

// ===================== БУРГЕР-МЕНЮ (ЛР8: classList.toggle) =====================

function initBurgerMenu() {
  var burgerBtn = document.getElementById('burgerBtn');
  var mainNav = document.getElementById('mainNav');

  if (!burgerBtn || !mainNav) return;

  // classList.toggle — перемикає видимість навігації на мобільних
  burgerBtn.addEventListener('click', function () {
    mainNav.classList.toggle('nav--open');
    burgerBtn.classList.toggle('burger--active');
  });
}

// ===================== ЛР9: GET-ЗАПИТ — LATEST NEWS =====================
//
// Endpoint: GET https://finnhub.io/api/v1/news
// Параметри:
//   category — тип новин (general, forex, crypto, merger)
//   token    — API-ключ (з config.js)
//
// Відповідь API (масив об'єктів):
//   headline — заголовок новини
//   summary  — короткий опис
//   source   — джерело (Reuters, Yahoo Finance тощо)
//   image    — URL зображення
//   url      — посилання на повну статтю
//   datetime — час публікації (Unix timestamp)
//
// Використовуємо async/await синтаксис.
// Обробка помилок через try/catch.
// ========================================================================

var allNews = [];        // Масив усіх завантажених новин
var newsCurrentPage = 1;
var NEWS_PER_PAGE = 6;

/**
 * Створює стабільний ID новини для локального роутингу на news.html
 */
function buildNewsId(article) {
  var base = (article.headline || 'news').toLowerCase();
  var slug = base
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 60);

  return String(article.datetime || Date.now()) + '-' + (slug || 'news-item');
}

/**
 * Зберігає новину в localStorage, щоб показати повну версію на news.html
 */
function persistNewsArticle(article) {
  if (!article) return null;

  var newsId = buildNewsId(article);

  try {
    var storageKey = 'ft_news_items';
    var stored = localStorage.getItem(storageKey);
    var parsed = stored ? JSON.parse(stored) : {};

    parsed[newsId] = Object.assign({}, article, {
      id: newsId,
      headline: article.headline || 'Untitled news',
      summary: article.summary || '',
      source: article.source || 'News',
      image: article.image || '',
      url: article.url || '',
      datetime: article.datetime || Math.floor(Date.now() / 1000)
    });

    localStorage.setItem(storageKey, JSON.stringify(parsed));
  } catch (error) {
    console.warn('⚠️ Не вдалося зберегти новину в localStorage:', error.message);
  }

  return newsId;
}

/**
 * ЛР9: Завантажує новини з Finnhub API (GET-запит)
 * та рендерить їх як картки в DOM.
 *
 * @param {number} page — номер сторінки для пагінації
 */
async function loadPosts(page) {
  var newsContainer = document.getElementById('newsCards');
  var errorBlock = document.getElementById('newsError');
  var loadMoreBtn = document.getElementById('loadMoreBtn');

  if (!newsContainer) return;

  try {
    // Якщо новини ще не завантажено — робимо GET-запит
    if (allNews.length === 0) {
      var url =
        'https://finnhub.io/api/v1/news' +
        '?category=general' +
        '&token=' + FINNHUB_API_KEY;

      // async/await — виконуємо GET-запит
      var response = await fetch(url);

      // Перевіряємо HTTP-статус
      if (!response.ok) {
        throw new Error('HTTP помилка: ' + response.status);
      }

      allNews = await response.json();
    }

    // Пагінація: вирізаємо потрібну порцію
    var start = (page - 1) * NEWS_PER_PAGE;
    var end = start + NEWS_PER_PAGE;
    var pageNews = allNews.slice(start, end);

    // Якщо новин більше немає — деактивуємо кнопку
    if (pageNews.length === 0 || end >= allNews.length) {
      if (loadMoreBtn) {
        loadMoreBtn.textContent = 'No more news';
        loadMoreBtn.disabled = true;
      }
      if (pageNews.length === 0) return;
    }

    // Ховаємо помилку якщо вона показувалась
    if (errorBlock) errorBlock.style.display = 'none';

    // Рендеримо картки у DOM
    pageNews.forEach(function (article) {
      var newsId = persistNewsArticle(article);
      var card = document.createElement('a');
      card.className = 'news-card';
      card.href = 'news.html?id=' + encodeURIComponent(newsId || '');
      card.addEventListener('click', function () {
        try {
          sessionStorage.setItem('ft_news_selected', JSON.stringify(article));
        } catch (error) {
          console.warn('⚠️ Не вдалося зберегти вибрану новину:', error.message);
        }
      });

      // Форматуємо дату з Unix timestamp
      var date = new Date(article.datetime * 1000);
      var dateStr = date.toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });

      // Обрізаємо summary до 150 символів
      var summary = article.summary || '';
      if (summary.length > 150) {
        summary = summary.substring(0, 150) + '…';
      }

      // Зображення: перевіряємо чи це справжнє фото статті,
      // а не логотип джерела (finnhub часто повертає лише логотип)
      var isRealImage = article.image
        && article.image.indexOf('finnhub.io/file/finnhub/logo') === -1
        && article.image.indexOf('bloomberglp.com/company') === -1;

      var imgHtml;
      if (isRealImage) {
        imgHtml = '<img class="news-card__img" src="' + article.image + '" alt="" onerror="this.parentElement.querySelector(\'.news-card__placeholder\') ? this.parentElement.querySelector(\'.news-card__placeholder\').style.display=\'flex\' : null; this.style.display=\'none\'">'
          + '<div class="news-card__placeholder" style="display:none">📰</div>';
      } else {
        imgHtml = '<div class="news-card__placeholder">📰</div>';
      }

      card.innerHTML =
        imgHtml +
        '<div class="news-card__content">' +
        '<span class="news-card__source">' + (article.source || 'News') + ' • ' + dateStr + '</span>' +
        '<div class="news-card__title">' + article.headline + '</div>' +
        '<div class="news-card__body">' + summary + '</div>' +
        '</div>';

      newsContainer.appendChild(card);
    });

    console.log('✅ Новини завантажено (сторінка ' + page + ', ' + pageNews.length + ' статей)');

  } catch (error) {
    // ЛР9: Обробка помилок — показуємо повідомлення в DOM
    console.error('❌ Помилка завантаження новин:', error.message);
    if (errorBlock) {
      errorBlock.style.display = 'block';
      errorBlock.textContent = '⚠️ Unable to load news: ' + error.message;
    }
  }
}

// ===================== ЛР9: ВАЛІДАЦІЯ КОНТАКТНОЇ ФОРМИ =====================
//
// Перевірка полів перед POST-відправкою:
//   Name    — не порожнє, ≥2 символи
//   Email   — не порожнє, regex формат
//   Subject — не порожнє
//   Message — не порожнє, ≥10 символів
//
// При помилці: classList.add('input--error') + текст помилки у .field-error
// ============================================================================

/**
 * ЛР9: Валідація форми контакту.
 * Перевіряє кожне поле та підсвічує помилки.
 * Повертає true якщо всі поля валідні.
 */
function validateContactForm() {
  var valid = true;

  var nameInput = document.getElementById('contactName');
  var emailInput = document.getElementById('contactEmail');
  var subjectInput = document.getElementById('contactSubject');
  var messageInput = document.getElementById('contactMessage');

  var nameError = document.getElementById('contactNameError');
  var emailError = document.getElementById('contactEmailError');
  var subjectError = document.getElementById('contactSubjectError');
  var messageError = document.getElementById('contactMessageError');

  // Очищення попередніх помилок
  clearContactErrors();

  // ----- Перевірка імені -----
  var name = nameInput.value.trim();
  if (name === '') {
    showContactError(nameInput, nameError, 'Please enter your name');
    valid = false;
  } else if (name.length < 2) {
    showContactError(nameInput, nameError, 'Name must be at least 2 characters');
    valid = false;
  }

  // ----- Перевірка email -----
  var email = emailInput.value.trim();
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === '') {
    showContactError(emailInput, emailError, 'Please enter your email');
    valid = false;
  } else if (!emailRegex.test(email)) {
    showContactError(emailInput, emailError, 'Invalid email format (e.g. user@domain.com)');
    valid = false;
  }

  // ----- Перевірка теми -----
  var subject = subjectInput.value.trim();
  if (subject === '') {
    showContactError(subjectInput, subjectError, 'Please enter a subject');
    valid = false;
  }

  // ----- Перевірка повідомлення -----
  var message = messageInput.value.trim();
  if (message === '') {
    showContactError(messageInput, messageError, 'Please enter your message');
    valid = false;
  } else if (message.length < 10) {
    showContactError(messageInput, messageError, 'Message must be at least 10 characters');
    valid = false;
  }

  return valid;
}

/**
 * Підсвічує поле помилкою (classList.add) та показує текст.
 */
function showContactError(input, errorSpan, message) {
  input.classList.add('input--error');
  errorSpan.textContent = message;
}

/**
 * Очищає всі помилки контактної форми.
 */
function clearContactErrors() {
  var inputs = document.querySelectorAll('#contactForm input, #contactForm textarea');
  inputs.forEach(function (input) {
    input.classList.remove('input--error');
  });

  var errors = document.querySelectorAll('#contactForm .field-error');
  errors.forEach(function (span) {
    span.textContent = '';
  });
}

// ===================== ЛР9: POST-ЗАПИТ — ВІДПРАВКА ФОРМИ =====================
//
// Endpoint: POST https://jsonplaceholder.typicode.com/posts
// Body: JSON { name, email, subject, message }
//
// JSONPlaceholder приймає POST та повертає створений об'єкт з id,
// але реально не зберігає.
//
// Використовуємо async/await + try/catch.
// ===============================================================================

/**
 * ЛР9: Відправка даних форми через POST fetch.
 * Без перезавантаження сторінки.
 *
 * @param {Object} data — { name, email, subject, message }
 */
async function submitContactForm(data) {
  var resultContainer = document.getElementById('contactResult');
  var submitBtn = document.getElementById('contactSubmitBtn');

  // Блокуємо кнопку на час відправки
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  try {
    // async/await — POST-запит з JSON body
    var response = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8'
      },
      body: JSON.stringify({
        title: data.subject,
        body: data.message,
        userId: 1,
        // Додаткові поля для наочності
        name: data.name,
        email: data.email
      })
    });

    if (!response.ok) {
      throw new Error('Server error: ' + response.status);
    }

    var result = await response.json();

    // ЛР9: Показуємо успішне повідомлення у DOM
    resultContainer.innerHTML =
      '<div class="form-success">' +
      '✅ Message sent successfully!<br>' +
      '<small>Server response ID: ' + result.id + '</small>' +
      '</div>';

    // Очищаємо форму
    document.getElementById('contactForm').reset();
    clearContactErrors();

    console.log('✅ Форму відправлено, відповідь:', result);

  } catch (error) {
    // ЛР9: Обробка помилок — показуємо повідомлення у DOM
    console.error('❌ Помилка відправки форми:', error.message);
    resultContainer.innerHTML =
      '<div class="form-error-msg">' +
      '❌ Failed to send message: ' + error.message +
      '</div>';
  } finally {
    // Розблоковуємо кнопку
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message →';
  }
}

// ===================== ЛР10 ЗАВДАННЯ 4: ФІЛЬТРАЦІЯ КАРТОК (ПОШУК) =====================
//
// При введенні тексту в поле #marketSearchInput
// проходимо по всіх .card[data-symbol] та показуємо/ховаємо картки.
//
// Використовується:
//   - addEventListener('input') — подія введення
//   - querySelectorAll — пошук елементів
//   - forEach — цикл по картках
//   - includes() — порівняння рядків
//   - style.display — приховування/показ
// ========================================================================

function initMarketSearch() {
  var searchInput = document.getElementById('marketSearchInput');
  if (!searchInput) return;

  searchInput.addEventListener('input', function () {
    var query = searchInput.value.trim().toLowerCase();
    var cards = document.querySelectorAll('#market .card[data-symbol]');

    // ЛР10: Цикл forEach по картках
    cards.forEach(function (card) {
      var symbol = card.getAttribute('data-symbol').toLowerCase();
      var nameEl = card.querySelector('h4');
      var name = nameEl ? nameEl.textContent.toLowerCase() : '';

      // ЛР10: Умова — перевірка чи містить тікер/назва текст пошуку
      if (query === '' || symbol.includes(query) || name.includes(query)) {
        card.style.display = '';  // показуємо
      } else {
        card.style.display = 'none';  // ховаємо
      }
    });
  });
}

// ===================== ЛР10 ЗАВДАННЯ 5: РОБОТА З JSON =====================
//
// Локальний JSON-масив інвестиційних стратегій.
// Використовується:
//   - forEach — цикл по масиву
//   - document.createElement() — створення HTML-елементів
//   - appendChild() — додавання в DOM
//   - innerHTML — вставка HTML-вмісту
// ========================================================================

var STRATEGIES_DATA = [
  {
    "icon": "📈",
    "title": "Growth Investing",
    "risk": "High",
    "horizon": "5–10 years",
    "description": "Focus on companies with above-average revenue and earnings growth. Targets tech, biotech, and innovative sectors.",
    "assets": ["NVDA", "TSLA", "AMZN"]
  },
  {
    "icon": "💰",
    "title": "Dividend Income",
    "risk": "Low",
    "horizon": "3–5 years",
    "description": "Invest in established companies that pay regular dividends. Generates passive income over time.",
    "assets": ["AAPL", "MSFT", "VOO"]
  },
  {
    "icon": "⚖️",
    "title": "Balanced Portfolio",
    "risk": "Medium",
    "horizon": "3–7 years",
    "description": "Mix of stocks, bonds, and ETFs for steady returns. Classic 60/40 allocation for moderate risk tolerance.",
    "assets": ["SPY", "AGG", "GLD"]
  },
  {
    "icon": "₿",
    "title": "Crypto DCA",
    "risk": "High",
    "horizon": "2–5 years",
    "description": "Dollar-cost averaging into top cryptocurrencies. Reduces volatility impact through regular purchases.",
    "assets": ["BTC", "ETH", "SOL"]
  },
  {
    "icon": "🌍",
    "title": "Global Diversification",
    "risk": "Medium",
    "horizon": "5–15 years",
    "description": "Spread investments across international markets and emerging economies for geographic diversification.",
    "assets": ["VTI", "EEM", "IWM"]
  },
  {
    "icon": "🛡️",
    "title": "Safe Haven",
    "risk": "Low",
    "horizon": "1–3 years",
    "description": "Capital preservation through gold, bonds, and stablecoins. Ideal during market uncertainty and high volatility.",
    "assets": ["GLD", "AGG", "USDT"]
  }
];

/**
 * ЛР10 Завдання 5: Рендеринг JSON-масиву у DOM.
 * Проходить циклом (forEach) по STRATEGIES_DATA,
 * створює HTML-елементи (createElement),
 * додає їх у DOM (appendChild).
 */
function renderStrategies() {
  var container = document.getElementById('strategiesContainer');
  if (!container) return;

  // ЛР10: Цикл forEach по JSON-масиву
  STRATEGIES_DATA.forEach(function (strategy) {
    // ЛР10: createElement — створюємо картку
    var card = document.createElement('div');
    card.className = 'card strategy-card';

    // ЛР10: Умова — колір рівня ризику
    var riskColor;
    if (strategy.risk === 'Low') {
      riskColor = '#10b981';  // зелений
    } else if (strategy.risk === 'Medium') {
      riskColor = '#f59e0b';  // жовтий
    } else {
      riskColor = '#ef4444';  // червоний
    }

    // ЛР10: Цикл map — створюємо бейджі активів
    var assetBadges = strategy.assets.map(function (asset) {
      return '<span style="' +
        'display:inline-block;' +
        'padding:2px 10px;' +
        'background:rgba(16,185,129,0.12);' +
        'color:#10b981;' +
        'border-radius:6px;' +
        'font-size:12px;' +
        'font-weight:600;' +
        '">' + asset + '</span>';
    }).join(' ');

    // innerHTML — вставляємо HTML-вміст
    card.innerHTML =
      '<div style="font-size:36px; margin-bottom:12px;">' + strategy.icon + '</div>' +
      '<h3 style="font-weight:700; color:#fff; margin-bottom:8px;">' + strategy.title + '</h3>' +
      '<div style="display:flex; gap:12px; margin-bottom:12px;">' +
        '<span style="font-size:12px; color:' + riskColor + '; font-weight:600;">' +
          '● Risk: ' + strategy.risk +
        '</span>' +
        '<span style="font-size:12px; color:#94a3b8;">' +
          '⏳ ' + strategy.horizon +
        '</span>' +
      '</div>' +
      '<p style="color:#94a3b8; font-size:14px; line-height:1.6; margin-bottom:14px;">' +
        strategy.description +
      '</p>' +
      '<div style="display:flex; gap:6px; flex-wrap:wrap;">' + assetBadges + '</div>';

    // ЛР10: appendChild — додаємо в DOM
    container.appendChild(card);
  });

  console.log('✅ Strategies завантажено з JSON (' + STRATEGIES_DATA.length + ' стратегій)');
}

// ===================== ЗАПУСК =====================

document.addEventListener('DOMContentLoaded', function () {
  // 1. Додаємо CSS-анімацію
  injectFlashStyles();

  // 2. Бургер-меню (classList.toggle)
  initBurgerMenu();

  // 3. Завантажуємо ціни одразу
  fetchCryptoPrices();
  fetchAllStockPrices();

  // 4. Автооновлення кожні 60 секунд
  setInterval(fetchCryptoPrices, UPDATE_INTERVAL);
  setInterval(fetchAllStockPrices, UPDATE_INTERVAL);

  // 5. Клік по активу → перехід на Markets
  initClickToMarkets();

  // ===================== ЛР10 ЗАВДАННЯ 4 & 5 =====================

  // Завдання 4: Ініціалізація фільтрації карток за пошуком
  initMarketSearch();

  // Завдання 5: Рендеринг JSON-масиву стратегій в DOM
  renderStrategies();

  // ===================== ЛР9: ІНІЦІАЛІЗАЦІЯ =====================

  // 6. GET-запит: завантажуємо новини при відкритті сторінки
  loadPosts(newsCurrentPage);

  // 7. Кнопка «Load More» — довантаження наступної сторінки
  var loadMoreBtn = document.getElementById('loadMoreBtn');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', function () {
      newsCurrentPage++;
      loadPosts(newsCurrentPage);
    });
  }

  // 8. Обробник форми: валідація → POST-запит
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    // submit — preventDefault запобігає перезавантаженню
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      // Очищаємо попередній результат
      var resultContainer = document.getElementById('contactResult');
      if (resultContainer) resultContainer.innerHTML = '';

      // ЛР9: Валідація перед відправкою
      var isValid = validateContactForm();

      if (isValid) {
        // ЛР9: POST-запит через fetch
        submitContactForm({
          name: document.getElementById('contactName').value.trim(),
          email: document.getElementById('contactEmail').value.trim(),
          subject: document.getElementById('contactSubject').value.trim(),
          message: document.getElementById('contactMessage').value.trim()
        });
      }
    });

    // Очищення помилки при введенні (input event)
    var contactInputs = document.querySelectorAll('#contactForm input, #contactForm textarea');
    contactInputs.forEach(function (input) {
      input.addEventListener('input', function () {
        input.classList.remove('input--error');
        var errorSpan = input.parentElement.querySelector('.field-error');
        if (errorSpan) errorSpan.textContent = '';
      });
    });
  }

  console.log(
    '🚀 FinanceTrackerFF запущено. Оновлення кожні ' +
    (UPDATE_INTERVAL / 1000) + ' сек.'
  );
});

