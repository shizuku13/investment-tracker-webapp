/* ============================================================
   FinanceTrackerFF — Спільна конфігурація (ПРИКЛАД)
   ============================================================ */

// Finnhub API — котирування акцій/ETF (60 запитів/хв)
var FINNHUB_API_KEY = 'YOUR_FINNHUB_KEY_HERE';

// Twelve Data API — графіки акцій/ETF (800 запитів/день)
var TWELVEDATA_API_KEY = 'YOUR_TWELVEDATA_KEY_HERE';

// ===================== СПІЛЬНІ УТИЛІТИ =====================

function formatPrice(price) {
  if (price < 1) return '$' + price.toFixed(4);
  return '$' + price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatChange(change) {
  var sign = change >= 0 ? '+' : '';
  return sign + change.toFixed(2) + '%';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
