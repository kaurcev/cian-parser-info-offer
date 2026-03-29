// Координирует работу BrowserManager, extractor и mapper.
// Принцип Dependency Inversion: получает зависимости через конструктор, а не создаёт их внутри.

const config = require('./config');
const { extractRawOfferData } = require('./cianExtractor');
const { mapToOfferDto } = require('./responseMapper');

class OfferService {
  /**
   * @param {import('./browser')} browserManager - экземпляр BrowserManager
   */
  constructor(browserManager) {
    this.browserManager = browserManager;
  }

  /**
   * Получает данные объявления по ID.
   * @param {string|number} offerId
   * @returns {Promise<Object>} DTO объявления
   * @throws {Error} если страница не загрузилась или данные отсутствуют
   */
  async getOffer(offerId) {
    const url = `${config.baseUrl}${offerId}/`;
    const page = await this.browserManager.newPage();

    try {
      // Переходим на страницу и ждём сетевой тишины
      await page.goto(url, { waitUntil: 'networkidle2', timeout: config.navigationTimeout });

      const rawData = await extractRawOfferData(page);
      if (!rawData) {
        throw new Error('Не удалось извлечь данные объявления. Возможно, объявление недоступно.');
      }

      return mapToOfferDto(rawData, offerId, url);
    } finally {
      // Гарантированно закрываем страницу, чтобы не течь памятью
      await page.close();
    }
  }
}

module.exports = OfferService;