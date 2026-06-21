function initNewsBurgerMenu() {
  var burgerBtn = document.getElementById('burgerBtn');
  var mainNav = document.getElementById('mainNav');

  if (!burgerBtn || !mainNav) return;

  burgerBtn.addEventListener('click', function () {
    mainNav.classList.toggle('nav--open');
    burgerBtn.classList.toggle('burger--active');
  });
}

var NEWS_PER_PAGE = 9;
var newsListPage = 1;
var newsListItems = [];

function buildNewsId(article) {
  var base = (article.headline || 'news').toLowerCase();
  var slug = base
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 60);

  return String(article.datetime || Date.now()) + '-' + (slug || 'news-item');
}

function getNewsIdFromUrl() {
  var params = new URLSearchParams(window.location.search);
  return params.get('id') || '';
}

function getStoredNewsMap() {
  try {
    var raw = localStorage.getItem('ft_news_items');
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    console.warn('Unable to parse stored news:', error.message);
    return {};
  }
}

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
    console.warn('Unable to persist article:', error.message);
  }

  return newsId;
}

function getStoredNewsArray() {
  var map = getStoredNewsMap();
  return Object.keys(map)
    .map(function (key) { return map[key]; })
    .sort(function (a, b) {
      return Number(b.datetime || 0) - Number(a.datetime || 0);
    });
}

function getSelectedNewsFallback() {
  try {
    var raw = sessionStorage.getItem('ft_news_selected');
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn('Unable to parse selected news:', error.message);
    return null;
  }
}

// escapeHtml() is loaded globally from config.js

function setNewsPageMode(mode) {
  var detailCard = document.getElementById('newsDetailCard');
  var empty = document.getElementById('newsDetailEmpty');
  var listView = document.getElementById('newsListView');
  var backLink = document.getElementById('newsBackLink');

  if (detailCard) {
    detailCard.classList.remove('u-d-none');
    detailCard.style.display = mode === 'detail' ? 'grid' : 'none';
  }
  if (empty) {
    empty.classList.remove('u-d-none');
    empty.style.display = mode === 'empty' ? 'block' : 'none';
  }
  if (listView) {
    listView.classList.remove('u-d-none');
    listView.style.display = mode === 'list' ? 'block' : 'none';
  }
  if (backLink) backLink.style.display = mode === 'detail' ? 'inline-block' : 'none';
}

function buildNewsListCard(article) {
  var card = document.createElement('a');
  var newsId = persistNewsArticle(article);

  card.className = 'news-card';
  card.href = 'news.html?id=' + encodeURIComponent(newsId || '');

  card.addEventListener('click', function () {
    try {
      sessionStorage.setItem('ft_news_selected', JSON.stringify(article));
    } catch (error) {
      console.warn('Unable to store selected article:', error.message);
    }
  });

  var date = new Date((article.datetime || 0) * 1000);
  var dateStr = !isNaN(date.getTime())
    ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Unknown date';

  var summary = String(article.summary || article.content || '').trim();
  if (summary.length > 170) {
    summary = summary.substring(0, 170) + '…';
  }

  var imageHtml = article.image
    ? '<img class="news-card__img" src="' + escapeHtml(article.image) + '" alt="" onerror="this.parentElement.querySelector(\'.news-card__placeholder\') ? this.parentElement.querySelector(\'.news-card__placeholder\').style.display=\'flex\' : null; this.style.display=\'none\'">' +
      '<div class="news-card__placeholder" style="display:none">📰</div>'
    : '<div class="news-card__placeholder">📰</div>';

  card.innerHTML =
    imageHtml +
    '<div class="news-card__content">' +
      '<span class="news-card__source">' + escapeHtml(article.source || 'News') + ' • ' + escapeHtml(dateStr) + '</span>' +
      '<div class="news-card__title">' + escapeHtml(article.headline || 'Untitled news') + '</div>' +
      '<div class="news-card__body">' + escapeHtml(summary || 'No description available.') + '</div>' +
    '</div>';

  return card;
}

function renderNewsListPage(reset) {
  var cardsEl = document.getElementById('newsListCards');
  var loadMoreBtn = document.getElementById('newsListLoadMoreBtn');
  var errorEl = document.getElementById('newsListError');

  if (!cardsEl || !loadMoreBtn) return;

  if (reset) {
    cardsEl.innerHTML = '';
    if (errorEl) errorEl.style.display = 'none';
  }

  var start = (newsListPage - 1) * NEWS_PER_PAGE;
  var end = start + NEWS_PER_PAGE;
  var slice = newsListItems.slice(start, end);

  if (slice.length === 0 && newsListPage === 1) {
    if (errorEl) {
      errorEl.classList.remove('u-d-none');
      errorEl.style.display = 'block';
      errorEl.textContent = '⚠️ No news available right now.';
    }
    loadMoreBtn.style.display = 'none';
    return;
  }

  slice.forEach(function (article) {
    cardsEl.appendChild(buildNewsListCard(article));
  });

  if (end >= newsListItems.length) {
    loadMoreBtn.textContent = 'No more news';
    loadMoreBtn.disabled = true;
  } else {
    loadMoreBtn.textContent = 'Load More ↓';
    loadMoreBtn.disabled = false;
  }
}

