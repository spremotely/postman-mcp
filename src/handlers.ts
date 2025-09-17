import { PostmanClient } from './postman-client.js';
import { CollectionBuilder, EnvironmentBuilder } from './collection-builder.js';
import * as fs from 'fs';
import * as path from 'path';

export async function handleGetWorkspaces(client: PostmanClient) {
  const workspaces = await client.getWorkspaces();
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(workspaces, null, 2),
      },
    ],
  };
}

export async function handleGetCollections(client: PostmanClient, args: any) {
  const collections = await client.getCollections(args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(collections, null, 2),
      },
    ],
  };
}

export async function handleGetCollection(client: PostmanClient, args: any) {
  if (!args.collectionId) {
    throw new Error('collectionId is required');
  }
  
  const collection = await client.getCollection(args.collectionId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(collection, null, 2),
      },
    ],
  };
}

export async function handleRunCollection(client: PostmanClient, args: any) {
  if (!args.collectionId) {
    throw new Error('collectionId is required');
  }
  
  const results = await client.runCollection(args.collectionId, {
    environmentId: args.environmentId,
    iterations: args.iterations,
  });
  
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(results, null, 2),
      },
    ],
  };
}

export async function handleGetEnvironments(client: PostmanClient, args: any) {
  const environments = await client.getEnvironments(args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(environments, null, 2),
      },
    ],
  };
}

export async function handleGetEnvironment(client: PostmanClient, args: any) {
  if (!args.environmentId) {
    throw new Error('environmentId is required');
  }
  
  const environment = await client.getEnvironment(args.environmentId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(environment, null, 2),
      },
    ],
  };
}

