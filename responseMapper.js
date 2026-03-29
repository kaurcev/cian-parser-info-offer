// Отвечает за преобразование сырых данных ЦИАН в удобный для клиента формат.
// При добавлении новых полей меняется только этот модуль – остальные не трогаем (Open/Closed).

/**
 * Формирует итоговый объект объявления из сырых данных.
 * @param {Object} raw - данные из `offerData`, полученные extractRawOfferData
 * @param {string|number} offerId - ID объявления (на случай, если raw.offer.id отсутствует)
 * @param {string} url - полный URL объявления
 * @returns {Object} DTO объявления
 */
function mapToOfferDto(raw, offerId, url) {
  const offer = raw.offer || {};
  const building = offer.building || {};
  const bti = offer.bti?.houseData || {};
  const agent = raw.agent || {};
  const agentReviews = raw.agentReviews || {};
  const stats = raw.stats || {};
  const priceInfo = raw.priceInfo || {};

  return {
    id: offer.id || offerId,
    status: offer.status,
    price: offer.bargainTerms?.price,
    price_per_sqm: priceInfo.pricePerSquareValue,
    total_area: offer.totalArea,
    living_area: offer.livingArea,
    kitchen_area: offer.kitchenArea,
    floor: offer.floorNumber,
    floors_total: building.floorsCount,
    rooms_count: offer.roomsCount,
    address: offer.geo?.address?.map(a => a.shortName).join(', ') || null,
    coordinates: offer.geo?.coordinates,
    description: offer.description,
    photos: (offer.photos || []).map(p => p.fullUrl),
    phone: (() => {
      const phoneObj = offer.phones?.[0];
      if (!phoneObj) return null;
      return `+${phoneObj.countryCode}${phoneObj.number}`;
    })(),
    building: {
      year: building.buildYear,
      material: building.materialType,
      ceilings_height: building.ceilingHeight,
      heating: bti.houseHeatSupplyType,
      gas: bti.houseGasSupplyType,
      is_emergency: bti.isEmergency,
    },
    agent: {
      id: agent.id,
      name: agent.name,
      avatar: agent.absoluteAvatarUrl,
      is_superagent: agent.moderationInfo?.qualityLevelInfo?.isSuperAgent,
      reviews_count: agentReviews.totalCount,
      rating: agentReviews.entityRate,
    },
    stats: {
      views: stats.totalViewsFormattedString,
      updated_at: offer.humanizedEditDate,
    },
    deal_type: offer.dealType,
    object_type: offer.offerType,
    url,
  };
}

module.exports = { mapToOfferDto };