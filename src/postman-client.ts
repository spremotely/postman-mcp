import axios, { AxiosInstance } from 'axios';
import { CollectionBuilder, EnvironmentBuilder, RequestBuilderOptions } from './collection-builder.js';
import * as fs from 'fs';
import * as path from 'path';

export interface PostmanCollection {
  id: string;
  name: string;
  description?: string;
  workspace?: string;
}

export interface PostmanEnvironment {
  id: string;
  name: string;
  values: Array<{
    key: string;
    value: string;
    enabled: boolean;
  }>;
}

export interface PostmanWorkspace {
  id: string;
  name: string;
  type: string;
  description?: string;
}

export interface PostmanRequest {
  name: string;
  method: string;
  url: string | { raw: string };
  header?: Array<{
    key: string;
    value: string;
  }>;
  body?: {
    mode: string;
    raw?: string;
    urlencoded?: Array<{
      key: string;
      value: string;
    }>;
    formdata?: Array<{
      key: string;
      value: string;
      type?: string;
    }>;
  };
  event?: Array<{
    listen: 'prerequest' | 'test';
    script: {
      exec: string[];
    };
  }>;
}

export interface PostmanFolder {
  name: string;
  description?: string;
  item?: Array<PostmanRequest | PostmanFolder>;
}

export interface PostmanVariable {
  key: string;
  value: string;
  type?: string;
}

export interface PostmanAuth {
  type: string;
  [key: string]: any;
}

export interface PostmanMock {
  id: string;
  name: string;
  collection: string;
  environment?: string;
  url: string;
}

export interface PostmanMonitor {
  id: string;
  name: string;
  collection: string;
  environment?: string;
  schedule: {
    cron: string;
    timezone: string;
  };
}

