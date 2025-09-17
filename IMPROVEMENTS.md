# MCP Postman Improvements

## Дата: 08.08.2025

### Проблемы, которые были выявлены:
1. **createRequest** не сохранял test и pre-request скрипты
2. **createRequest** не позволял добавлять запросы в конкретные папки
3. **updateRequest** не обновлял правильно все поля запроса, включая URL и events
4. Отсутствовала функция для перемещения запросов между папками

### Внесенные улучшения:

#### 1. Улучшена функция `createRequest` (postman-client.ts)
- Теперь корректно добавляет `event` (test и pre-request скрипты) к запросу
- Добавлен опциональный параметр `folderId` для добавления запроса в конкретную папку
- Если папка не найдена, запрос добавляется в корень коллекции

#### 2. Улучшена функция `updateRequest` (postman-client.ts)
- Теперь правильно обновляет все поля запроса:
  - method
  - url (с правильным преобразованием в объект)
  - header
  - body
  - name
  - event (test и pre-request скрипты)
- Добавлена проверка на существование запроса с выбросом ошибки если не найден

#### 3. Добавлена новая функция `moveRequestToFolder` (postman-client.ts)
- Позволяет перемещать запросы между папками
- Параметры:
  - `collectionId` - ID коллекции
  - `requestId` - имя/ID запроса для перемещения
  - `folderId` - имя/ID целевой папки
- Если папка не найдена, запрос остается в корне и выбрасывается ошибка

#### 4. Обновлены handlers (handlers.ts)
- `handleCreateRequest` теперь правильно обрабатывает events и folderId
- `handleUpdateRequest` корректно формирует объект events
- Добавлен новый `handleMoveRequestToFolder`

#### 5. Обновлен index.ts
- Добавлен импорт `handleMoveRequestToFolder`
- В схему `create_request` добавлен опциональный параметр `folderId`
- Добавлена новая команда `move_request_to_folder` с полной схемой
- Добавлен обработчик для новой команды

### Как использовать улучшения:

#### Создание запроса с тестами в конкретной папке:
```javascript
mcp__postman__create_request({
  collectionId: "collection-id",
  name: "Test Request",
  method: "GET",
  url: "{{baseUrl}}/api/test",
  folderId: "1. GET Tests", // опционально
  tests: [
    "pm.test('Status is 200', () => {",
    "  pm.response.to.have.status(200);",
    "});"
  ],
  prerequest: [
    "pm.environment.set('timestamp', Date.now());"
  ]
})
```

#### Обновление запроса с тестами:
```javascript
mcp__postman__update_request({
  collectionId: "collection-id",
  requestId: "Request Name",
  url: "{{baseUrl}}/api/updated",
  tests: [
    "pm.test('Updated test', () => {",
    "  pm.expect(pm.response.code).to.equal(200);",
    "});"
  ]
})
```

#### Перемещение запроса в папку:
```javascript
mcp__postman__move_request_to_folder({
  collectionId: "collection-id",
  requestId: "Request to Move",
  folderId: "Target Folder"
})
```

### Результат:
Теперь MCP Postman полноценно поддерживает:
- ✅ Создание запросов с тестами и pre-request скриптами
- ✅ Добавление запросов в конкретные папки при создании
- ✅ Обновление всех полей запроса включая URL и скрипты
- ✅ Перемещение запросов между папками
- ✅ Правильное сохранение структуры Postman коллекций

### Сборка проекта:
```bash
cd C:\AI\postman-mcp
npm run build
```

Проект успешно собран и готов к использованию!