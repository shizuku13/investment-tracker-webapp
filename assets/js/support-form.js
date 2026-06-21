/* ============================================================
   FinanceTrackerFF — Обробка контактної форми підтримки

   Перехоплює submit форми, валідує дані на клієнті,
   відправляє JSON через fetch POST на api/contact.php
   та показує статус (успіх / помилка) без перезавантаження сторінки.

   Технологія: Fetch API (ЛР9) — асинхронний HTTP-запит.
   ============================================================ */
(function () {
  var form = document.getElementById('contactForm');
  var statusEl = document.getElementById('formStatus');

  if (!form || !statusEl) return;

  function showStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.className = isError ? 'form-status form-status--error' : 'form-status form-status--success';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var nameVal = form.elements['name'].value;
    var msgVal = form.elements['message'].value;
    
    if (nameVal.length > 32) {
        showStatus('Please enter a name with 32 characters or less.', true);
        return;
    }
    if (msgVal.length < 10) {
        showStatus('Message must be at least 10 characters.', true);
        return;
    }

    var formData = new FormData(form);
    
    // Convert FormData to JSON
    var object = {};
    formData.forEach(function(value, key){
        object[key] = value;
    });
    var jsonBody = JSON.stringify(object);

    fetch('api/contact.php', {
      method: 'POST',
      body: jsonBody,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (payload) {
        if (payload.status === 'success') {
          showStatus(payload.message || 'Form submitted successfully.', false);
          form.reset();
          return;
        }

        var errors = payload.errors || ['Please check input data and try again.'];
        showStatus(errors.join(' '), true);
      })
      .catch(function () {
        showStatus('Server is unavailable. Try again later.', true);
      });
  });
})();