export async function handleCreateCollection(client: PostmanClient, args: any) {
  if (!args.name) {
    throw new Error('name is required');
  }
  
  const result = await client.createCollection(args.name, args.description, args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleUpdateCollection(client: PostmanClient, args: any) {
  if (!args.collectionId) {
    throw new Error('collectionId is required');
  }
  
  const result = await client.updateCollection(args.collectionId, {
    name: args.name,
    description: args.description,
  });
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleDeleteCollection(client: PostmanClient, args: any) {
  if (!args.collectionId) {
    throw new Error('collectionId is required');
  }
  
  const result = await client.deleteCollection(args.collectionId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleCreateFolder(client: PostmanClient, args: any) {
  if (!args.collectionId || !args.name) {
    throw new Error('collectionId and name are required');
  }
  
  const result = await client.createFolder(args.collectionId, args.name, args.parentFolderId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleUpdateRequest(client: PostmanClient, args: any) {
  if (!args.collectionId || !args.requestId) {
    throw new Error('collectionId and requestId are required');
  }
  
  const updates: any = {};
  if (args.name) updates.name = args.name;
  if (args.method) updates.method = args.method;
  if (args.url) updates.url = args.url;
  if (args.headers) updates.header = Object.entries(args.headers).map(([key, value]) => ({ key, value }));
  if (args.body) updates.body = args.body;
  if (args.tests) {
    updates.event = updates.event || [];
    updates.event.push({
      listen: 'test',
      script: {
        exec: Array.isArray(args.tests) ? args.tests : [args.tests]
      }
    });
  }
  if (args.prerequest) {
    updates.event = updates.event || [];
    updates.event.push({
      listen: 'prerequest',
      script: {
        exec: Array.isArray(args.prerequest) ? args.prerequest : [args.prerequest]
      }
    });
  }
  
  const result = await client.updateRequest(args.collectionId, args.requestId, updates);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleDeleteRequest(client: PostmanClient, args: any) {
  if (!args.collectionId || !args.requestId) {
    throw new Error('collectionId and requestId are required');
  }
  
  const result = await client.deleteRequest(args.collectionId, args.requestId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleCreateEnvironment(client: PostmanClient, args: any) {
  if (!args.name || !args.variables) {
    throw new Error('name and variables are required');
  }
  
  const result = await client.createEnvironment(args.name, args.variables, args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleUpdateEnvironment(client: PostmanClient, args: any) {
  if (!args.environmentId) {
    throw new Error('environmentId is required');
  }
  
  const result = await client.updateEnvironment(args.environmentId, {
    name: args.name,
    variables: args.variables,
  });
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleDeleteEnvironment(client: PostmanClient, args: any) {
  if (!args.environmentId) {
    throw new Error('environmentId is required');
  }
  
  const result = await client.deleteEnvironment(args.environmentId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleExportCollection(client: PostmanClient, args: any) {
  if (!args.collectionId) {
    throw new Error('collectionId is required');
  }
  
  const result = await client.exportCollection(args.collectionId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleImportCollection(client: PostmanClient, args: any) {
  if (!args.collectionData) {
    throw new Error('collectionData is required');
  }
  
  const result = await client.importCollection(args.collectionData, args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleGetMocks(client: PostmanClient, args: any) {
  const result = await client.getMocks(args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleCreateMock(client: PostmanClient, args: any) {
  if (!args.collectionId || !args.name) {
    throw new Error('collectionId and name are required');
  }
  
  const result = await client.createMock(args.collectionId, args.name, args.environmentId, args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleDeleteMock(client: PostmanClient, args: any) {
  if (!args.mockId) {
    throw new Error('mockId is required');
  }
  
  const result = await client.deleteMock(args.mockId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleGetMonitors(client: PostmanClient, args: any) {
  const result = await client.getMonitors(args.workspaceId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleCreateMonitor(client: PostmanClient, args: any) {
  if (!args.collectionId || !args.name || !args.schedule) {
    throw new Error('collectionId, name, and schedule are required');
  }
  
  const result = await client.createMonitor(
    args.collectionId,
    args.name,
    args.schedule,
    args.timezone || 'UTC',
    args.environmentId,
    args.workspaceId
  );
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleDeleteMonitor(client: PostmanClient, args: any) {
  if (!args.monitorId) {
    throw new Error('monitorId is required');
  }
  
  const result = await client.deleteMonitor(args.monitorId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleGetMonitorRuns(client: PostmanClient, args: any) {
  if (!args.monitorId) {
    throw new Error('monitorId is required');
  }
  
  const result = await client.getMonitorRuns(args.monitorId, args.limit);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleCreateRequest(client: PostmanClient, args: any) {
  if (!args.collectionId || !args.name || !args.method || !args.url) {
    throw new Error('collectionId, name, method, and url are required');
  }
  
  const requestData: any = {
    name: args.name,
    method: args.method,
    url: args.url,
    header: args.headers ? Object.entries(args.headers).map(([key, value]) => ({
      key,
      value: String(value),
    })) : undefined,
    body: args.body,
  };

  // Add event array for test and prerequest scripts
  if (args.tests || args.prerequest) {
    requestData.event = [];
    
    if (args.tests) {
      requestData.event.push({
        listen: 'test',
        script: {
          exec: Array.isArray(args.tests) ? args.tests : [args.tests]
        }
      });
    }

    if (args.prerequest) {
      requestData.event.push({
        listen: 'prerequest',
        script: {
          exec: Array.isArray(args.prerequest) ? args.prerequest : [args.prerequest]
        }
      });
    }
  }
  
  const result = await client.createRequest(args.collectionId, requestData, args.folderId);
  
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleMoveRequestToFolder(client: PostmanClient, args: any) {
  if (!args.collectionId || !args.requestId || !args.folderId) {
    throw new Error('collectionId, requestId, and folderId are required');
  }
  
  const result = await client.moveRequestToFolder(args.collectionId, args.requestId, args.folderId);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

export async function handleSendRequest(client: PostmanClient, args: any) {
  if (!args.method || !args.url) {
    throw new Error('method and url are required');
  }
  
  let body = args.body;
  
  if (args.body?.mode === 'urlencoded' && args.body?.urlencoded) {
    const params = new URLSearchParams();
    args.body.urlencoded.forEach((item: any) => {
      params.append(item.key, item.value);
    });
    body = params.toString();
  } else if (args.body?.mode === 'raw') {
    body = args.body.raw;
  }
  
  const result = await client.sendRequest({
    method: args.method,
    url: args.url,
    headers: args.headers,
    body,
    environmentId: args.environmentId,
  });
  
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

// SDK-based handlers
export async function handleCreateCollectionSDK(client: PostmanClient, args: any) {
  if (!args.name) {
    throw new Error('name is required');
  }
  
  const builder = client.createCollectionWithSDK(args.name, args.description, args.baseUrl);
  
  return {
    content: [
      {
        type: 'text',
        text: `Collection builder '${args.name}' created successfully. Use 'add_folder_sdk' and 'add_request_sdk' to add items.`,
      },
    ],
  };
}

export async function handleAddFolderSDK(client: PostmanClient, args: any) {
  if (!args.collectionName || !args.folderName) {
    throw new Error('collectionName and folderName are required');
  }
  
  const builder = client.getCollectionBuilder(args.collectionName);
  if (!builder) {
    throw new Error(`Collection builder '${args.collectionName}' not found. Create it first with 'create_collection_sdk'.`);
  }
  
  const folderId = builder.addFolder(args.folderName, args.parentFolderId);
  
  return {
    content: [
      {
        type: 'text',
        text: `Folder '${args.folderName}' added to collection '${args.collectionName}'.`,
      },
    ],
  };
}

export async function handleAddRequestSDK(client: PostmanClient, args: any) {
  if (!args.collectionName || !args.name || !args.method || !args.url) {
    throw new Error('collectionName, name, method, and url are required');
  }
  
  const builder = client.getCollectionBuilder(args.collectionName);
  if (!builder) {
    throw new Error(`Collection builder '${args.collectionName}' not found. Create it first with 'create_collection_sdk'.`);
  }
  
  const requestId = builder.addRequest({
    name: args.name,
    method: args.method,
    url: args.url,
    headers: args.headers,
    body: args.body,
    tests: args.tests,
    prerequest: args.prerequest,
    folderId: args.folderId
  });
  
  return {
    content: [
      {
        type: 'text',
        text: `Request '${args.name}' added to collection '${args.collectionName}'.`,
      },
    ],
  };
}

export async function handleUpdateRequestSDK(client: PostmanClient, args: any) {
  if (!args.collectionName || !args.requestId) {
    throw new Error('collectionName and requestId are required');
  }
  
  const builder = client.getCollectionBuilder(args.collectionName);
  if (!builder) {
    throw new Error(`Collection builder '${args.collectionName}' not found.`);
  }
  
  const success = builder.updateRequest(args.requestId, {
    name: args.name,
    method: args.method,
    url: args.url,
    headers: args.headers,
    body: args.body,
    tests: args.tests,
    prerequest: args.prerequest
  });
  
  if (!success) {
    throw new Error(`Request '${args.requestId}' not found in collection.`);
  }
  
  return {
    content: [
      {
        type: 'text',
        text: `Request '${args.requestId}' updated successfully.`,
      },
    ],
  };
}

export async function handleExportCollectionSDK(client: PostmanClient, args: any) {
  if (!args.collectionName || !args.filePath) {
    throw new Error('collectionName and filePath are required');
  }
  
  try {
    client.exportCollectionToFile(args.collectionName, args.filePath);
    
    return {
      content: [
        {
          type: 'text',
          text: `Collection '${args.collectionName}' exported to '${args.filePath}'.`,
        },
      ],
    };
  } catch (error) {
    throw new Error(`Failed to export collection: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function handleUploadCollectionSDK(client: PostmanClient, args: any) {
  if (!args.collectionName) {
    throw new Error('collectionName is required');
  }
  
  try {
    const result = await client.uploadCollectionFromBuilder(args.collectionName, args.workspaceId);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    throw new Error(`Failed to upload collection: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function handleCreateEnvironmentSDK(client: PostmanClient, args: any) {
  if (!args.name) {
    throw new Error('name is required');
  }
  
  const builder = client.createEnvironmentWithSDK(args.name);
  
  // Add initial variables if provided
  if (args.variables && Array.isArray(args.variables)) {
    args.variables.forEach((v: any) => {
      builder.addVariable(v.key, v.value, v.type || 'default');
    });
  }
  
  return {
    content: [
      {
        type: 'text',
        text: `Environment builder '${args.name}' created successfully.`,
      },
    ],
  };
}

export async function handleAddVariableSDK(client: PostmanClient, args: any) {
  if (!args.environmentName || !args.key || !args.value) {
    throw new Error('environmentName, key, and value are required');
  }
  
  const builder = client.getEnvironmentBuilder(args.environmentName);
  if (!builder) {
    throw new Error(`Environment builder '${args.environmentName}' not found.`);
  }
  
  builder.addVariable(args.key, args.value, args.type || 'default');
  
  return {
    content: [
      {
        type: 'text',
        text: `Variable '${args.key}' added to environment '${args.environmentName}'.`,
      },
    ],
  };
}