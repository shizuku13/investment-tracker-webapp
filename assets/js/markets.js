/* ============================================================
   FinanceTrackerFF — Markets Page JavaScript

   Курси валют : ExchangeRate API (безкоштовний, без ключа)
   Криптовалюти : CoinGecko API   (безкоштовний, без ключа)
   Акції та ETF : Finnhub API     (безкоштовний ключ, 60 запитів/хв)
   Графік       : Chart.js         (CDN)

   Реєстрація Finnhub: https://finnhub.io/register
   ============================================================ */

// ===================== НАЛАШТУВАННЯ =====================

// Ключ Finnhub API завантажується з config.js

// ===================== СПИСКИ АКТИВІВ =====================

var CRYPTO_LIST = [
  { id: 'bitcoin',      symbol: 'BTC',  name: 'Bitcoin',    color: '#f7931a' },
  { id: 'ethereum',     symbol: 'ETH',  name: 'Ethereum',   color: '#627eea' },
  { id: 'binancecoin',  symbol: 'BNB',  name: 'BNB',        color: '#f3ba2f' },
  { id: 'solana',       symbol: 'SOL',  name: 'Solana',     color: '#9945ff' },
  { id: 'ripple',       symbol: 'XRP',  name: 'XRP',        color: '#00aae4' },
  { id: 'cardano',      symbol: 'ADA',  name: 'Cardano',    color: '#0033ad' },
  { id: 'dogecoin',     symbol: 'DOGE', name: 'Dogecoin',   color: '#c2a633' },
  { id: 'avalanche-2',  symbol: 'AVAX', name: 'Avalanche',  color: '#e84142' },
  { id: 'polkadot',     symbol: 'DOT',  name: 'Polkadot',   color: '#e6007a' },
  { id: 'chainlink',    symbol: 'LINK', name: 'Chainlink',  color: '#2a5ada' }
];

var STOCK_LIST = [
  { symbol: 'AAPL',  name: 'Apple Inc.' },
  { symbol: 'MSFT',  name: 'Microsoft Corp.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'AMZN',  name: 'Amazon.com Inc.' },
  { symbol: 'NVDA',  name: 'NVIDIA Corp.' },
  { symbol: 'TSLA',  name: 'Tesla Inc.' },
  { symbol: 'META',  name: 'Meta Platforms' },
  { symbol: 'NFLX',  name: 'Netflix Inc.' }
];

var ETF_LIST = [
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF' },
  { symbol: 'QQQ', name: 'Invesco QQQ Trust' },
  { symbol: 'VOO', name: 'Vanguard S&P 500 ETF' },
  { symbol: 'VTI', name: 'Vanguard Total Stock Market' },
  { symbol: 'GLD', name: 'SPDR Gold Shares' },
  { symbol: 'IWM', name: 'iShares Russell 2000' },
  { symbol: 'EEM', name: 'iShares MSCI Emerging Mkts' },
  { symbol: 'AGG', name: 'iShares Core U.S. Bond' }
];

// ===================== СТАН =====================

var chart = null;              // Chart.js об'єкт
var currentAsset = null;       // Вибраний актив { type, id, symbol, name }
var currentDays = 7;           // Поточний період графіка

// ===================== ДОПОМІЖНІ ФУНКЦІЇ =====================
// formatPrice() та formatChange() — завантажуються з config.js

// ===================== КУРСИ ВАЛЮТ =====================
// ExchangeRate API — безкоштовний, без ключа

function fetchCurrencyRates() {
  fetch('https://open.er-api.com/v6/latest/USD')
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (!data.rates) return;

      var uah = data.rates.UAH;
      var eur = data.rates.EUR;

      document.getElementById('usd-uah').textContent = uah.toFixed(2);
      document.getElementById('eur-uah').textContent = (uah / eur).toFixed(2);
      document.getElementById('eur-usd').textContent = (1 / eur).toFixed(4);

      console.log('✅ Валютні курси оновлено');
    })
    .catch(function (err) {
      console.error('❌ Помилка валютних курсів:', err.message);
    });
}

// ===================== КРИПТОВАЛЮТИ =====================
// CoinGecko API — безкоштовний, без ключа

