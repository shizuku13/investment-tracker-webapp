/* ============================================================
   FinanceTrackerFF — Валідація форми реєстрації (ЛР8)

   Демонструє:
   ✅ querySelector / querySelectorAll — пошук елементів
   ✅ textContent / innerHTML — зміна тексту
   ✅ classList.add / classList.remove / classList.toggle — робота з класами
   ✅ createElement + appendChild — створення нових елементів
   ✅ addEventListener — обробка подій (submit, input)
   ✅ event.preventDefault() — запобігання перезавантаження
   ✅ if-умови у валідації
   ✅ Виведення повідомлення у DOM
   ✅ fetch POST — відправка даних на сервер (api/signup.php)
   ✅ MD5 хешування пароля на сервері
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  // ========== 1. ОТРИМАННЯ ЕЛЕМЕНТІВ (querySelector) ==========
  var form = document.querySelector('#signupForm');
  var nameInput = document.querySelector('#name');
  var emailInput = document.querySelector('#email');
  var passwordInput = document.querySelector('#password');
  var confirmInput = document.querySelector('#password-confirm');
  var submitBtn = document.querySelector('#submitBtn');
  var resultContainer = document.querySelector('#formResult');

  // Елементи для повідомлень про помилки
  var nameError = document.querySelector('#nameError');
  var emailError = document.querySelector('#emailError');
  var passwordError = document.querySelector('#passwordError');
  var confirmError = document.querySelector('#confirmError');

  // ========== 2. ОБРОБКА ПОДІЙ: submit ==========
  // addEventListener — без inline JS, як вимагає ЛР8
  form.addEventListener('submit', function (event) {
    // preventDefault() — запобігаємо перезавантаження сторінки
    event.preventDefault();

    // Очищаємо попередні помилки
    clearErrors();
    if (resultContainer) resultContainer.innerHTML = '';

    // Запускаємо валідацію
    var isValid = validateForm();

    if (isValid) {
      // ========== ВІДПРАВКА НА СЕРВЕР (fetch POST) ==========
      submitToServer();
    }
  });

  // ========== 3. ОБРОБКА ПОДІЙ: input ==========
  // Другий тип події — очищення помилки при введенні
  var allInputs = document.querySelectorAll('#signupForm input');
  allInputs.forEach(function (input) {
    input.addEventListener('input', function () {
      // classList.remove — прибираємо клас помилки при введенні
      input.classList.remove('input-error');

      // Очищаємо текст помилки для цього поля
      var errorSpan = input.parentElement.querySelector('.field-error');
      if (errorSpan) {
        errorSpan.textContent = '';
      }
    });
  });

  // ========== ДОПОМІЖНІ ФУНКЦІЇ ==========

  /**
   * Валідація всіх полів форми.
   * Використовує if-умови для перевірки кожного поля.
   * Повертає true якщо всі поля валідні.
   */
  function validateForm() {
    var valid = true;

    // ----- Перевірка імені -----
    var name = nameInput.value.trim();
    if (name === '') {
      showError(nameInput, nameError, 'Please enter your name');
      valid = false;
    } else if (name.length < 2) {
      showError(nameInput, nameError, 'Name must be at least 2 characters');
      valid = false;
    }

    // ----- Перевірка email -----
    var email = emailInput.value.trim();
    if (email === '') {
      showError(emailInput, emailError, 'Please enter your email');
      valid = false;
    } else if (!isValidEmail(email)) {
      showError(emailInput, emailError, 'Invalid email format (expected: user@domain.com)');
      valid = false;
    }

    // ----- Перевірка пароля -----
    var password = passwordInput.value;
    if (password === '') {
      showError(passwordInput, passwordError, 'Please enter a password');
      valid = false;
    } else if (password.length < 8) {
      showError(passwordInput, passwordError, 'Password must be at least 8 characters');
      valid = false;
    }

    // ----- Перевірка підтвердження пароля -----
    var confirm = confirmInput.value;
    if (confirm === '') {
      showError(confirmInput, confirmError, 'Please confirm your password');
      valid = false;
    } else if (confirm !== password) {
      showError(confirmInput, confirmError, 'Passwords do not match');
      valid = false;
    }

    return valid;
  }

  /**
   * Відправляє дані реєстрації на сервер через fetch POST.
   * Пароль хешується на сервері через MD5.
   */
  function submitToServer() {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Registering...';

    fetch('api/signup.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        password: passwordInput.value
      })
    })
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
      if (data.status === 'success') {
        // ========== 4. СТВОРЕННЯ НОВОГО ЕЛЕМЕНТА (createElement) ==========
        showSuccessMessage(data.user);
      } else {
        // Показуємо серверні помилки
        var errorHtml = '<div style="color:#ef4444;text-align:center;padding:12px;background:rgba(239,68,68,0.1);border-radius:8px;margin-top:12px;">';
        data.errors.forEach(function (err) {
          errorHtml += '<p>' + escapeHtml(err) + '</p>';
        });
        errorHtml += '</div>';
        resultContainer.innerHTML = errorHtml;
      }
    })
    .catch(function (err) {
      console.error("Signup Fetch Error:", err);
      resultContainer.innerHTML =
        '<div style="color:#ef4444;text-align:center;padding:12px;margin-top:12px;">' +
        '<p>Error: ' + escapeHtml(err.message) + '</p>' +
        '</div>';
    })
    .finally(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign up';
    });
  }

  /**
   * Показує помилку для конкретного поля.
   * classList.add — додає клас помилки на input.
   * textContent — змінює текст повідомлення.
   */
  function showError(input, errorSpan, message) {
    // classList.add — підсвічуємо поле червоною рамкою
    input.classList.add('input-error');
    // textContent — виводимо текст помилки
    errorSpan.textContent = message;
  }

  /**
   * Очищає всі помилки.
   * querySelectorAll — знаходить всі input та .field-error.
   * classList.remove — прибирає клас помилки.
   */
  function clearErrors() {
    allInputs.forEach(function (input) {
      input.classList.remove('input-error');
    });

    var errorSpans = document.querySelectorAll('.field-error');
    errorSpans.forEach(function (span) {
      span.textContent = '';
    });
  }

  /**
   * Показує повідомлення про успішну реєстрацію.
   * createElement — створюємо новий елемент.
   * classList.add — додаємо клас стилізації.
   * innerHTML — вставляємо вміст.
   * appendChild — додаємо в DOM.
   */
  function showSuccessMessage(user) {
    // Ховаємо форму
    form.style.display = 'none';

    // createElement — створюємо контейнер успіху
    var successDiv = document.createElement('div');
    // classList.add — додаємо клас
    successDiv.classList.add('success-message');

    // innerHTML — вставляємо HTML-вміст
    successDiv.innerHTML =
      '<div class="success-icon">✅</div>' +
      '<h2>Registration successful!</h2>' +
      '<p>Welcome, <strong>' + escapeHtml(user.username) + '</strong>!</p>' +
      '<p>Account created for: ' + escapeHtml(user.email) + '</p>' +
      '<a href="index.html" class="btn-submit" style="display:block;text-align:center;margin-top:16px;">Go to Home →</a>';

    // appendChild — додаємо елемент у DOM
    resultContainer.appendChild(successDiv);

    // Зміна textContent заголовка
    document.querySelector('.auth-card h1').textContent = '🎉 Congratulations!';
    document.querySelector('.subtitle').textContent = 'Your account is ready';
  }

  /**
   * Перевірка email регулярним виразом.
   */
  function isValidEmail(email) {
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // escapeHtml() is loaded globally from config.js

});