async function fetchLatestNewsForList() {
  if (!FINNHUB_API_KEY || FINNHUB_API_KEY === 'YOUR_FINNHUB_API_KEY') {
    throw new Error('Set FINNHUB_API_KEY in config.js');
  }

  var url =
    'https://finnhub.io/api/v1/news' +
    '?category=general' +
    '&token=' + FINNHUB_API_KEY;

  var response = await fetch(url);
  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }

  var data = await response.json();
  if (!Array.isArray(data)) return [];

  data.forEach(function (article) {
    persistNewsArticle(article);
  });

  return data;
}

async function initNewsListMode() {
  setNewsPageMode('list');

  newsListItems = getStoredNewsArray();
  newsListPage = 1;
  renderNewsListPage(true);

  var loadMoreBtn = document.getElementById('newsListLoadMoreBtn');
  if (loadMoreBtn) {
    loadMoreBtn.onclick = function () {
      newsListPage++;
      renderNewsListPage(false);
    };
  }

  try {
    await fetchLatestNewsForList();
    newsListItems = getStoredNewsArray();
    newsListPage = 1;
    renderNewsListPage(true);
  } catch (error) {
    if (newsListItems.length === 0) {
      var errorEl = document.getElementById('newsListError');
      if (errorEl) {
        errorEl.classList.remove('u-d-none');
        errorEl.style.display = 'block';
        errorEl.textContent = '⚠️ Unable to load news: ' + error.message;
      }
    }
  }
}

function renderNewsFields(newsItem) {
  var fieldsEl = document.getElementById('newsDetailFields');
  if (!fieldsEl) return;

  var keys = Object.keys(newsItem || {});
  if (keys.length === 0) {
    fieldsEl.innerHTML = '';
    return;
  }

  var rows = [];

  keys.forEach(function (key) {
    var value = newsItem[key];
    if (value === undefined || value === null || value === '') return;

    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }

    rows.push(
      '<div class="news-field-row">' +
        '<span class="news-field-key">' + escapeHtml(key) + '</span>' +
        '<span class="news-field-value">' + escapeHtml(value) + '</span>' +
      '</div>'
    );
  });

  if (rows.length === 0) {
    fieldsEl.innerHTML = '';
    return;
  }

  fieldsEl.innerHTML =
    '<h2 class="news-fields-title">All available news data</h2>' +
    '<div class="news-fields-grid">' + rows.join('') + '</div>';
}

function showNewsEmptyState() {
  setNewsPageMode('empty');
}

function renderNewsDetail(newsItem) {
  var card = document.getElementById('newsDetailCard');
  var empty = document.getElementById('newsDetailEmpty');

  var titleEl = document.getElementById('newsDetailTitle');
  var summaryEl = document.getElementById('newsDetailSummary');
  var fullTextEl = document.getElementById('newsDetailFullText');
  var metaEl = document.getElementById('newsDetailMeta');
  var linkEl = document.getElementById('newsDetailOriginalLink');
  var imageEl = document.getElementById('newsDetailImage');
  var placeholderEl = document.getElementById('newsDetailPlaceholder');

  if (!card || !titleEl || !summaryEl || !fullTextEl || !metaEl || !linkEl || !imageEl || !placeholderEl) {
    return;
  }

  var date = new Date((newsItem.datetime || 0) * 1000);
  var hasValidDate = !isNaN(date.getTime());
  var dateText = hasValidDate
    ? date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Unknown date';

  var summaryText = String(newsItem.summary || '').trim();
  var fullText = String(newsItem.content || summaryText).trim();

  titleEl.textContent = newsItem.headline || 'Untitled news';
  summaryEl.textContent = summaryText || 'No summary available for this article.';

  if (fullText) {
    fullTextEl.textContent = fullText;
    fullTextEl.style.display = 'block';
  } else {
    fullTextEl.style.display = 'none';
  }

  if (summaryText && fullText && summaryText === fullText) {
    summaryEl.style.display = 'none';
  } else {
    summaryEl.style.display = 'block';
  }

  metaEl.textContent = (newsItem.source || 'News') + ' • ' + dateText;

  if (newsItem.url) {
    linkEl.href = newsItem.url;
    linkEl.style.display = 'inline-flex';
  } else {
    linkEl.style.display = 'none';
  }

  if (newsItem.image) {
    imageEl.src = newsItem.image;
    imageEl.style.display = 'block';
    placeholderEl.style.display = 'none';

    imageEl.onerror = function () {
      imageEl.style.display = 'none';
      placeholderEl.style.display = 'flex';
    };
  } else {
    imageEl.style.display = 'none';
    placeholderEl.style.display = 'flex';
  }

  document.title = (newsItem.headline || 'News details') + ' | FinanceTrackerFF';

  renderNewsFields(newsItem);

  if (empty) empty.style.display = 'none';
  card.style.display = 'grid';
  setNewsPageMode('detail');
}

function initNewsPage() {
  initNewsBurgerMenu();

  var newsId = getNewsIdFromUrl();
  if (!newsId) {
    initNewsListMode();
    return;
  }

  var newsMap = getStoredNewsMap();
  var newsItem = newsMap[newsId];

  if (!newsItem) {
    newsItem = getSelectedNewsFallback();
    if (!newsItem) {
      showNewsEmptyState();
      return;
    }
  }

  renderNewsDetail(newsItem);
}

document.addEventListener('DOMContentLoaded', initNewsPage);
