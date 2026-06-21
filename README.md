# 📊 FinanceTrackerFF — Financial Data Tracking Web Application

![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![PHP](https://img.shields.io/badge/php-%23777BB4.svg?style=for-the-badge&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/mysql-%2300f.svg?style=for-the-badge&logo=mysql&logoColor=white)

> **🌍 Live Demo:** [https://investreckerff.kesug.com](https://investreckerff.kesug.com)

## 📸 Screenshots

<p align="center">
  <img src="screenshots/main.png" alt="Main Page" width="800">
</p>

*Details (Markets, About, etc.):*
<p align="center">
  <img src="screenshots/market.png" alt="Markets" width="400">
  <img src="screenshots/about.png" alt="About" width="400">
</p>

## 📋 Project Description

**FinanceTrackerFF** is a fully functional web application for real-time financial market monitoring. It provides the ability to track cryptocurrencies, stocks, ETFs, and currency pairs, as well as manage a personal investment portfolio.

The project was created as an educational assignment for the "Web Technologies" course (4th year) and demonstrates the use of HTML5, CSS3, JavaScript (ES5/ES6), PHP, and MySQL.

---

## 🏗️ Project Architecture

```
lr3/
├── index.html              # Main page (crypto, stocks, news)
├── markets.html            # Markets page (charts, buying)
├── news.html               # News page (list and details)
├── about.html              # About page
├── support.html            # Support contact form
├── login.html              # Login page
├── signup.html             # Registration page
├── profile.html            # User profile
├── portfolio.html          # Investment portfolio
├── messages.php            # CRUD — messages list (Lab 12)
├── create_message.php      # CRUD — create message
├── edit_message.php        # CRUD — edit message
├── delete_message.php      # CRUD — delete message
├── contact.php             # Form processing (Lab 7, saving to file)
├── README.md               # This file
│
├── api/                    # Server API (PHP + MySQL)
│   ├── db.php              # MySQL connection via PDO
│   ├── login.php           # Authentication (POST, JSON)
│   ├── signup.php          # Registration (POST, JSON)
│   ├── session.php         # Session check (GET, JSON)
│   ├── logout.php          # Session logout (GET, JSON)
│   └── contact.php         # Save contact form (POST → MySQL)
│
├── assets/
│   ├── css/
│   │   ├── style.css       # Main styles (global components)
│   │   ├── auth.css        # Login/signup styles
│   │   ├── markets.css     # Markets page styles
│   │   ├── portfolio.css   # Portfolio styles
│   │   ├── profile.css     # Profile styles
│   │   ├── messages.css    # Messages CRUD pages styles
│   │   └── support.css     # Support form styles
│   │
│   ├── js/
│   │   ├── config.js       # Global config (API keys, utilities)
│   │   ├── header-auth.js  # Dynamic header (auth/guest)
│   │   ├── script.js       # Main page logic (prices, news)
│   │   ├── markets.js      # Markets logic (charts, tabs, buying)
│   │   ├── news.js         # News page logic
│   │   ├── auth.js         # Authentication logic
│   │   ├── signup-validation.js # Registration validation
│   │   ├── portfolio.js    # Portfolio value calculation
│   │   ├── portfolio-view.js    # Portfolio UI rendering
│   │   ├── profile.js      # User profile UI
│   │   └── support-form.js # Contact form handling (fetch POST)
│   │
│   └── img/                # Images (logo, icons)
│
├── includes/               # PHP components (Lab 12)
│   ├── header.php          # Shared header for PHP pages
│   └── footer.php          # Shared footer
│
└── data/                   # Saving data to file (Lab 7)
    └── messages.txt        # Text DB for contact messages
```

---

## 🔧 Technology Stack

### Frontend

| Technology | Reason for choosing |
|---|---|
| **HTML5** | Markup standard. Semantic tags (`<header>`, `<main>`, `<section>`, `<footer>`) improve accessibility and SEO |
| **CSS3 (Vanilla)** | Full control without extra dependencies. Flexbox and CSS Grid for responsive design. CSS variables and transitions for smooth animations |
| **JavaScript (ES5 + ES6)** | Vanilla JS — lightweight, transparent, minimal footprint. ES5 (`var`, `function`) for backward compatibility, ES6 (`async/await`, `const/let`, template literals) where convenience is needed |
| **Chart.js** | Only CDN dependency. Powerful library for building interactive charts. Easily integrates with API data |

### Backend

| Technology | Reason for choosing |
|---|---|
| **PHP 8** | Native support in MAMP/XAMPP. Easy to deploy, doesn't require a standalone server |
| **MySQL** | Reliable relational DBMS. PDO ensures safe prepared statements |
| **PDO** | Protection against SQL injections via prepared statements. Exceptions on errors for easy debugging |
| **PHP Sessions** | Native authentication mechanism without external libraries |

### External APIs

| API | Purpose | Limits |
|---|---|---|
| **CoinGecko** | Crypto prices, charts, 24h changes | ~30 req/min, no key required |
| **Finnhub** | Stock & ETF quotes, market news | 60 req/min, free key |
| **ExchangeRate API** | Fiat currency exchange rates | Unlimited, no key required |

---

## ⚙️ Core Features

### 1. 📈 Real-time Market Tracking

- **Cryptocurrencies** — 10 coins (BTC, ETH, BNB, SOL, XRP, etc.) via CoinGecko API
- **Stocks** — 8 companies (AAPL, MSFT, GOOGL, NVDA, TSLA, etc.) via Finnhub API
- **ETFs** — 8 funds (SPY, QQQ, VOO, GLD, etc.)
- **Currency Rates** — USD/UAH, EUR/UAH, EUR/USD via ExchangeRate API
- **Auto-updates** every 60 seconds with CSS "flash" animation on price change

### 2. 📊 Interactive Charts

- Price charts built with **Chart.js**
- Supported timeframes: 24 hours, 7 days, 30 days, 1 year
- Clicking on any asset in the table opens its chart
- URL parameters allow opening a specific asset directly from the main page

### 3. 💼 Personal Portfolio

- Adding assets to the portfolio specifying the quantity
- **Data isolation** — each user has a separate key in `localStorage` (`financeTracker_portfolio_{userId}`)
- **Request batching** — all crypto prices are loaded in a single request to CoinGecko
- Real-time calculation of total value and profit/loss

### 4. 👤 Authentication

- **Registration** with validation (name, email, password ≥ 8 chars, confirmation)
- **Login** via email + password
- Password hashing: `password_hash()` / `password_verify()` (bcrypt)
- Dynamic header changes: "Log in / Sign up" → "Portfolio / Profile"
- Session management via `$_SESSION['user']`

### 5. 📰 News

- Fetching financial news from Finnhub API
- Saving in `localStorage` for fast re-rendering
- Detailed view with all API fields
- Pagination with "Load More" button

### 6. 📝 CRUD Operations (Lab 12)

- **Create** — `create_message.php` (adding new record)
- **Read** — `messages.php` (list with name search)
- **Update** — `edit_message.php` (editing existing record)
- **Delete** — `delete_message.php` (deletion with confirmation)
- All queries via PDO prepared statements
- Server-side validation (message length ≥ 10 chars, valid email)

### 7. 📬 Contact Form (Lab 9)

- Asynchronous submission via `fetch()` (no page reload)
- Saved to MySQL `form` table (via `api/contact.php`)
- Client + server validation
- Status display (success / error)

---

## 🛡️ Security

| Threat | Protection |
|---|---|
| **SQL Injections** | PDO prepared statements (`$stmt->execute([...])`) |
| **XSS** | `escapeHtml()` in JS, `htmlspecialchars()` in PHP |
| **Brute Force** | `password_hash(PASSWORD_DEFAULT)` — bcrypt with salt |
| **CSRF** | JavaScript `confirm()` before deletion, `ctype_digit()` validation |
| **CORS** | Centralized in `api/db.php` |

---

## 🎨 CSS Architecture

The project uses a **modular CSS architecture** divided into component files:

- `style.css` — global styles: base rules, header, footer, buttons, sections, utility classes
- `auth.css` — login/registration forms styles
- `markets.css` — markets page styles (table, chart, tabs, buy button)
- `portfolio.css` — portfolio styles (stat cards, holdings)
- `profile.css` — profile styles (avatar, divider, portfolio section)
- `messages.css` — CRUD pages styles (list, forms, buttons)
- `support.css` — contact form styles

**Principles:**
- No `<style>` blocks in HTML files — everything is extracted to `.css`
- Utility classes (`.u-text-center`, `.u-d-none`, `.u-mb-24`) for frequently used properties
- Responsiveness via `@media` breakpoints: 479 / 576 / 768 / 1024 / 1200px

---

## 🚀 Deployment

### Requirements
- **MAMP / XAMPP / OpenServer** with PHP ≥ 7.4 and MySQL
- ES6 compatible browser

### Step 1: Database Setup

```sql
CREATE DATABASE user_info;
USE user_info;

CREATE TABLE user_data (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(32) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE form (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(32) NOT NULL,
  email VARCHAR(255) NOT NULL,
  msg TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Step 2: API Key Configuration

Open `assets/js/config.js` and insert your Finnhub API key:
```js
var FINNHUB_API_KEY = 'your_key_here';
```
Free registration: [finnhub.io/register](https://finnhub.io/register)

### Step 3: Run

Place the project in your web server's root directory and open in your browser:
```
http://localhost:8888/lr3/index.html
```

---

## 📚 Completed Lab Works

| Lab | Topic | Implementation |
|---|---|---|
| Lab 7 | PHP Form Processing | `contact.php` — saving to file |
| Lab 8 | DOM, events, validation | `signup-validation.js` — registration |
| Lab 9 | Fetch API, AJAX | `support-form.js`, `script.js` — async requests |
| Lab 10 | DOM manipulation | Search filter, JSON → DOM |
| Lab 11 | MySQL + PDO | `api/db.php`, `api/contact.php` |
| Lab 12 | CRUD operations | `messages.php`, `create_message.php`, `edit_message.php`, `delete_message.php` |

---

## 👨‍💻 Author

**FinanceTrackerFF** — educational project, 4th year, Web Technologies.