function fetchCryptoPrices() {
  var ids = CRYPTO_LIST.map(function (c) { return c.id; }).join(',');
  var url = 'https://api.coingecko.com/api/v3/simple/price'
    + '?ids=' + ids
    + '&vs_currencies=usd'
    + '&include_24hr_change=true';

  fetch(url)
    .then(function (res) { return res.json(); })
    .then(function (data) {
      var container = document.getElementById('crypto-list');
      container.innerHTML = '';

      CRYPTO_LIST.forEach(function (coin) {
        if (!data[coin.id]) return;

        var price = data[coin.id].usd;
        var change = data[coin.id].usd_24h_change || 0;

        var row = createAssetRow(
          coin.symbol, coin.name, price, change, coin.color, 'crypto', coin.id
        );
        container.appendChild(row);
      });

      console.log('✅ Крипто ціни оновлено');
    })
    .catch(function (err) {
      console.error('❌ Помилка крипто:', err.message);
      document.getElementById('crypto-list').innerHTML =
        '<div class="asset-loading">Failed to load crypto prices</div>';
    });
}

// ===================== АКЦІЇ / ETF — Finnhub API =====================
//
// Універсальна функція для завантаження котирувань (акції та ETF).
// Endpoint: GET /api/v1/quote  |  Відповідь: c (ціна), dp (зміна %)
// Безкоштовний ключ: 60 запитів/хвилину.

function fetchFinnhubPrices(list, containerId, type, label) {
  if (!FINNHUB_API_KEY || FINNHUB_API_KEY === 'YOUR_FINNHUB_API_KEY') {
    document.getElementById(containerId).innerHTML =
      '<div class="asset-loading">Set FINNHUB_API_KEY in config.js</div>';
    return;
  }

  var container = document.getElementById(containerId);
  container.innerHTML = '';
  var index = 0;

  function fetchNext() {
    if (index >= list.length) {
      console.log('✅ Ціни ' + label + ' оновлено');
      return;
    }

    var item = list[index];
    index++;

    var url = 'https://finnhub.io/api/v1/quote?symbol=' + item.symbol
      + '&token=' + FINNHUB_API_KEY;

    fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.c && data.c > 0) {
          var row = createAssetRow(
            item.symbol, item.name, data.c, data.dp || 0,
            '#334155', type, item.symbol
          );
          container.appendChild(row);
        }
        setTimeout(fetchNext, 200);
      })
      .catch(function (err) {
        console.error('❌ ' + item.symbol + ':', err.message);
        setTimeout(fetchNext, 200);
      });
  }

  fetchNext();
}

// ===================== СТВОРЕННЯ РЯДКА АКТИВУ =====================

function createAssetRow(symbol, name, price, change, color, type, id) {
  var row = document.createElement('div');
  row.className = 'asset-row';
  row.setAttribute('data-type', type);
  row.setAttribute('data-id', id);

  row.onclick = function () {
    selectAsset(type, id, symbol, name);
  };

  var changeClass = change >= 0 ? 'positive' : 'negative';

  row.innerHTML =
    '<div class="asset-name">' +
      '<div class="asset-icon" style="background:' + color + '">' +
        symbol.substring(0, 2) +
      '</div>' +
      '<div>' +
        '<strong>' + symbol + '</strong>' +
        '<small>' + name + '</small>' +
      '</div>' +
    '</div>' +
    '<div class="asset-price-cell">' + formatPrice(price) + '</div>' +
    '<div class="asset-change-cell ' + changeClass + '">' +
      formatChange(change) +
    '</div>';

  return row;
}

// ===================== ВИБІР АКТИВУ =====================

function selectAsset(type, id, symbol, name) {
  currentAsset = { type: type, id: id, symbol: symbol, name: name };

  document.getElementById('chart-title').textContent = name + ' (' + symbol + ')';

  document.querySelectorAll('.asset-row').forEach(function (r) {
    r.classList.remove('active');
  });
  var activeRow = document.querySelector('.asset-row[data-id="' + id + '"]');
  if (activeRow) activeRow.classList.add('active');

  fetchChartData();

  document.querySelector('.chart-section').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });

  var addContainer = document.getElementById('add-portfolio-container');
  if (addContainer) {
      addContainer.classList.remove('u-d-none');
      addContainer.style.display = 'flex';
  }
}

// ===================== ДАНІ ГРАФІКА =====================

function fetchChartData() {
  if (!currentAsset) return;

  if (currentAsset.type === 'crypto') {
    fetchCryptoChart(currentAsset.id, currentDays);
  } else if (currentAsset.type === 'stock' || currentAsset.type === 'etf') {
    fetchStockChart(currentAsset.symbol, currentDays);
  }
}

