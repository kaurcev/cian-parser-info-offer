// Отвечает только за жизненный цикл браузера Puppeteer.
// Инкапсулирует запуск, закрытие, создание страниц.

const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const config = require('./config');

puppeteer.use(StealthPlugin());

class BrowserManager {
  constructor() {
    this.browser = null;
  }

  /**
   * Запускает браузер, если он ещё не запущен.
   * @returns {Promise<import('puppeteer').Browser>}
   */
  async getBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch(config.browser);
    }
    return this.browser;
  }

  /**
   * Создаёт новую страницу с предустановленными заголовками и вьюпортом.
   * @returns {Promise<import('puppeteer').Page>}
   */
  async newPage() {
    const browser = await this.getBrowser();
    const page = await browser.newPage();
    await page.setUserAgent(config.userAgent);
    await page.setViewport(config.viewport);
    return page;
  }

  /**
   * Закрывает браузер и освобождает ресурсы.
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

module.exports = BrowserManager;