# Postman MCP SDK Features

## Обзор
MCP Postman теперь поддерживает Postman Collection SDK для создания полноценных коллекций с правильным сохранением URL, тестов и структуры папок.

## Новые SDK команды

### 1. create_collection_sdk
Создает новую коллекцию используя SDK.

**Параметры:**
- `name` (обязательный) - имя коллекции
- `description` (опциональный) - описание коллекции
- `baseUrl` (опциональный) - базовый URL для переменной

**Пример:**
```javascript
mcp__postman__create_collection_sdk({
  name: "My API Tests",
  description: "Test collection for API",
  baseUrl: "http://localhost:5184"
})
```

### 2. add_folder_sdk
Добавляет папку в коллекцию.

**Параметры:**
- `collectionName` - имя коллекции
- `folderName` - имя папки
- `parentFolderId` (опциональный) - имя родительской папки

**Пример:**
```javascript
mcp__postman__add_folder_sdk({
  collectionName: "My API Tests",
  folderName: "GET Tests"
})
```

### 3. add_request_sdk
Добавляет запрос в коллекцию с полной поддержкой тестов и скриптов.

**Параметры:**
- `collectionName` - имя коллекции
- `name` - имя запроса
- `method` - HTTP метод (GET, POST, PUT, DELETE, etc.)
- `url` - URL запроса (поддерживает переменные как {{baseUrl}})
- `headers` (опциональный) - заголовки запроса
- `body` (опциональный) - тело запроса
- `tests` (опциональный) - массив строк с тестовыми скриптами
- `prerequest` (опциональный) - массив строк с pre-request скриптами
- `folderId` (опциональный) - имя папки для размещения запроса

**Пример:**
```javascript
mcp__postman__add_request_sdk({
  collectionName: "My API Tests",
  name: "Get all users",
  method: "GET",
  url: "{{baseUrl}}/api/users",
  folderId: "GET Tests",
  tests: [
    "pm.test('Status is 200', () => {",
    "  pm.response.to.have.status(200);",
    "});"
  ],
  prerequest: [
    "console.log('Preparing request');"
  ]
})
```

### 4. update_request_sdk
Обновляет существующий запрос в коллекции.

**Параметры:**
- `collectionName` - имя коллекции
- `requestId` - имя запроса для обновления
- Все остальные параметры как в add_request_sdk (опциональные)

### 5. export_collection_sdk
Экспортирует коллекцию в JSON файл.

**Параметры:**
- `collectionName` - имя коллекции
- `filePath` - путь к файлу для экспорта

**Пример:**
```javascript
mcp__postman__export_collection_sdk({
  collectionName: "My API Tests",
  filePath: "C:\\temp\\my_collection.json"
})
```

### 6. upload_collection_sdk
Загружает коллекцию в Postman через API.

**Параметры:**
- `collectionName` - имя коллекции
- `workspaceId` (опциональный) - ID рабочего пространства

### 7. create_environment_sdk
Создает новое окружение.

**Параметры:**
- `name` - имя окружения
- `variables` (опциональный) - массив переменных

**Пример:**
```javascript
mcp__postman__create_environment_sdk({
  name: "Test Environment",
  variables: [
    { key: "baseUrl", value: "http://localhost:5184" },
    { key: "apiKey", value: "test-key-123" }
  ]
})
```

### 8. add_variable_sdk
Добавляет переменную в окружение.

**Параметры:**
- `environmentName` - имя окружения
- `key` - ключ переменной
- `value` - значение переменной
- `type` (опциональный) - тип переменной

## Преимущества SDK подхода

1. **Полное сохранение данных** - URL, тесты, pre-request скрипты сохраняются корректно
2. **Правильная структура папок** - запросы корректно размещаются в папках
3. **Локальная работа** - можно создавать коллекции без подключения к Postman API
4. **Экспорт в файл** - можно сохранить коллекцию локально
5. **Импорт в Postman** - созданные коллекции можно загрузить в Postman

## Пример использования

```javascript
// 1. Создаем коллекцию
mcp__postman__create_collection_sdk({
  name: "Counterparty API Tests",
  description: "Tests for Counterparty Service API"
})

// 2. Создаем папки
mcp__postman__add_folder_sdk({
  collectionName: "Counterparty API Tests",
  folderName: "1. GET Tests"
})

// 3. Добавляем запросы с тестами
mcp__postman__add_request_sdk({
  collectionName: "Counterparty API Tests",
  name: "Get all counterparties",
  method: "GET",
  url: "{{baseUrl}}/api/Counterparties",
  folderId: "1. GET Tests",
  tests: [
    "pm.test('Status code is 200', function () {",
    "    pm.response.to.have.status(200);",
    "});",
    "",
    "pm.test('Response is array', function () {",
    "    const responseJson = pm.response.json();",
    "    pm.expect(responseJson).to.be.an('array');",
    "});"
  ]
})

// 4. Экспортируем в файл
mcp__postman__export_collection_sdk({
  collectionName: "Counterparty API Tests",
  filePath: "C:\\temp\\counterparty_tests.json"
})

// 5. Или загружаем в Postman
mcp__postman__upload_collection_sdk({
  collectionName: "Counterparty API Tests"
})
```

## Решенные проблемы

✅ URL запросов сохраняются корректно
✅ Тесты и pre-request скрипты сохраняются
✅ Запросы правильно размещаются в папках
✅ Поддержка переменных окружения
✅ Возможность локального экспорта