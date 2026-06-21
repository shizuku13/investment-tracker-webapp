document.addEventListener('DOMContentLoaded', function () {
	var form = document.getElementById('loginForm');
	var emailInput = document.getElementById('email');
	var passwordInput = document.getElementById('password');
	var emailError = document.getElementById('loginEmailError');
	var passwordError = document.getElementById('loginPasswordError');
	var resultContainer = document.getElementById('loginResult');
	var submitBtn = document.getElementById('loginSubmitBtn');

	if (!form || !emailInput || !passwordInput) return;

	form.addEventListener('submit', function (event) {
		event.preventDefault();
		clearErrors();
		if (resultContainer) resultContainer.innerHTML = '';

		var isValid = validate();
		if (!isValid) return;

		submitBtn.disabled = true;
		submitBtn.textContent = 'Logging in...';

		// Отправляем данные на сервер
		fetch('api/login.php', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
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
				if (resultContainer) {
					resultContainer.innerHTML =
						'<div class="success-message">' +
						'<div class="success-icon">✅</div>' +
						'<h2>Login successful!</h2>' +
						'<p>Welcome back, <strong>' + escapeHtml(data.user.username) + '</strong></p>' +
						'<a href="index.html" class="btn-submit" style="display:block;text-align:center;margin-top:16px;">Go to Home →</a>' +
						'</div>';
				}
				form.style.display = 'none';
			} else {
				if (resultContainer) {
					var errorHtml = '<div style="color:#ef4444;text-align:center;padding:12px;background:rgba(239,68,68,0.1);border-radius:8px;margin-top:12px;">';
					data.errors.forEach(function (err) {
						errorHtml += '<p>' + escapeHtml(err) + '</p>';
					});
					errorHtml += '</div>';
					resultContainer.innerHTML = errorHtml;
				}
			}
		})
		.catch(function (err) {
			if (resultContainer) {
				resultContainer.innerHTML =
					'<div style="color:#ef4444;text-align:center;padding:12px;margin-top:12px;">' +
					'<p>Connection error. Please check if the server is running.</p>' +
					'</div>';
			}
		})
		.finally(function () {
			submitBtn.disabled = false;
			submitBtn.textContent = 'Log in';
		});
	});

	[emailInput, passwordInput].forEach(function (input) {
		input.addEventListener('input', function () {
			input.classList.remove('input-error');
			var err = input.parentElement.querySelector('.field-error');
			if (err) err.textContent = '';
		});
	});

	function validate() {
		var valid = true;
		var email = emailInput.value.trim();
		var password = passwordInput.value;
		var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		if (!email) {
			showError(emailInput, emailError, 'Please enter your email');
			valid = false;
		} else if (!re.test(email)) {
			showError(emailInput, emailError, 'Invalid email format');
			valid = false;
		}

		if (!password) {
			showError(passwordInput, passwordError, 'Please enter your password');
			valid = false;
		} else if (password.length < 8) {
			showError(passwordInput, passwordError, 'Password must be at least 8 characters');
			valid = false;
		}

		return valid;
	}

	function showError(input, errorElement, message) {
		input.classList.add('input-error');
		if (errorElement) errorElement.textContent = message;
	}

	function clearErrors() {
		[emailInput, passwordInput].forEach(function (input) {
			input.classList.remove('input-error');
		});

		if (emailError) emailError.textContent = '';
		if (passwordError) passwordError.textContent = '';
	}

	// escapeHtml() is loaded globally from config.js
});
