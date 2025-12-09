import type { TreeItem, TreeItems } from "../types/tree-item";

export class TreeStore {
  private items: TreeItems;
  private itemsMap: Map<string | number, TreeItem>;
  private childrenMap: Map<string | number, TreeItems>;
  private parentMap: Map<string | number, string | number | null>;

  constructor(items: TreeItems) {
    this.items = [...items];
    this.itemsMap = new Map();
    this.childrenMap = new Map();
    this.parentMap = new Map();

    this.buildMaps();
  }

  private buildMaps(): void {
    this.itemsMap.clear();
    this.childrenMap.clear();
    this.parentMap.clear();

    this.items.forEach(item => {
      this.itemsMap.set(item.id, item);
      this.parentMap.set(item.id, item.parent);
    });

    this.items.forEach(item => {
      if (item.parent !== null) {
        if (!this.childrenMap.has(item.parent)) {
          this.childrenMap.set(item.parent, []);
        }
        this.childrenMap.get(item.parent)!.push(item);
      }
    });
  }

  getAll(): TreeItems {
    return [...this.items];
  }

  getItem(id: string | number): TreeItem | undefined {
    return this.itemsMap.get(id);
  }

  getChildren(id: string | number): TreeItems {
    return this.childrenMap.get(id) || [];
  }

  getAllChildren(id: string | number): TreeItems {
    const result: TreeItems = [];
    const stack: TreeItems = this.getChildren(id);

    while (stack.length > 0) {
      const current = stack.pop()!;
      result.push(current);
      const children = this.getChildren(current.id);
      stack.push(...children);
    }

    return result;
  }

getAllParents(id: string | number): TreeItems {
  const result: TreeItems = [];
  let currentId: string | number | null = id;
  const item = this.getItem(id);

  if (!item) {
    return result;
  }

  currentId = item.parent;
  while (currentId !== null && currentId !== undefined) {
    const parent = this.getItem(currentId);
    if (parent) {
      result.push(parent);
      currentId = parent.parent;
    } else {
      currentId = null;
    }
  }

  return result.reverse();
}

  addItem(item: TreeItem): void {
    if (this.itemsMap.has(item.id)) {
      throw new Error(`Item with id ${item.id} already exists`);
    }

    this.items.push(item);
    this.itemsMap.set(item.id, item);
    this.parentMap.set(item.id, item.parent);

    if (item.parent !== null) {
      if (!this.childrenMap.has(item.parent)) {
        this.childrenMap.set(item.parent, []);
      }
      this.childrenMap.get(item.parent)!.push(item);
    }
  }

  removeItem(id: string | number): void {
    const item = this.getItem(id);
    if (!item) return;

    const allChildren = this.getAllChildren(id);
    const idsToRemove = [id, ...allChildren.map(child => child.id)];

    this.items = this.items.filter(item => !idsToRemove.includes(item.id));
    
    this.buildMaps();
  }

  updateItem(updatedItem: TreeItem): void {
    const oldItem = this.getItem(updatedItem.id);
    if (!oldItem) {
      throw new Error(`Item with id ${updatedItem.id} not found`);
    }

    const index = this.items.findIndex(item => item.id === updatedItem.id);
    const parentChanged = oldItem.parent !== updatedItem.parent;

    this.items[index] = { ...updatedItem };

    if (parentChanged) {
      this.buildMaps();
    } else {
      this.itemsMap.set(updatedItem.id, updatedItem);
      this.parentMap.set(updatedItem.id, updatedItem.parent);
    }
  }
}