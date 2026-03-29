# REST API сервис для получения информации по объявлению из ЦИАН

Ни к чему не призываю, сделано в образовательных целях, предоставляется "как есть", я как разработчик не несу никакой ответственности за открытое свободное ПО

>Актуальность системы: 2026-03-29

## JSON Schema для объекта объявления

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://example.com/cian-offer.schema.json",
  "title": "CianOffer",
  "description": "Данные объявления о продаже квартиры с ЦИАН",
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Уникальный идентификатор объявления"
    },
    "status": {
      "type": "string",
      "enum": ["published", "draft", "archived"],
      "description": "Статус публикации"
    },
    "price": {
      "type": "integer",
      "description": "Цена в рублях",
      "minimum": 0
    },
    "price_per_sqm": {
      "type": "integer",
      "description": "Цена за квадратный метр",
      "minimum": 0
    },
    "total_area": {
      "type": "string",
      "pattern": "^[0-9]+(\\.[0-9]+)?$",
      "description": "Общая площадь в м² (строковое представление)"
    },
    "living_area": {
      "type": "string",
      "pattern": "^[0-9]+(\\.[0-9]+)?$",
      "description": "Жилая площадь в м²"
    },
    "kitchen_area": {
      "type": "string",
      "pattern": "^[0-9]+(\\.[0-9]+)?$",
      "description": "Площадь кухни в м²"
    },
    "floor": {
      "type": "integer",
      "description": "Номер этажа",
      "minimum": 0
    },
    "floors_total": {
      "type": "integer",
      "description": "Всего этажей в доме",
      "minimum": 1
    },
    "rooms_count": {
      "type": "integer",
      "description": "Количество комнат",
      "minimum": 0
    },
    "address": {
      "type": "string",
      "description": "Полный адрес (город, район, улица, дом)"
    },
    "coordinates": {
      "type": "object",
      "properties": {
        "lat": { "type": "number", "description": "Широта" },
        "lng": { "type": "number", "description": "Долгота" }
      },
      "required": ["lat", "lng"],
      "additionalProperties": false
    },
    "description": {
      "type": "string",
      "description": "Текстовое описание объявления"
    },
    "photos": {
      "type": "array",
      "items": { "type": "string", "format": "uri" },
      "description": "Список URL фотографий"
    },
    "phone": {
      "type": "string",
      "pattern": "^\\+\\d{11,15}$",
      "description": "Номер телефона продавца/агента в международном формате"
    },
    "building": {
      "type": "object",
      "properties": {
        "year": { "type": "integer", "description": "Год постройки" },
        "material": { "type": "string", "description": "Материал стен (brick, panel, monolith и др.)" },
        "ceilings_height": { "type": "string", "description": "Высота потолков (в метрах, строкой)" }
      },
      "additionalProperties": true
    },
    "agent": {
      "type": "object",
      "properties": {
        "id": { "type": "integer", "description": "Идентификатор агента" },
        "name": { "type": "string", "description": "Имя агента" },
        "avatar": { "type": "string", "format": "uri", "description": "URL аватара" },
        "is_superagent": { "type": "boolean", "description": "Флаг суперагента" },
        "reviews_count": { "type": "integer", "description": "Количество отзывов" },
        "rating": { "type": "number", "description": "Рейтинг агента (1-5)" }
      },
      "required": ["id", "name"]
    },
    "stats": {
      "type": "object",
      "properties": {
        "views": { "type": "string", "description": "Форматированная строка просмотров" },
        "updated_at": { "type": "string", "description": "Дата последнего обновления (человекочитаемая)" }
      }
    },
    "deal_type": {
      "type": "string",
      "enum": ["sale", "rent"],
      "description": "Тип сделки"
    },
    "object_type": {
      "type": "string",
      "enum": ["flat", "house", "room"],
      "description": "Тип объекта недвижимости"
    },
    "url": {
      "type": "string",
      "format": "uri",
      "description": "Прямая ссылка на объявление"
    }
  },
  "required": ["id", "status", "price", "address", "url"],
  "additionalProperties": false
}
```

---

## Краткая таблица типов полей (для быстрого парсинга)

| Поле | Тип | Обязательное | Пример |
|------|-----|--------------|--------|
| `id` | integer | ✅ | 32500000 |
| `status` | string | ✅ | "published" |
| `price` | integer | ✅ | 1000000 |
| `price_per_sqm` | integer | ❌ | 1000 |
| `total_area` | string | ❌ | "30.0" |
| `living_area` | string | ❌ | "26.0" |
| `kitchen_area` | string | ❌ | "4.0" |
| `floor` | integer | ❌ | 2 |
| `floors_total` | integer | ❌ | 5 |
| `rooms_count` | integer | ❌ | 1 |
| `address` | string | ✅ | "Омская область, Омск, ..." |
| `coordinates` | object | ❌ | `{"lat":xx.xxx,"lng":xx.xxx}` |
| `description` | string | ❌ | "Добрый день! ..." |
| `photos` | array of strings (URI) | ❌ | `["https://..."]` |
| `phone` | string (pattern) | ❌ | "+71234567890" |
| `building` | object | ❌ | `{"year":2000, ...}` |
| `agent` | object | ❌ | `{"id":800000, ...}` |
| `stats` | object | ❌ | `{"views":"1500 ..."}` |
| `deal_type` | string | ❌ | "sale" |
| `object_type` | string | ❌ | "flat" |
| `url` | string (URI) | ✅ | "https://omsk.cian.ru/..." |

---

## Пример машинной валидации (Python)

```python
import jsonschema

# загружаем schema (см. выше) и data (полученный JSON)
jsonschema.validate(instance=data, schema=schema)
```

Эта спецификация позволяет автоматически проверять корректность ответа API и генерировать код для работы с данными.