export class PostmanClient {
  private api: AxiosInstance;
  private apiKey: string;
  private collections: Map<string, CollectionBuilder> = new Map();
  private environments: Map<string, EnvironmentBuilder> = new Map();

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('Postman API key is required. Set POSTMAN_API_KEY environment variable.');
    }
    
    this.apiKey = apiKey;
    this.api = axios.create({
      baseURL: 'https://api.postman.com',
      headers: {
        'X-Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
    });
  }

  async getWorkspaces() {
    const response = await this.api.get('/workspaces');
    return response.data.workspaces;
  }

  async getCollections(workspaceId?: string) {
    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.get('/collections', { params });
    return response.data.collections;
  }

  async getCollection(collectionId: string) {
    const response = await this.api.get(`/collections/${collectionId}`);
    return response.data.collection;
  }

  async getEnvironments(workspaceId?: string) {
    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.get('/environments', { params });
    return response.data.environments;
  }

  async getEnvironment(environmentId: string) {
    const response = await this.api.get(`/environments/${environmentId}`);
    return response.data.environment;
  }

  async createRequest(collectionId: string, request: PostmanRequest, folderId?: string) {
    const collection = await this.getCollection(collectionId);
    
    if (!collection.item) {
      collection.item = [];
    }
    
    // Prepare the request object with all properties including events
    const requestItem: any = {
      name: request.name,
      event: request.event || [],
      request: {
        method: request.method,
        header: request.header || [],
        body: request.body,
        url: request.url,
      },
    };
    
    // If folderId is provided, add to specific folder
    if (folderId) {
      let folderFound = false;
      
      // Find the folder and add the request to it
      for (let i = 0; i < collection.item.length; i++) {
        if (collection.item[i].name === folderId) {
          if (!collection.item[i].item) {
            collection.item[i].item = [];
          }
          collection.item[i].item.push(requestItem);
          folderFound = true;
          break;
        }
      }
      
      if (!folderFound) {
        // If folder not found, add to root
        console.log(`Warning: Folder "${folderId}" not found, adding request to root`);
        collection.item.push(requestItem);
      }
    } else {
      // Add to root of collection
      collection.item.push(requestItem);
    }

    const response = await this.api.put(`/collections/${collectionId}`, {
      collection,
    });
    
    return response.data;
  }

  async sendRequest(request: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: any;
    environmentId?: string;
  }): Promise<{
    status: number;
    statusText: string;
    headers: any;
    data: any;
  }> {
    let processedUrl = request.url;
    const processedHeaders = { ...request.headers };

    if (request.environmentId) {
      const env = await this.getEnvironment(request.environmentId);
      
      env.values.forEach((variable: any) => {
        if (variable.enabled) {
          const placeholder = `{{${variable.key}}}`;
          processedUrl = processedUrl.replace(placeholder, variable.value);
          
          Object.keys(processedHeaders).forEach(key => {
            processedHeaders[key] = processedHeaders[key].replace(placeholder, variable.value);
          });
        }
      });
    }

    try {
      const response = await axios({
        method: request.method,
        url: processedUrl,
        headers: processedHeaders,
        data: request.body,
        validateStatus: () => true,
      });

      return {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
      };
    } catch (error) {
      throw new Error(`Request failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async createCollection(name: string, description?: string, workspaceId?: string) {
    const collectionData = {
      collection: {
        info: {
          name,
          description: description || '',
          schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
        },
        item: []
      }
    };

    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.post('/collections', collectionData, { params });
    return response.data;
  }

  async updateCollection(collectionId: string, updates: {
    name?: string;
    description?: string;
  }) {
    const collection = await this.getCollection(collectionId);
    
    if (updates.name) {
      collection.info.name = updates.name;
    }
    if (updates.description) {
      collection.info.description = updates.description;
    }

    const response = await this.api.put(`/collections/${collectionId}`, {
      collection
    });
    return response.data;
  }

  async deleteCollection(collectionId: string) {
    const response = await this.api.delete(`/collections/${collectionId}`);
    return response.data;
  }

  async createFolder(collectionId: string, folderName: string, parentFolderId?: string) {
    const collection = await this.getCollection(collectionId);
    
    const folder = {
      name: folderName,
      item: []
    };

    if (parentFolderId) {
      // Find parent folder and add to it
      const findAndAddToFolder = (items: any[], folderId: string): boolean => {
        for (const item of items) {
          if (item.name === folderId) {
            if (!item.item) item.item = [];
            item.item.push(folder);
            return true;
          }
          if (item.item && findAndAddToFolder(item.item, folderId)) {
            return true;
          }
        }
        return false;
      };
      findAndAddToFolder(collection.item, parentFolderId);
    } else {
      collection.item.push(folder);
    }

    const response = await this.api.put(`/collections/${collectionId}`, {
      collection
    });
    return response.data;
  }

  async updateRequest(collectionId: string, requestId: string, updates: Partial<PostmanRequest>) {
    const collection = await this.getCollection(collectionId);
    
    const findAndUpdateRequest = (items: any[], reqId: string): boolean => {
      for (const item of items) {
        if (item.name === reqId) {
          // Update request properties
          if (!item.request) {
            item.request = {};
          }
          
          // Update basic request properties
          if (updates.method) item.request.method = updates.method;
          if (updates.url) {
            item.request.url = typeof updates.url === 'string' ? { raw: updates.url } : updates.url;
          }
          if (updates.header) item.request.header = updates.header;
          if (updates.body) item.request.body = updates.body;
          
          // Update name if provided
          if (updates.name) item.name = updates.name;
          
          // Update or add events (test and prerequest scripts)
          if (updates.event) {
            item.event = updates.event;
          }
          
          return true;
        }
        if (item.item && findAndUpdateRequest(item.item, reqId)) {
          return true;
        }
      }
      return false;
    };

    const found = findAndUpdateRequest(collection.item, requestId);
    if (!found) {
      throw new Error(`Request with name/id "${requestId}" not found in collection`);
    }

    const response = await this.api.put(`/collections/${collectionId}`, {
      collection
    });
    return response.data;
  }

  async deleteRequest(collectionId: string, requestId: string) {
    const collection = await this.getCollection(collectionId);
    
    const findAndDeleteRequest = (items: any[], reqId: string): boolean => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].name === reqId) {
          items.splice(i, 1);
          return true;
        }
        if (items[i].item && findAndDeleteRequest(items[i].item, reqId)) {
          return true;
        }
      }
      return false;
    };

    findAndDeleteRequest(collection.item, requestId);

    const response = await this.api.put(`/collections/${collectionId}`, {
      collection
    });
    return response.data;
  }

  async moveRequestToFolder(collectionId: string, requestId: string, folderId: string) {
    const collection = await this.getCollection(collectionId);
    
    let requestToMove: any = null;
    
    // Find and remove the request from its current location
    const findAndRemoveRequest = (items: any[], reqId: string): boolean => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].name === reqId) {
          requestToMove = items[i];
          items.splice(i, 1);
          return true;
        }
        if (items[i].item && findAndRemoveRequest(items[i].item, reqId)) {
          return true;
        }
      }
      return false;
    };
    
    // Find the target folder and add the request
    const findAndAddToFolder = (items: any[], folderName: string): boolean => {
      for (const item of items) {
        if (item.name === folderName && item.item !== undefined) {
          if (!item.item) item.item = [];
          item.item.push(requestToMove);
          return true;
        }
        if (item.item && findAndAddToFolder(item.item, folderName)) {
          return true;
        }
      }
      return false;
    };
    
    // First, find and remove the request
    const found = findAndRemoveRequest(collection.item, requestId);
    if (!found) {
      throw new Error(`Request with name/id "${requestId}" not found in collection`);
    }
    
    // Then add it to the target folder
    const addedToFolder = findAndAddToFolder(collection.item, folderId);
    if (!addedToFolder) {
      // If folder not found, add back to root
      collection.item.push(requestToMove);
      throw new Error(`Folder with name/id "${folderId}" not found in collection. Request restored to root.`);
    }
    
    const response = await this.api.put(`/collections/${collectionId}`, {
      collection
    });
    return response.data;
  }

  async createEnvironment(name: string, variables: PostmanVariable[], workspaceId?: string) {
    const environmentData = {
      environment: {
        name,
        values: variables.map(v => ({
          key: v.key,
          value: v.value,
          enabled: true,
          type: v.type || 'default'
        }))
      }
    };

    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.post('/environments', environmentData, { params });
    return response.data;
  }

  async updateEnvironment(environmentId: string, updates: {
    name?: string;
    variables?: PostmanVariable[];
  }) {
    const environment = await this.getEnvironment(environmentId);
    
    if (updates.name) {
      environment.name = updates.name;
    }
    if (updates.variables) {
      environment.values = updates.variables.map(v => ({
        key: v.key,
        value: v.value,
        enabled: true,
        type: v.type || 'default'
      }));
    }

    const response = await this.api.put(`/environments/${environmentId}`, {
      environment
    });
    return response.data;
  }

  async deleteEnvironment(environmentId: string) {
    const response = await this.api.delete(`/environments/${environmentId}`);
    return response.data;
  }

  async exportCollection(collectionId: string) {
    const collection = await this.getCollection(collectionId);
    return {
      collection,
      exportedAt: new Date().toISOString()
    };
  }

  async importCollection(collectionData: any, workspaceId?: string) {
    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.post('/collections', { collection: collectionData }, { params });
    return response.data;
  }

  async getMocks(workspaceId?: string) {
    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.get('/mocks', { params });
    return response.data.mocks;
  }

  async createMock(collectionId: string, name: string, environmentId?: string, workspaceId?: string) {
    const mockData = {
      mock: {
        collection: collectionId,
        name,
        environment: environmentId
      }
    };
    
    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.post('/mocks', mockData, { params });
    return response.data;
  }

  async deleteMock(mockId: string) {
    const response = await this.api.delete(`/mocks/${mockId}`);
    return response.data;
  }

  async runCollection(collectionId: string, options: {
    environmentId?: string;
    iterations?: number;
  } = {}) {
    const newman = require('newman');
    
    return new Promise((resolve, reject) => {
      newman.run({
        collection: `https://api.postman.com/collections/${collectionId}?apikey=${this.apiKey}`,
        environment: options.environmentId ? `https://api.postman.com/environments/${options.environmentId}?apikey=${this.apiKey}` : undefined,
        iterationCount: options.iterations || 1,
        reporters: ['cli', 'json'],
      }, (err: any, summary: any) => {
        if (err) {
          reject(err);
        } else {
          resolve({
            stats: summary.run.stats,
            failures: summary.run.failures,
            executions: summary.run.executions
          });
        }
      });
    });
  }

  async getMonitors(workspaceId?: string) {
    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.get('/monitors', { params });
    return response.data.monitors;
  }

  async createMonitor(
    collectionId: string, 
    name: string, 
    schedule: string,
    timezone: string = 'UTC',
    environmentId?: string,
    workspaceId?: string
  ) {
    const monitorData = {
      monitor: {
        name,
        collection: collectionId,
        environment: environmentId,
        schedule: {
          cron: schedule,
          timezone
        }
      }
    };
    
    const params = workspaceId ? { workspace: workspaceId } : {};
    const response = await this.api.post('/monitors', monitorData, { params });
    return response.data;
  }

  async deleteMonitor(monitorId: string) {
    const response = await this.api.delete(`/monitors/${monitorId}`);
    return response.data;
  }

  async getMonitorRuns(monitorId: string, limit: number = 10) {
    const response = await this.api.get(`/monitors/${monitorId}/runs`, {
      params: { limit }
    });
    return response.data;
  }

  // SDK-based methods for better collection management
  createCollectionWithSDK(name: string, description?: string, baseUrl?: string): CollectionBuilder {
    const builder = new CollectionBuilder({
      name,
      description,
      baseUrl
    });
    
    this.collections.set(name, builder);
    return builder;
  }

  getCollectionBuilder(name: string): CollectionBuilder | undefined {
    return this.collections.get(name);
  }

  async uploadCollectionFromBuilder(builderName: string, workspaceId?: string): Promise<any> {
    const builder = this.collections.get(builderName);
    if (!builder) {
      throw new Error(`Collection builder '${builderName}' not found`);
    }

    const collectionJson = builder.toJSON();
    return this.importCollection(collectionJson, workspaceId);
  }

  exportCollectionToFile(builderName: string, filePath: string): void {
    const builder = this.collections.get(builderName);
    if (!builder) {
      throw new Error(`Collection builder '${builderName}' not found`);
    }

    builder.exportToFile(filePath);
  }

  createEnvironmentWithSDK(name: string): EnvironmentBuilder {
    const builder = new EnvironmentBuilder(name);
    this.environments.set(name, builder);
    return builder;
  }

  getEnvironmentBuilder(name: string): EnvironmentBuilder | undefined {
    return this.environments.get(name);
  }

  async uploadEnvironmentFromBuilder(builderName: string, workspaceId?: string): Promise<any> {
    const builder = this.environments.get(builderName);
    if (!builder) {
      throw new Error(`Environment builder '${builderName}' not found`);
    }

    const envJson = builder.toJSON();
    return this.createEnvironment(envJson.name, envJson.values, workspaceId);
  }

  exportEnvironmentToFile(builderName: string, filePath: string): void {
    const builder = this.environments.get(builderName);
    if (!builder) {
      throw new Error(`Environment builder '${builderName}' not found`);
    }

    builder.exportToFile(filePath);
  }

  // Load existing collection from API and convert to builder
  async loadCollectionToBuilder(collectionId: string): Promise<CollectionBuilder> {
    const collection = await this.getCollection(collectionId);
    const builder = CollectionBuilder.fromJSON(collection);
    this.collections.set(collection.info.name, builder);
    return builder;
  }
}