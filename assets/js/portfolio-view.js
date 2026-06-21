/* ============================================================
   FinanceTrackerFF — Відображення портфеля інвестицій

   Цей скрипт:
   1. Перевіряє авторизацію через api/session.php
   2. Читає портфель із localStorage (ізольований за user.id)
   3. Генерує HTML з картками статистики та списком холдингів
   4. Завантажує живі ціни через fetchLivePortfolioValue()
   5. Оновлює Total Balance та Profit/Loss у реальному часі
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
    var container = document.getElementById('portfolioContent');
    var burgerBtn = document.getElementById('burgerBtn');
    var mainNav = document.getElementById('mainNav');

    if (burgerBtn && mainNav) {
        burgerBtn.addEventListener('click', function () {
            mainNav.classList.toggle('nav--open');
            burgerBtn.classList.toggle('burger--active');
        });
    }

    fetch('api/session.php')
        .then(function (r) { return r.json(); })
        .then(async function (data) {
            if (!data.logged_in) {
                container.innerHTML =
                    '<div class="portfolio-not-logged">' +
                    '<h2>You are not logged in</h2>' +
                    '<p>Please log in to view your portfolio.</p>' +
                    '<a href="login.html" class="btn btn--signup" style="display:inline-block;margin-top:16px;">Log in →</a>' +
                    '</div>';
                return;
            }

            var user = data.user;
            var portfolio = JSON.parse(localStorage.getItem('financeTracker_portfolio_' + user.id)) || [];

            if (portfolio.length === 0) {
                container.innerHTML =
                    '<div class="portfolio-header">' +
                    '<h1>💼 ' + escapeHtml(user.username) + '\'s Portfolio</h1>' +
                    '<p>Track your investments and monitor performance</p>' +
                    '</div>' +
                    '<div class="portfolio-stats">' +
                    '<div class="portfolio-stat-card"><div class="portfolio-stat-label">Total Balance</div><div class="portfolio-stat-value">$0.00</div></div>' +
                    '<div class="portfolio-stat-card"><div class="portfolio-stat-label">Total Profit/Loss</div><div class="portfolio-stat-value">$0.00</div></div>' +
                    '<div class="portfolio-stat-card"><div class="portfolio-stat-label">Assets Count</div><div class="portfolio-stat-value">0</div></div>' +
                    '</div>' +
                    '<div class="portfolio-empty">' +
                    '<div class="portfolio-empty-icon">📭</div>' +
                    '<h2>Your portfolio is empty</h2>' +
                    '<p>Start by adding your first asset. Go to the Markets page to explore available investments.</p>' +
                    '<a href="markets.html" class="btn btn--signup">Explore Markets →</a>' +
                    '</div>';
                return;
            }

            var totalInvested = 0;
            var assetsHtml = '<h3 class="holdings-title">Holdings</h3>' +
                             '<div class="holdings-list">';

            portfolio.forEach(function(item) {
                totalInvested += item.qty * item.purchasePrice;
                var purchaseValue = item.qty * item.purchasePrice;
                assetsHtml += '<div class="holding-card">' +
                              '  <div><strong class="holding-name">' + escapeHtml(item.name) + ' (' + escapeHtml(item.symbol) + ')</strong><br>' +
                              '  <small class="holding-meta">' + item.qty.toFixed(6) + ' @ $' + item.purchasePrice.toFixed(2) + '</small></div>' +
                              '  <div class="holding-value">$' + purchaseValue.toFixed(2) + '</div>' +
                              '</div>';
            });
            assetsHtml += '</div>';

            container.innerHTML =
                '<div class="portfolio-header">' +
                '<h1>💼 ' + escapeHtml(user.username) + '\'s Portfolio</h1>' +
                '<p>Track your investments and monitor performance</p>' +
                '</div>' +

                '<div class="portfolio-stats">' +
                '<div class="portfolio-stat-card">' +
                '<div class="portfolio-stat-label">Total Balance</div>' +
                '<div class="portfolio-stat-value" id="pf-total">Calculating...</div>' +
                '</div>' +
                '<div class="portfolio-stat-card">' +
                '<div class="portfolio-stat-label">Total Profit/Loss</div>' +
                '<div class="portfolio-stat-value" id="pf-pl">Calculating...</div>' +
                '</div>' +
                '<div class="portfolio-stat-card">' +
                '<div class="portfolio-stat-label">Assets Count</div>' +
                '<div class="portfolio-stat-value">' + portfolio.length + '</div>' +
                '</div>' +
                '</div>' +
                assetsHtml;

            // Fetch live values using shared portfolio.js logic
            try {
                const stats = await fetchLivePortfolioValue(portfolio);
                
                document.getElementById('pf-total').textContent = '$' + stats.currentTotal.toFixed(2);
                
                var plEl = document.getElementById('pf-pl');
                const sign = stats.profitLoss >= 0 ? '+' : '';
                plEl.textContent = `${sign}$${Math.abs(stats.profitLoss).toFixed(2)} (${sign}${stats.profitLossPct.toFixed(2)}%)`;
                plEl.style.color = stats.profitLoss >= 0 ? '#10b981' : '#ef4444';
            } catch (e) {
                console.error("Failed to calculate portfolio", e);
                document.getElementById('pf-total').textContent = 'Error';
                document.getElementById('pf-pl').textContent = 'Error';
            }
        })
        .catch(function (error) {
            console.error("Error loading profile data", error);
            container.innerHTML =
                '<div class="portfolio-not-logged"><h2>Error loading portfolio</h2><p>Please try again later.</p></div>';
        });
});
