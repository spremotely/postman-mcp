import * as sdk from 'postman-collection';
import * as fs from 'fs';
import * as path from 'path';

export interface CollectionBuilderOptions {
  name: string;
  description?: string;
  baseUrl?: string;
}

export interface RequestBuilderOptions {
  name: string;
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: any;
  tests?: string[];
  prerequest?: string[];
  folderId?: string;
}

export class CollectionBuilder {
  private collection: any;
  private folders: Map<string, any> = new Map();
  private items: Map<string, any> = new Map();

  constructor(options: CollectionBuilderOptions) {
    this.collection = new sdk.Collection({
      info: {
        name: options.name,
        description: {
          content: options.description || '',
          type: 'text/plain'
        }
      },
      variable: []
    });
  }

  addFolder(name: string, parentFolderId?: string): string {
    const folder = new sdk.ItemGroup({
      name: name,
      item: []
    });

    if (parentFolderId && this.folders.has(parentFolderId)) {
      const parentFolder = this.folders.get(parentFolderId);
      parentFolder.items.add(folder);
    } else {
      this.collection.items.add(folder);
    }

    this.folders.set(name, folder);
    return name;
  }

  addRequest(options: RequestBuilderOptions): string {
    // Parse URL to handle variables
    let urlObject;
    if (options.url.includes('{{')) {
      // URL contains variables, keep as raw string
      urlObject = options.url;
    } else {
      try {
        urlObject = new sdk.Url(options.url);
      } catch {
        urlObject = options.url;
      }
    }

    // Build request object
    const requestDef: any = {
      url: urlObject,
      method: options.method
    };

    // Add headers if provided
    if (options.headers) {
      requestDef.header = Object.entries(options.headers).map(([key, value]) => ({
        key,
        value: String(value)
      }));
    }

    // Add body if provided
    if (options.body) {
      requestDef.body = options.body;
    }

    const request = new sdk.Request(requestDef);

    // Create item with request
    const item = new sdk.Item({
      name: options.name,
      request: request
    });

    // Add pre-request script if provided
    if (options.prerequest && options.prerequest.length > 0) {
      item.events.add(new sdk.Event({
        listen: 'prerequest',
        script: new sdk.Script({
          type: 'text/javascript',
          exec: options.prerequest
        })
      }));
    }

    // Add test script if provided
    if (options.tests && options.tests.length > 0) {
      item.events.add(new sdk.Event({
        listen: 'test',
        script: new sdk.Script({
          type: 'text/javascript',
          exec: options.tests
        })
      }));
    }

    // Add to folder or collection
    if (options.folderId && this.folders.has(options.folderId)) {
      const folder = this.folders.get(options.folderId);
      folder.items.add(item);
    } else {
      this.collection.items.add(item);
    }

    this.items.set(options.name, item);
    return options.name;
  }

  updateRequest(requestId: string, updates: Partial<RequestBuilderOptions>): boolean {
    const item = this.items.get(requestId);
    if (!item) {
      return false;
    }

    // Update request properties
    if (updates.method) {
      item.request.method = updates.method;
    }

    if (updates.url) {
      item.request.url = updates.url.includes('{{') ? updates.url : new sdk.Url(updates.url);
    }

    if (updates.headers) {
      item.request.headers.clear();
      Object.entries(updates.headers).forEach(([key, value]) => {
        item.request.headers.add({
          key,
          value: String(value)
        });
      });
    }

    if (updates.body) {
      item.request.body = updates.body;
    }

    if (updates.name) {
      item.name = updates.name;
    }

    // Update events
    if (updates.tests || updates.prerequest) {
      item.events.clear();
      
      if (updates.prerequest && updates.prerequest.length > 0) {
        item.events.add(new sdk.Event({
          listen: 'prerequest',
          script: new sdk.Script({
            type: 'text/javascript',
            exec: updates.prerequest
          })
        }));
      }

      if (updates.tests && updates.tests.length > 0) {
        item.events.add(new sdk.Event({
          listen: 'test',
          script: new sdk.Script({
            type: 'text/javascript',
            exec: updates.tests
          })
        }));
      }
    }

    return true;
  }

  deleteRequest(requestId: string): boolean {
    const item = this.items.get(requestId);
    if (!item) {
      return false;
    }

    // Remove from collection or folder
    const removeFromItems = (items: any): boolean => {
      const index = items.indexOf(item);
      if (index > -1) {
        items.remove(item);
        return true;
      }
      
      // Check in nested folders
      items.each((groupItem: any) => {
        if (groupItem.items) {
          if (removeFromItems(groupItem.items)) {
            return true;
          }
        }
      });
      
      return false;
    };

    const removed = removeFromItems(this.collection.items);
    if (removed) {
      this.items.delete(requestId);
    }
    
    return removed;
  }

  moveRequestToFolder(requestId: string, targetFolderId: string): boolean {
    const item = this.items.get(requestId);
    const targetFolder = this.folders.get(targetFolderId);

    if (!item || !targetFolder) {
      return false;
    }

    // First remove from current location
    this.deleteRequest(requestId);
    
    // Then add to target folder
    targetFolder.items.add(item);
    this.items.set(requestId, item);
    
    return true;
  }

  addVariable(key: string, value: string, type: string = 'string'): void {
    if (!this.collection.variables) {
      this.collection.variables = new sdk.VariableList(this.collection, []);
    }
    
    this.collection.variables.add(new sdk.Variable({
      key,
      value,
      type
    }));
  }

  toJSON(): any {
    return this.collection.toJSON();
  }

  exportToFile(filePath: string): void {
    const json = this.toJSON();
    fs.writeFileSync(filePath, JSON.stringify(json, null, 2));
  }

  static fromJSON(json: any): CollectionBuilder {
    const builder = new CollectionBuilder({
      name: json.info.name,
      description: json.info.description
    });
    
    builder.collection = new sdk.Collection(json);
    
    // Rebuild internal maps
    const processItems = (items: any, parentFolder?: any) => {
      items.each((item: any) => {
        if (item.items) {
          // It's a folder
          builder.folders.set(item.name, item);
          processItems(item.items, item);
        } else {
          // It's a request
          builder.items.set(item.name, item);
        }
      });
    };
    
    processItems(builder.collection.items);
    
    return builder;
  }

  static fromFile(filePath: string): CollectionBuilder {
    const json = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return CollectionBuilder.fromJSON(json);
  }
}

// Environment builder class
export class EnvironmentBuilder {
  private name: string;
  private variables: Array<any> = [];

  constructor(name: string) {
    this.name = name;
  }

  addVariable(key: string, value: string, type: string = 'default'): void {
    this.variables.push({
      key,
      value,
      enabled: true,
      type
    });
  }

  toJSON(): any {
    return {
      name: this.name,
      values: this.variables
    };
  }

  exportToFile(filePath: string): void {
    const json = this.toJSON();
    fs.writeFileSync(filePath, JSON.stringify(json, null, 2));
  }
}