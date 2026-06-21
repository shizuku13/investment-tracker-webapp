/* ============================================================
   FinanceTrackerFF — Динамічна авторизація у хедері

   Цей скрипт підключається на КОЖНІЙ сторінці.
   При завантаженні сторінки він перевіряє сесію через api/session.php
   і якщо користувач авторизований — замінює кнопки
   «Log in / Sign up» на «Portfolio / Profile».

   Це забезпечує єдиний UX по всьому сайту без дублювання коду.
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  // Знаходимо контейнер із кнопками у хедері
  var headerRight = document.querySelector('.header__right');
  if (!headerRight) return;

  // Асинхронний запит до API сесії
  fetch('api/session.php')
    .then(function (response) { return response.text(); })
    .then(function (text) {
      var start = text.indexOf('{');
      if (start === -1) return JSON.parse(text);
      var end = text.lastIndexOf('}');
      while (end > start) {
        try {
          return JSON.parse(text.substring(start, end + 1));
        } catch (e) {
          end = text.lastIndexOf('}', end - 1);
        }
      }
      return JSON.parse(text);
    })
    .then(function (data) {
      if (data.logged_in) {
        // Користувач авторизований — показуємо Portfolio та Profile
        headerRight.innerHTML =
          '<a href="portfolio.html" class="btn btn--ghost">💼 Portfolio</a>' +
          '<a href="profile.html" class="btn btn--signup">👤 Profile</a>';
      }
      // Якщо не авторизований — залишаємо стандартні кнопки Log in / Sign up
    })
    .catch(function (err) {
      console.warn('Помилка перевірки сесії:', err.message);
    });
});

