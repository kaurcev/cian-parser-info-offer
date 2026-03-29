// Только HTTP‑слой: валидация входных данных, вызов сервиса, формирование ответа.
// Не содержит логики парсинга или работы с браузером (SRP).

const express = require('express');
const OfferService = require('./offerService');
const BrowserManager = require('./browser');
const config = require('./config');

// Инициализируем зависимости (можно вынести в контейнер, но для простоты – здесь)
const browserManager = new BrowserManager();
const offerService = new OfferService(browserManager);

const app = express();

/**
 * GET /offer/:id – получить объявление по числовому ID.
 * Валидация: только цифры, иначе 400.
 */
app.get('/offer/:id', async (req, res) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'ID должен быть числом' });
  }

  try {
    const data = await offerService.getOffer(id);
    res.json(data);
  } catch (err) {
    // Логируем ошибку на сервере, клиенту отдаём только сообщение
    console.error(`[API] Ошибка для ID ${id}:`, err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Graceful shutdown: закрываем браузер при выключении сервера.
 */
process.on('SIGINT', async () => {
  console.log('Получен SIGINT, закрываю браузер...');
  await browserManager.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Получен SIGTERM, закрываю браузер...');
  await browserManager.close();
  process.exit(0);
});

module.exports = app;