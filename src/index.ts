#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import dotenv from 'dotenv';
import { PostmanClient } from './postman-client.js';
import { 
  handleGetCollections,
  handleGetCollection,
  handleRunCollection,
  handleGetEnvironments,
  handleGetEnvironment,
  handleCreateRequest,
  handleSendRequest,
  handleGetWorkspaces,
  handleCreateCollection,
  handleUpdateCollection,
  handleDeleteCollection,
  handleCreateFolder,
  handleUpdateRequest,
  handleDeleteRequest,
  handleCreateEnvironment,
  handleUpdateEnvironment,
  handleDeleteEnvironment,
  handleExportCollection,
  handleImportCollection,
  handleGetMocks,
  handleCreateMock,
  handleDeleteMock,
  handleGetMonitors,
  handleCreateMonitor,
  handleDeleteMonitor,
  handleGetMonitorRuns,
  handleMoveRequestToFolder,
  handleCreateCollectionSDK,
  handleAddFolderSDK,
  handleAddRequestSDK,
  handleUpdateRequestSDK,
  handleExportCollectionSDK,
  handleUploadCollectionSDK,
  handleCreateEnvironmentSDK,
  handleAddVariableSDK
} from './handlers.js';

dotenv.config();

const server = new Server(
  {
    name: 'postman-mcp',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const postmanClient = new PostmanClient(process.env.POSTMAN_API_KEY || '');

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_workspaces',
        description: 'Get all Postman workspaces',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'get_collections',
        description: 'Get all Postman collections in a workspace',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
        },
      },
      {
        name: 'get_collection',
        description: 'Get details of a specific Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
          },
          required: ['collectionId'],
        },
      },
      {
        name: 'run_collection',
        description: 'Run a Postman collection with Newman',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            environmentId: {
              type: 'string',
              description: 'Environment ID (optional)',
            },
            iterations: {
              type: 'number',
              description: 'Number of iterations (default: 1)',
            },
          },
          required: ['collectionId'],
        },
      },
      {
        name: 'get_environments',
        description: 'Get all Postman environments',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
        },
      },
      {
        name: 'get_environment',
        description: 'Get details of a specific Postman environment',
        inputSchema: {
          type: 'object',
          properties: {
            environmentId: {
              type: 'string',
              description: 'Environment ID',
            },
          },
          required: ['environmentId'],
        },
      },
      {
        name: 'create_request',
        description: 'Create a new request in a Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            name: {
              type: 'string',
              description: 'Request name',
            },
            method: {
              type: 'string',
              enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              description: 'HTTP method',
            },
            url: {
              type: 'string',
              description: 'Request URL',
            },
            headers: {
              type: 'object',
              description: 'Request headers',
            },
            body: {
              type: 'object',
              description: 'Request body',
              properties: {
                mode: {
                  type: 'string',
                  enum: ['raw', 'urlencoded', 'formdata', 'file'],
                },
                raw: {
                  type: 'string',
                },
              },
            },
            tests: {
              type: 'array',
              items: { type: 'string' },
              description: 'Test scripts (optional)',
            },
            prerequest: {
              type: 'array',
              items: { type: 'string' },
              description: 'Pre-request scripts (optional)',
            },
            folderId: {
              type: 'string',
              description: 'Folder ID to add request to (optional)',
            },
          },
          required: ['collectionId', 'name', 'method', 'url'],
        },
      },
      {
        name: 'move_request_to_folder',
        description: 'Move a request to a specific folder in a collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            requestId: {
              type: 'string',
              description: 'Request name/ID to move',
            },
            folderId: {
              type: 'string',
              description: 'Target folder name/ID',
            },
          },
          required: ['collectionId', 'requestId', 'folderId'],
        },
      },
      {
        name: 'send_request',
        description: 'Send a single HTTP request using Postman format',
        inputSchema: {
          type: 'object',
          properties: {
            method: {
              type: 'string',
              enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              description: 'HTTP method',
            },
            url: {
              type: 'string',
              description: 'Request URL',
            },
            headers: {
              type: 'object',
              description: 'Request headers',
            },
            body: {
              type: 'object',
              description: 'Request body',
              properties: {
                mode: {
                  type: 'string',
                  enum: ['raw', 'urlencoded', 'formdata'],
                },
                raw: {
                  type: 'string',
                },
                urlencoded: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      key: { type: 'string' },
                      value: { type: 'string' },
                    },
                  },
                },
              },
            },
            environmentId: {
              type: 'string',
              description: 'Environment ID to use for variable substitution',
            },
          },
          required: ['method', 'url'],
        },
      },
      {
        name: 'create_collection',
        description: 'Create a new Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Collection name',
            },
            description: {
              type: 'string',
              description: 'Collection description (optional)',
            },
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'update_collection',
        description: 'Update an existing Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            name: {
              type: 'string',
              description: 'New collection name (optional)',
            },
            description: {
              type: 'string',
              description: 'New collection description (optional)',
            },
          },
          required: ['collectionId'],
        },
      },
      {
        name: 'delete_collection',
        description: 'Delete a Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
          },
          required: ['collectionId'],
        },
      },
      {
        name: 'create_folder',
        description: 'Create a folder in a Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            name: {
              type: 'string',
              description: 'Folder name',
            },
            parentFolderId: {
              type: 'string',
              description: 'Parent folder ID (optional)',
            },
          },
          required: ['collectionId', 'name'],
        },
      },
      {
        name: 'update_request',
        description: 'Update an existing request in a collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            requestId: {
              type: 'string',
              description: 'Request name/ID',
            },
            name: {
              type: 'string',
              description: 'New request name (optional)',
            },
            method: {
              type: 'string',
              enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              description: 'HTTP method (optional)',
            },
            url: {
              type: 'string',
              description: 'Request URL (optional)',
            },
            headers: {
              type: 'object',
              description: 'Request headers (optional)',
            },
            body: {
              type: 'object',
              description: 'Request body (optional)',
            },
            tests: {
              type: 'array',
              items: { type: 'string' },
              description: 'Test scripts (optional)',
            },
            prerequest: {
              type: 'array',
              items: { type: 'string' },
              description: 'Pre-request scripts (optional)',
            },
          },
          required: ['collectionId', 'requestId'],
        },
      },
      {
        name: 'delete_request',
        description: 'Delete a request from a collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            requestId: {
              type: 'string',
              description: 'Request name/ID',
            },
          },
          required: ['collectionId', 'requestId'],
        },
      },
      {
        name: 'create_environment',
        description: 'Create a new Postman environment',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Environment name',
            },
            variables: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: { type: 'string' },
                  value: { type: 'string' },
                  type: { type: 'string' },
                },
                required: ['key', 'value'],
              },
              description: 'Environment variables',
            },
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
          required: ['name', 'variables'],
        },
      },
      {
        name: 'update_environment',
        description: 'Update an existing Postman environment',
        inputSchema: {
          type: 'object',
          properties: {
            environmentId: {
              type: 'string',
              description: 'Environment ID',
            },
            name: {
              type: 'string',
              description: 'New environment name (optional)',
            },
            variables: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: { type: 'string' },
                  value: { type: 'string' },
                  type: { type: 'string' },
                },
                required: ['key', 'value'],
              },
              description: 'Environment variables (optional)',
            },
          },
          required: ['environmentId'],
        },
      },
      {
        name: 'delete_environment',
        description: 'Delete a Postman environment',
        inputSchema: {
          type: 'object',
          properties: {
            environmentId: {
              type: 'string',
              description: 'Environment ID',
            },
          },
          required: ['environmentId'],
        },
      },
      {
        name: 'export_collection',
        description: 'Export a Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
          },
          required: ['collectionId'],
        },
      },
      {
        name: 'import_collection',
        description: 'Import a Postman collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionData: {
              type: 'object',
              description: 'Collection data to import',
            },
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
          required: ['collectionData'],
        },
      },
      {
        name: 'get_mocks',
        description: 'Get all Mock servers',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
        },
      },
      {
        name: 'create_mock',
        description: 'Create a new Mock server',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            name: {
              type: 'string',
              description: 'Mock server name',
            },
            environmentId: {
              type: 'string',
              description: 'Environment ID (optional)',
            },
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
          required: ['collectionId', 'name'],
        },
      },
      {
        name: 'delete_mock',
        description: 'Delete a Mock server',
        inputSchema: {
          type: 'object',
          properties: {
            mockId: {
              type: 'string',
              description: 'Mock server ID',
            },
          },
          required: ['mockId'],
        },
      },
      {
        name: 'get_monitors',
        description: 'Get all Monitors',
        inputSchema: {
          type: 'object',
          properties: {
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
        },
      },
      {
        name: 'create_monitor',
        description: 'Create a new Monitor for scheduled collection runs',
        inputSchema: {
          type: 'object',
          properties: {
            collectionId: {
              type: 'string',
              description: 'Collection ID',
            },
            name: {
              type: 'string',
              description: 'Monitor name',
            },
            schedule: {
              type: 'string',
              description: 'Cron schedule expression (e.g., "0 */12 * * *" for every 12 hours)',
            },
            timezone: {
              type: 'string',
              description: 'Timezone (default: UTC)',
            },
            environmentId: {
              type: 'string',
              description: 'Environment ID (optional)',
            },
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
          required: ['collectionId', 'name', 'schedule'],
        },
      },
      {
        name: 'delete_monitor',
        description: 'Delete a Monitor',
        inputSchema: {
          type: 'object',
          properties: {
            monitorId: {
              type: 'string',
              description: 'Monitor ID',
            },
          },
          required: ['monitorId'],
        },
      },
      {
        name: 'get_monitor_runs',
        description: 'Get Monitor run history',
        inputSchema: {
          type: 'object',
          properties: {
            monitorId: {
              type: 'string',
              description: 'Monitor ID',
            },
            limit: {
              type: 'number',
              description: 'Number of runs to retrieve (default: 10)',
            },
          },
          required: ['monitorId'],
        },
      },
      // SDK-based tools for better collection management
      {
        name: 'create_collection_sdk',
        description: 'Create a new Postman collection using SDK (with proper URL and test support)',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Collection name',
            },
            description: {
              type: 'string',
              description: 'Collection description (optional)',
            },
            baseUrl: {
              type: 'string',
              description: 'Base URL variable value (optional)',
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'add_folder_sdk',
        description: 'Add a folder to SDK collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionName: {
              type: 'string',
              description: 'Collection name (from create_collection_sdk)',
            },
            folderName: {
              type: 'string',
              description: 'Folder name',
            },
            parentFolderId: {
              type: 'string',
              description: 'Parent folder name (optional)',
            },
          },
          required: ['collectionName', 'folderName'],
        },
      },
      {
        name: 'add_request_sdk',
        description: 'Add a request to SDK collection with full support for tests and scripts',
        inputSchema: {
          type: 'object',
          properties: {
            collectionName: {
              type: 'string',
              description: 'Collection name',
            },
            name: {
              type: 'string',
              description: 'Request name',
            },
            method: {
              type: 'string',
              enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              description: 'HTTP method',
            },
            url: {
              type: 'string',
              description: 'Request URL (supports variables like {{baseUrl}})',
            },
            headers: {
              type: 'object',
              description: 'Request headers',
            },
            body: {
              type: 'object',
              description: 'Request body',
            },
            tests: {
              type: 'array',
              items: { type: 'string' },
              description: 'Test scripts',
            },
            prerequest: {
              type: 'array',
              items: { type: 'string' },
              description: 'Pre-request scripts',
            },
            folderId: {
              type: 'string',
              description: 'Folder name to add request to',
            },
          },
          required: ['collectionName', 'name', 'method', 'url'],
        },
      },
      {
        name: 'update_request_sdk',
        description: 'Update a request in SDK collection',
        inputSchema: {
          type: 'object',
          properties: {
            collectionName: {
              type: 'string',
              description: 'Collection name',
            },
            requestId: {
              type: 'string',
              description: 'Request name to update',
            },
            name: {
              type: 'string',
              description: 'New request name (optional)',
            },
            method: {
              type: 'string',
              enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
              description: 'HTTP method (optional)',
            },
            url: {
              type: 'string',
              description: 'Request URL (optional)',
            },
            headers: {
              type: 'object',
              description: 'Request headers (optional)',
            },
            body: {
              type: 'object',
              description: 'Request body (optional)',
            },
            tests: {
              type: 'array',
              items: { type: 'string' },
              description: 'Test scripts (optional)',
            },
            prerequest: {
              type: 'array',
              items: { type: 'string' },
              description: 'Pre-request scripts (optional)',
            },
          },
          required: ['collectionName', 'requestId'],
        },
      },
      {
        name: 'export_collection_sdk',
        description: 'Export SDK collection to JSON file',
        inputSchema: {
          type: 'object',
          properties: {
            collectionName: {
              type: 'string',
              description: 'Collection name',
            },
            filePath: {
              type: 'string',
              description: 'File path to export to',
            },
          },
          required: ['collectionName', 'filePath'],
        },
      },
      {
        name: 'upload_collection_sdk',
        description: 'Upload SDK collection to Postman API',
        inputSchema: {
          type: 'object',
          properties: {
            collectionName: {
              type: 'string',
              description: 'Collection name',
            },
            workspaceId: {
              type: 'string',
              description: 'Workspace ID (optional)',
            },
          },
          required: ['collectionName'],
        },
      },
      {
        name: 'create_environment_sdk',
        description: 'Create environment using SDK',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Environment name',
            },
            variables: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: { type: 'string' },
                  value: { type: 'string' },
                  type: { type: 'string' },
                },
                required: ['key', 'value'],
              },
              description: 'Initial variables (optional)',
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'add_variable_sdk',
        description: 'Add variable to SDK environment',
        inputSchema: {
          type: 'object',
          properties: {
            environmentName: {
              type: 'string',
              description: 'Environment name',
            },
            key: {
              type: 'string',
              description: 'Variable key',
            },
            value: {
              type: 'string',
              description: 'Variable value',
            },
            type: {
              type: 'string',
              description: 'Variable type (default: "default")',
            },
          },
          required: ['environmentName', 'key', 'value'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'get_workspaces':
        return await handleGetWorkspaces(postmanClient);
      
      case 'get_collections':
        return await handleGetCollections(postmanClient, args);
      
      case 'get_collection':
        return await handleGetCollection(postmanClient, args);
      
      case 'run_collection':
        return await handleRunCollection(postmanClient, args);
      
      case 'get_environments':
        return await handleGetEnvironments(postmanClient, args);
      
      case 'get_environment':
        return await handleGetEnvironment(postmanClient, args);
      
      case 'create_request':
        return await handleCreateRequest(postmanClient, args);
      
      case 'send_request':
        return await handleSendRequest(postmanClient, args);

      case 'create_collection':
        return await handleCreateCollection(postmanClient, args);

      case 'update_collection':
        return await handleUpdateCollection(postmanClient, args);

      case 'delete_collection':
        return await handleDeleteCollection(postmanClient, args);

      case 'create_folder':
        return await handleCreateFolder(postmanClient, args);

      case 'update_request':
        return await handleUpdateRequest(postmanClient, args);

      case 'delete_request':
        return await handleDeleteRequest(postmanClient, args);

      case 'create_environment':
        return await handleCreateEnvironment(postmanClient, args);

      case 'update_environment':
        return await handleUpdateEnvironment(postmanClient, args);

      case 'delete_environment':
        return await handleDeleteEnvironment(postmanClient, args);

      case 'export_collection':
        return await handleExportCollection(postmanClient, args);

      case 'import_collection':
        return await handleImportCollection(postmanClient, args);

      case 'get_mocks':
        return await handleGetMocks(postmanClient, args);

      case 'create_mock':
        return await handleCreateMock(postmanClient, args);

      case 'delete_mock':
        return await handleDeleteMock(postmanClient, args);

      case 'get_monitors':
        return await handleGetMonitors(postmanClient, args);

      case 'create_monitor':
        return await handleCreateMonitor(postmanClient, args);

      case 'delete_monitor':
        return await handleDeleteMonitor(postmanClient, args);

      case 'get_monitor_runs':
        return await handleGetMonitorRuns(postmanClient, args);
      case 'move_request_to_folder':
        return await handleMoveRequestToFolder(postmanClient, args);
      
      // SDK-based handlers
      case 'create_collection_sdk':
        return await handleCreateCollectionSDK(postmanClient, args);
      
      case 'add_folder_sdk':
        return await handleAddFolderSDK(postmanClient, args);
      
      case 'add_request_sdk':
        return await handleAddRequestSDK(postmanClient, args);
      
      case 'update_request_sdk':
        return await handleUpdateRequestSDK(postmanClient, args);
      
      case 'export_collection_sdk':
        return await handleExportCollectionSDK(postmanClient, args);
      
      case 'upload_collection_sdk':
        return await handleUploadCollectionSDK(postmanClient, args);
      
      case 'create_environment_sdk':
        return await handleCreateEnvironmentSDK(postmanClient, args);
      
      case 'add_variable_sdk':
        return await handleAddVariableSDK(postmanClient, args);
      
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Postman MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});