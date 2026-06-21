/* ============================================================
   FinanceTrackerFF — Логіка розрахунку вартості портфеля

   Цей модуль відповідає за отримання ЖИВИХ цін активів
   та розрахунок загальної вартості, прибутку/збитку.

   Стратегія оптимізації:
   - Криптовалюти: один батч-запит до CoinGecko (замість N окремих)
   - Акції/ETF: окремі запити до Finnhub API (їх API не підтримує батч)
   - Якщо API недоступний — використовується ціна покупки (fallback)
   ============================================================ */

/**
 * Розраховує поточну ринкову вартість портфеля.
 * Завантажує живі ціни з CoinGecko (крипто) та Finnhub (акції/ETF).
 *
 * @param {Array} portfolio — масив об'єктів із localStorage
 * @returns {Promise<Object>} { currentTotal, totalInvested, profitLoss, profitLossPct }
 */
async function fetchLivePortfolioValue(portfolio) {
    // Порожній портфель — повертаємо нулі
    if (!portfolio || portfolio.length === 0) {
        return { currentTotal: 0, totalInvested: 0, profitLoss: 0, profitLossPct: 0 };
    }

    let currentTotal = 0;
    let totalInvested = 0;

    // --- Крок 1: Батч-запит для ВСІХ криптовалют одним HTTP-запитом ---
    // Це значно швидше, ніж окремий запит для кожної монети
    const cryptoItems = portfolio.filter(item => item.type === 'crypto');
    let cryptoPrices = {};
    if (cryptoItems.length > 0) {
        // Збираємо унікальні id монет: "bitcoin,ethereum,solana"
        const ids = [...new Set(cryptoItems.map(i => i.id))].join(',');
        try {
            const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`);
            if (res.ok) cryptoPrices = await res.json();
        } catch(e) {
            console.warn("Батч-запит крипто не вдався, використовуємо ціни покупки.");
        }
    }

    // --- Крок 2: Обробка кожного активу у портфелі ---
    const promises = portfolio.map(async (item) => {
        const itemInvested = item.qty * item.purchasePrice;
        totalInvested += itemInvested;
        
        // Ціна за замовчуванням — ціна покупки (fallback)
        let p_price = item.purchasePrice;

        try {
            if (item.type === 'crypto') {
                // Крипто: беремо ціну з батч-відповіді CoinGecko
                if (cryptoPrices[item.id] && cryptoPrices[item.id].usd) {
                    p_price = cryptoPrices[item.id].usd;
                }
            } else {
                // Акції/ETF: окремий запит до Finnhub API
                if (window.FINNHUB_API_KEY && window.FINNHUB_API_KEY !== 'YOUR_FINNHUB_API_KEY') {
                    const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${item.symbol}&token=${window.FINNHUB_API_KEY}`);
                    if(res.ok) {
                        const d = await res.json();
                        if (d.c && d.c > 0) p_price = d.c;  // d.c = current price
                    }
                }
            }
        } catch(e) {
            console.warn(`Не вдалось отримати ціну для ${item.symbol}, використовуємо ціну покупки.`);
        }
        
        // Додаємо поточну вартість цього активу
        currentTotal += p_price * item.qty;
    });

    // Чекаємо завершення всіх запитів паралельно
    await Promise.all(promises);

    // --- Крок 3: Розрахунок прибутку/збитку ---
    const profitLoss = currentTotal - totalInvested;
    const profitLossPct = totalInvested > 0 ? (profitLoss / totalInvested * 100) : 0;

    return { 
        currentTotal,       // Поточна ринкова вартість портфеля
        totalInvested,      // Загальна сума інвестицій
        profitLoss,         // Абсолютний прибуток/збиток ($)
        profitLossPct       // Відсотковий прибуток/збиток (%)
    };
}
