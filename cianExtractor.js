// Содержит единственную функцию для парсинга `window._cianConfig`.
// Изолирует логику работы с DOM от остального кода. Легко тестировать и заменять при изменении структуры ЦИАН.

/**
 * Извлекает объект offerData из глобального состояния страницы ЦИАН.
 * @param {import('puppeteer').Page} page - открытая страница с объявлением
 * @returns {Promise<Object|null>} - сырые данные от ЦИАН или null, если не найдены
 */
async function extractRawOfferData(page) {
  return page.evaluate(() => {
    // Ищем конфиг для карточки объявления. Структура: _cianConfig['frontend-offer-card'][...]
    const config = window._cianConfig && window._cianConfig['frontend-offer-card'];
    if (!config) return null;

    // Ключ может быть 'defaultState' или 'initialState' – проверяем оба
    let state = null;
    for (let i = 0; i < config.length; i++) {
      if (config[i].key === 'defaultState' || config[i].key === 'initialState') {
        state = config[i].value;
        break;
      }
    }
    if (!state) return null;

    return state.offerData || null;
  });
}

module.exports = { extractRawOfferData };