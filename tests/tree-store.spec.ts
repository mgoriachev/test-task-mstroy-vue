import { describe, it, expect, beforeEach } from 'vitest';
import { TreeStore } from '../src/utils/tree-store';
import type { TreeItem } from '../src/types/tree-item';

const testItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064lcee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064lcee', label: 'Айтем 4' },
  { id: 5, parent: '91064lcee', label: 'Айтем 5' },
  { id: 6, parent: '91064lcee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' }
];

describe('TreeStore', () => {
  let treeStore: TreeStore;

  beforeEach(() => {
    treeStore = new TreeStore([...testItems]);
  });

  describe('getAll', () => {
    it('should return all items', () => {
      const result = treeStore.getAll();
      expect(result).toHaveLength(8);
      expect(result[0].id).toBe(1);
    });
  });

  describe('getItem', () => {
    it('should return item by id', () => {
      const item = treeStore.getItem('91064lcee');
      expect(item).toBeDefined();
      expect(item?.label).toBe('Айтем 2');
    });

    it('should return undefined for non-existing id', () => {
      const item = treeStore.getItem(999);
      expect(item).toBeUndefined();
    });
  });

  describe('getChildren', () => {
    it('should return direct children', () => {
      const children = treeStore.getChildren('91064lcee');
      expect(children).toHaveLength(3);
      expect(children.map(c => c.id)).toEqual([4, 5, 6]);
    });

    it('should return empty array for leaf node', () => {
      const children = treeStore.getChildren(7);
      expect(children).toHaveLength(0);
    });
  });

  describe('getAllChildren', () => {
    it('should return all nested children', () => {
      const children = treeStore.getAllChildren(1);
      expect(children).toHaveLength(7);
      const ids = children.map(c => c.id);
      expect(ids).toContain('91064lcee');
      expect(ids).toContain(3);
      expect(ids).toContain(4);
      expect(ids).toContain(5);
      expect(ids).toContain(6);
      expect(ids).toContain(7);
      expect(ids).toContain(8);
    });
  });

  describe('getAllParents', () => {
    it('should return parent chain from closest to root', () => {
      const parents = treeStore.getAllParents(7);
      expect(parents).toHaveLength(3);
      expect(parents.map(p => p.id)).toEqual([4, '91064lcee', 1]);
    });

    it('should return empty array for root node', () => {
      const parents = treeStore.getAllParents(1);
      expect(parents).toHaveLength(0);
    });
  });

  describe('addItem', () => {
    it('should add new item', () => {
      const newItem: TreeItem = { id: 9, parent: 4, label: 'Новый элемент' };
      treeStore.addItem(newItem);
      
      expect(treeStore.getAll()).toHaveLength(9);
      expect(treeStore.getItem(9)).toEqual(newItem);
    });

    it('should throw error for duplicate id', () => {
      const duplicateItem: TreeItem = { id: 1, parent: null, label: 'Дубликат' };
      expect(() => treeStore.addItem(duplicateItem)).toThrow();
    });
  });

  describe('removeItem', () => {
    it('should remove item and its children', () => {
      treeStore.removeItem(4);
      
      expect(treeStore.getItem(4)).toBeUndefined();
      expect(treeStore.getItem(7)).toBeUndefined();
      expect(treeStore.getItem(8)).toBeUndefined();
      expect(treeStore.getAll()).toHaveLength(5);
    });
  });

  describe('updateItem', () => {
    it('should update item properties', () => {
      const updatedItem = { id: 4, parent: '91064lcee', label: 'Обновленный Айтем 4' };
      treeStore.updateItem(updatedItem);
      
      expect(treeStore.getItem(4)?.label).toBe('Обновленный Айтем 4');
    });

    it('should handle parent change', () => {
      const updatedItem = { id: 4, parent: 3, label: 'Айтем 4 перемещен' };
      treeStore.updateItem(updatedItem);
      
      expect(treeStore.getChildren('91064lcee')).toHaveLength(2);
      expect(treeStore.getChildren(3)).toHaveLength(1);
    });
  });
});