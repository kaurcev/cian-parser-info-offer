// Разделение ответственности позволяет легко переключаться между запуском как API или как CLI.

const app = require('./server');
const config = require('./config');

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`API сервер запущен на http://localhost:${PORT}`);
  console.log(`Пример запроса: http://localhost:${PORT}/offer/325886795`);
});