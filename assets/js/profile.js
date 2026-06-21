/* ============================================================
   FinanceTrackerFF — Профіль користувача

   Цей скрипт:
   1. Перевіряє авторизацію через api/session.php
   2. Завантажує дані користувача (ім'я, email)
   3. Читає портфель із localStorage (ізольований за user.id)
   4. Розраховує та показує живу вартість портфеля
   5. Забезпечує кнопку «Log out»
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
    var container = document.getElementById('profileContent');

    fetch('api/session.php')
        .then(function (r) { return r.json(); })
        .then(async function (data) {
            if (!data.logged_in) {
                container.innerHTML =
                    '<div class="profile-not-logged">' +
                    '<h2>You are not logged in</h2>' +
                    '<p>Please log in to view your profile.</p>' +
                    '<a href="login.html" class="btn btn--signup" style="display:inline-block;margin-top:16px;">Log in →</a>' +
                    '</div>';
                return;
            }

            var user = data.user;
            var initial = (user.username || 'U').charAt(0).toUpperCase();

            var portfolio = JSON.parse(localStorage.getItem('financeTracker_portfolio_' + user.id)) || [];
            
            // Calculate static info
            var staticInvested = 0;
            portfolio.forEach(function(item) {
                staticInvested += item.qty * item.purchasePrice;
            });

            container.innerHTML =
                '<div class="profile-card">' +
                '<div class="profile-avatar">' + initial + '</div>' +
                '<h1>' + escapeHtml(user.username) + '</h1>' +
                '<p class="profile-email">' + escapeHtml(user.email) + '</p>' +
                '<div class="profile-info">' +
                '<div class="profile-info-row"><span class="profile-info-label">User ID</span><span class="profile-info-value">#' + user.id + '</span></div>' +
                '<div class="profile-info-row"><span class="profile-info-label">Username</span><span class="profile-info-value">' + escapeHtml(user.username) + '</span></div>' +
                '<div class="profile-info-row"><span class="profile-info-label">Email</span><span class="profile-info-value">' + escapeHtml(user.email) + '</span></div>' +
                '<div class="profile-info-row"><span class="profile-info-label">Status</span><span class="profile-info-value profile-status-active">Active ✓</span></div>' +
                '</div>' +

                '<hr class="profile-divider">' +
                '<h3 class="profile-portfolio-title">📈 Portfolio Tracking</h3>' +
                '<div class="profile-portfolio-block">' +
                '  <div class="profile-info-row"><span class="profile-info-label">Assets Count</span><span class="profile-info-value">' + portfolio.length + '</span></div>' +
                '  <div class="profile-info-row"><span class="profile-info-label">Total Invested</span><span class="profile-info-value">$' + staticInvested.toFixed(2) + '</span></div>' +
                '  <div class="profile-info-row"><span class="profile-info-label">Current Value</span><span class="profile-info-value" id="port-current-val">Calculating...</span></div>' +
                '  <div class="profile-info-row"><span class="profile-info-label">Profit / Loss</span><span class="profile-info-value" id="port-pl">Calculating...</span></div>' +
                '</div>' +

                '<button class="btn--logout" id="logoutBtn">Log out</button>' +
                '</div>';

            // Bind logout
            document.getElementById('logoutBtn').addEventListener('click', function () {
                fetch('api/logout.php').then(function () {
                    window.location.href = 'index.html';
                });
            });

            // Fetch live portfolio data using shared logic
            const valEl = document.getElementById('port-current-val');
            const plEl = document.getElementById('port-pl');

            if (portfolio.length === 0) {
                if (valEl) valEl.textContent = '$0.00';
                if (plEl) {
                    plEl.textContent = '$0.00 (0.00%)';
                    plEl.style.color = '#94a3b8';
                }
            } else {
                try {
                    const stats = await fetchLivePortfolioValue(portfolio);
                    if (valEl) valEl.textContent = '$' + stats.currentTotal.toFixed(2);
                    if (plEl) {
                        const sign = stats.profitLoss >= 0 ? '+' : '';
                        plEl.textContent = `${sign}$${Math.abs(stats.profitLoss).toFixed(2)} (${sign}${stats.profitLossPct.toFixed(2)}%)`;
                        plEl.style.color = stats.profitLoss >= 0 ? '#10b981' : '#ef4444';
                    }
                } catch (e) {
                    if (valEl) valEl.textContent = 'Error fetching values';
                    if (plEl) plEl.textContent = 'Error';
                }
            }
        })
        .catch(function () {
            container.innerHTML =
                '<div class="profile-not-logged"><h2>Error loading profile</h2><p>Please try again later.</p></div>';
        });
});