/**
 * Графік крипто — CoinGecko /coins/{id}/market_chart
 */
function fetchCryptoChart(coinId, days) {
  var url = 'https://api.coingecko.com/api/v3/coins/' + coinId
    + '/market_chart?vs_currency=usd&days=' + days;

  fetch(url)
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (!data.prices || data.prices.length === 0) return;

      var prices = data.prices;

      var labels = prices.map(function (p) {
        var d = new Date(p[0]);
        if (days <= 1) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (days <= 30) return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        return d.toLocaleDateString([], { month: 'short', year: '2-digit' });
      });
      var values = prices.map(function (p) { return p[1]; });

      var lastPrice = values[values.length - 1];
      var firstPrice = values[0];
      var pctChange = ((lastPrice - firstPrice) / firstPrice) * 100;

      document.getElementById('chart-price').textContent = formatPrice(lastPrice);
      var changeEl = document.getElementById('chart-change');
      changeEl.textContent = formatChange(pctChange);
      changeEl.className = pctChange >= 0 ? 'change--positive' : 'change--negative';

      renderChart(labels, values);
    })
    .catch(function (err) {
      console.error('❌ Помилка графіка крипто:', err.message);
    });
}

/**
 * Графік акцій/ETF — Twelve Data /time_series
 *
 * Finnhub free план НЕ підтримує /stock/candle (403),
 * тому графіки завантажуємо через Twelve Data API.
 * Ключ завантажується з config.js (TWELVEDATA_API_KEY).
 *
 * Endpoint: GET /time_series
 * Параметри: symbol, interval, outputsize, apikey
 * Відповідь: { values: [{ datetime, close, ... }], ... }
 */
function fetchStockChart(symbol, days) {
  if (!TWELVEDATA_API_KEY || TWELVEDATA_API_KEY === 'YOUR_TWELVEDATA_KEY') {
    console.warn('⚠️ Встановіть TWELVEDATA_API_KEY в config.js для графіків');
    return;
  }

  var interval, outputsize;

  if (days <= 1) {
    interval = '15min';
    outputsize = 96;
  } else if (days <= 7) {
    interval = '1h';
    outputsize = 168;
  } else if (days <= 30) {
    interval = '1day';
    outputsize = 30;
  } else {
    interval = '1week';
    outputsize = 52;
  }

  var url = 'https://api.twelvedata.com/time_series'
    + '?symbol=' + symbol
    + '&interval=' + interval
    + '&outputsize=' + outputsize
    + '&apikey=' + TWELVEDATA_API_KEY;

  console.log('📊 fetchStockChart:', symbol, interval, outputsize);

  fetch(url)
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (!data.values || data.values.length === 0) {
        console.warn('⚠️ Немає даних для графіка ' + symbol, data.message || '');
        return;
      }

      // API повертає від нових до старих — перевертаємо
      var reversed = data.values.slice().reverse();

      var labels = reversed.map(function (v) {
        var d = new Date(v.datetime);
        if (days <= 1) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (days <= 30) return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        return d.toLocaleDateString([], { month: 'short', year: '2-digit' });
      });
      var values = reversed.map(function (v) {
        return parseFloat(v.close);
      });

      var lastPrice = values[values.length - 1];
      var firstPrice = values[0];
      var pctChange = firstPrice ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0;

      document.getElementById('chart-price').textContent = formatPrice(lastPrice);
      var changeEl = document.getElementById('chart-change');
      changeEl.textContent = formatChange(pctChange);
      changeEl.className = pctChange >= 0 ? 'change--positive' : 'change--negative';

      renderChart(labels, values);
    })
    .catch(function (err) {
      console.error('❌ Помилка графіка акцій:', err.message);
    });
}

// ===================== РЕНДЕР ГРАФІКА (Chart.js) =====================

function renderChart(labels, values) {
  var ctx = document.getElementById('priceChart').getContext('2d');

  if (chart) chart.destroy();

  var gradient = ctx.createLinearGradient(0, 0, 0, 350);
  gradient.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
  gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        borderColor: '#10b981',
        backgroundColor: gradient,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: '#10b981',
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: '#1a2736',
          titleColor: '#94a3b8',
          bodyColor: '#ffffff',
          borderColor: '#1e2d3d',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            label: function (ctx) {
              return formatPrice(ctx.parsed.y);
            }
          }
        }
      },
      scales: {
        x: {
          display: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#64748b', maxTicksLimit: 8, font: { size: 11 } }
        },
        y: {
          display: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: '#64748b',
            font: { size: 11 },
            callback: function (val) {
              if (val >= 1000) return '$' + (val / 1000).toFixed(1) + 'K';
              return '$' + val.toFixed(2);
            }
          }
        }
      },
      interaction: { intersect: false, mode: 'index' }
    }
  });
}

