// Конфигурационный модуль

require('dotenv').config(); // если нужен .env

module.exports = {
  // Базовые параметры браузера
  browser: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  },
  // User-agent для имитации реального браузера
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  viewport: { width: 1920, height: 1080 },
  navigationTimeout: 30000, // ms
  // Базовый URL ЦИАН для Омска (вынесен, чтобы легко менять город)
  baseUrl: 'https://omsk.cian.ru/sale/flat/',
  // Порт сервера
  port: process.env.PORT || 3000
};