# Postman MCP Server

MCP (Model Context Protocol) server for integrating Postman API functionality with AI assistants.

## Features

- **Workspace Management**: List and access Postman workspaces
- **Collection Operations**: Get, create, update, delete, and run Postman collections
- **Folder Management**: Create and organize folders within collections
- **Environment Management**: Create, update, delete, and use Postman environments
- **Request Handling**: Create, update, delete, and send HTTP requests using Postman format
- **Test Scripts**: Add pre-request and test scripts to requests for automated testing
- **Collection Runner**: Execute entire collections with environment support
- **Mock Servers**: Create and manage mock servers for API testing
- **Monitors**: Set up scheduled collection runs for continuous testing
- **Import/Export**: Import and export collections for backup and sharing
- **Variable Management**: Work with collection and environment variables

## Installation

```bash
npm install
npm run build
```

## Configuration

1. Get your Postman API key from [Postman API Keys](https://web.postman.co/settings/me/api-keys)
2. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

3. Add your API key to the `.env` file:

```
POSTMAN_API_KEY=your_api_key_here
```

## Usage

### As MCP Server

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "postman": {
      "command": "node",
      "args": ["path/to/postman-mcp/dist/index.js"],
      "env": {
        "POSTMAN_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

### Development

```bash
npm run dev
```

## Available Tools

### Workspace Management
- **get_workspaces**: Get all Postman workspaces accessible with your API key

### Collection Management
- **get_collections**: Get all collections in a workspace
  - `workspaceId` (optional): Specific workspace ID
- **get_collection**: Get detailed information about a specific collection
  - `collectionId` (required): Collection ID
- **create_collection**: Create a new Postman collection
  - `name` (required): Collection name
  - `description` (optional): Collection description
  - `workspaceId` (optional): Workspace ID
- **update_collection**: Update an existing collection
  - `collectionId` (required): Collection ID
  - `name` (optional): New collection name
  - `description` (optional): New collection description
- **delete_collection**: Delete a Postman collection
  - `collectionId` (required): Collection ID
- **run_collection**: Execute all requests in a collection
  - `collectionId` (required): Collection ID
  - `environmentId` (optional): Environment ID for variable substitution
  - `iterations` (optional): Number of iterations to run (default: 1)
- **export_collection**: Export a collection for backup or sharing
  - `collectionId` (required): Collection ID
- **import_collection**: Import a collection from exported data
  - `collectionData` (required): Collection data to import
  - `workspaceId` (optional): Target workspace ID

### Folder Management
- **create_folder**: Create a folder in a collection
  - `collectionId` (required): Collection ID
  - `name` (required): Folder name
  - `parentFolderId` (optional): Parent folder ID for nested folders

### Request Management
- **create_request**: Add a new request to a collection
  - `collectionId` (required): Collection ID
  - `name` (required): Request name
  - `method` (required): HTTP method (GET, POST, PUT, DELETE, etc.)
  - `url` (required): Request URL
  - `headers` (optional): Request headers object
  - `body` (optional): Request body configuration
  - `tests` (optional): Test scripts array
  - `prerequest` (optional): Pre-request scripts array
- **update_request**: Update an existing request
  - `collectionId` (required): Collection ID
  - `requestId` (required): Request name/ID
  - `name` (optional): New request name
  - `method` (optional): HTTP method
  - `url` (optional): Request URL
  - `headers` (optional): Request headers
  - `body` (optional): Request body
  - `tests` (optional): Test scripts
  - `prerequest` (optional): Pre-request scripts
- **delete_request**: Delete a request from a collection
  - `collectionId` (required): Collection ID
  - `requestId` (required): Request name/ID
- **send_request**: Send a single HTTP request
  - `method` (required): HTTP method
  - `url` (required): Request URL
  - `headers` (optional): Request headers object
  - `body` (optional): Request body
  - `environmentId` (optional): Environment ID for variable substitution

### Environment Management
- **get_environments**: Get all environments in a workspace
  - `workspaceId` (optional): Specific workspace ID
- **get_environment**: Get detailed information about a specific environment
  - `environmentId` (required): Environment ID
- **create_environment**: Create a new Postman environment
  - `name` (required): Environment name
  - `variables` (required): Array of environment variables
  - `workspaceId` (optional): Workspace ID
- **update_environment**: Update an existing environment
  - `environmentId` (required): Environment ID
  - `name` (optional): New environment name
  - `variables` (optional): Updated environment variables
- **delete_environment**: Delete a Postman environment
  - `environmentId` (required): Environment ID

### Mock Server Management
- **get_mocks**: Get all Mock servers
  - `workspaceId` (optional): Workspace ID
- **create_mock**: Create a new Mock server
  - `collectionId` (required): Collection ID
  - `name` (required): Mock server name
  - `environmentId` (optional): Environment ID
  - `workspaceId` (optional): Workspace ID
- **delete_mock**: Delete a Mock server
  - `mockId` (required): Mock server ID

### Monitor Management
- **get_monitors**: Get all Monitors
  - `workspaceId` (optional): Workspace ID
- **create_monitor**: Create a new Monitor for scheduled collection runs
  - `collectionId` (required): Collection ID
  - `name` (required): Monitor name
  - `schedule` (required): Cron schedule expression (e.g., "0 */12 * * *")
  - `timezone` (optional): Timezone (default: UTC)
  - `environmentId` (optional): Environment ID
  - `workspaceId` (optional): Workspace ID
- **delete_monitor**: Delete a Monitor
  - `monitorId` (required): Monitor ID
- **get_monitor_runs**: Get Monitor run history
  - `monitorId` (required): Monitor ID
  - `limit` (optional): Number of runs to retrieve (default: 10)

## Scripts

- `npm run build` - Build the TypeScript project
- `npm run dev` - Run in development mode
- `npm start` - Run the built server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Type check without building

## Usage Examples for Automated Testing

### Creating a Test Collection
```javascript
// Create a new collection for API tests
await create_collection({
  name: "API Tests",
  description: "Automated test collection for REST API"
});

// Create a test environment
await create_environment({
  name: "Test Environment",
  variables: [
    { key: "baseUrl", value: "https://api.example.com" },
    { key: "apiKey", value: "your-api-key" }
  ]
});
```

### Adding Test Requests with Validation Scripts
```javascript
// Create a request with comprehensive test scripts
await create_request({
  collectionId: "your-collection-id",
  name: "User Registration Test",
  method: "POST",
  url: "{{baseUrl}}/users",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer {{apiKey}}"
  },
  body: {
    mode: "raw",
    raw: JSON.stringify({
      username: "testuser",
      email: "test@example.com",
      password: "securepassword"
    })
  },
  prerequest: [
    "// Set dynamic data",
    "const timestamp = Date.now();",
    "pm.environment.set('uniqueEmail', `test${timestamp}@example.com`);"
  ],
  tests: [
    "pm.test('Status code is 201', function () {",
    "    pm.response.to.have.status(201);",
    "});",
    "",
    "pm.test('Response has user ID', function () {",
    "    const jsonData = pm.response.json();",
    "    pm.expect(jsonData).to.have.property('id');",
    "    pm.environment.set('userId', jsonData.id);",
    "});",
    "",
    "pm.test('Response time is less than 2000ms', function () {",
    "    pm.expect(pm.response.responseTime).to.be.below(2000);",
    "});"
  ]
});
```

### Running Automated Tests
```javascript
// Execute the entire test collection
const results = await run_collection({
  collectionId: "your-collection-id",
  environmentId: "your-env-id",
  iterations: 1
});

// Set up scheduled monitoring for continuous testing
await create_monitor({
  collectionId: "your-collection-id",
  name: "Daily API Health Check",
  schedule: "0 9 * * *", // Run daily at 9 AM
  timezone: "UTC",
  environmentId: "your-env-id"
});
```

### Mock Server for Testing
```javascript
// Create a mock server for frontend testing
await create_mock({
  collectionId: "your-collection-id",
  name: "API Mock for Frontend Tests",
  environmentId: "your-env-id"
});
```

## Requirements

- Node.js 18+
- Postman API Key

## License

MIT