// ===================== ВКЛАДКИ =====================

function initTabs() {
  var tabBtns = document.querySelectorAll('.tab-btn');
  var tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tab = btn.getAttribute('data-tab');

      tabBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      tabPanels.forEach(function (p) { p.classList.remove('active'); });
      document.getElementById('tab-' + tab).classList.add('active');
    });
  });
}

// ===================== КНОПКИ ПЕРІОДУ ГРАФІКА =====================

function initPeriodButtons() {
  var periodBtns = document.querySelectorAll('.period-btn');

  periodBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentDays = parseInt(btn.getAttribute('data-days'));

      periodBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      fetchChartData();
    });
  });
}

// ===================== ЗАПУСК =====================

document.addEventListener('DOMContentLoaded', function () {
  initTabs();
  initPeriodButtons();

  var addPortfolioBtn = document.getElementById('add-portfolio-btn');
  if (addPortfolioBtn) {
    addPortfolioBtn.addEventListener('click', function() {
      if (!currentAsset) return;
      var priceStr = document.getElementById('chart-price').textContent;
      var price = parseFloat(priceStr.replace(/[^0-9.-]+/g, ""));
      if (isNaN(price)) {
        alert("Wait for price to load");
        return;
      }
      var qtyInput = document.getElementById('portfolio-qty-input');
      if (!qtyInput || !qtyInput.value) {
        alert("Please enter a quantity!");
        return;
      }
      var qty = parseFloat(qtyInput.value);
      if (isNaN(qty) || qty <= 0) {
        alert("Invalid quantity!");
        return;
      }
      fetch('api/session.php').then(function(r) { return r.json(); }).then(function(data) {
        if (!data.logged_in) {
          alert("You must be logged in to add assets to your portfolio!");
          return;
        }
        var storageKey = 'financeTracker_portfolio_' + data.user.id;
        var portfolio = JSON.parse(localStorage.getItem(storageKey)) || [];
        portfolio.push({
          type: currentAsset.type,
          id: currentAsset.id,
          symbol: currentAsset.symbol,
          name: currentAsset.name,
          qty: qty,
          purchasePrice: price,
          date: new Date().toISOString()
        });
        localStorage.setItem(storageKey, JSON.stringify(portfolio));
        alert("Added " + qty + " " + currentAsset.symbol + " to your portfolio!");
      }).catch(function() {
        alert("Error verifying session!");
      });
    });
  }

  fetchCurrencyRates();
  fetchCryptoPrices();
  fetchFinnhubPrices(STOCK_LIST, 'stocks-list', 'stock', 'акцій');
  fetchFinnhubPrices(ETF_LIST, 'etf-list', 'etf', 'ETF');

  // Читаємо URL-параметри (від кліку на головній сторінці)
  // Формат: markets.html?type=crypto&id=bitcoin&symbol=BTC&name=Bitcoin
  var params = new URLSearchParams(window.location.search);
  var urlType = params.get('type');     // crypto | stock | etf
  var urlId = params.get('id');         // coinId або тікер
  var urlSymbol = params.get('symbol'); // BTC, AAPL, SPY...
  var urlName = params.get('name');     // Bitcoin, Apple Inc...

  if (urlType && urlId) {
    // Перемикаємо на потрібну вкладку
    var tabMap = { crypto: 'crypto', stock: 'stocks', etf: 'etf' };
    var tabName = tabMap[urlType] || 'crypto';
    var tabBtn = document.querySelector('.tab-btn[data-tab="' + tabName + '"]');
    if (tabBtn) tabBtn.click();

    // Чекаємо поки дані завантажаться, потім вибираємо актив
    setTimeout(function () {
      selectAsset(urlType, urlId, urlSymbol || urlId, urlName || urlSymbol || urlId);
    }, 2000);

    console.log('📌 Відкрито з головної:', urlType, urlSymbol);
  } else {
    // За замовчуванням — Bitcoin
    setTimeout(function () {
      selectAsset('crypto', 'bitcoin', 'BTC', 'Bitcoin');
    }, 1500);
  }

  console.log('🚀 Markets page запущено');
});
