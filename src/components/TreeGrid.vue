<template>
  <div class="tree-grid-container">
    <div class="toolbar">
      <button @click="addRootItem">Добавить корневой элемент</button>
      <button @click="toggleAll">Развернуть/свернуть все</button>
    </div>

    <div class="tree-table">
      <div class="table-header">
        <div class="header-cell" style="width: 100px">№ п/п</div>
        <div class="header-cell" style="width: 120px">Категория</div>
        <div class="header-cell" style="flex: 1">Наименование</div>
        <div class="header-cell" style="width: 150px">ID</div>
      </div>
      
      <div class="table-body">
        <div 
          v-for="item in flatItems" 
          :key="item.id"
          class="table-row"
          :style="{ paddingLeft: `${item.level * 20 + 10}px` }"
          @dblclick="onRowDoubleClick(item)"
        >
          <div class="table-cell" style="width: 100px">{{ item.rowNumber }}</div>
          <div class="table-cell" style="width: 120px">
            <span v-if="item.hasChildren" class="toggle-icon" @click="toggleItem(item)">
              {{ expandedItems.has(item.id) ? '▼' : '▶' }}
            </span>
            {{ item.category }}
          </div>
          <div class="table-cell" style="flex: 1">{{ item.label }}</div>
          <div class="table-cell" style="width: 150px">{{ item.id }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { TreeStore } from '../utils/tree-store';
import type { TreeItem } from '../types/tree-item';

interface Props {
  items: TreeItem[];
}

interface FlatTreeItem extends TreeItem {
  rowNumber: number;
  category: string;
  level: number;
  hasChildren: boolean;
}

const props = defineProps<Props>();

const treeStore = ref<TreeStore | null>(null);
const expandedItems = ref<Set<string | number>>(new Set());

onMounted(() => {
  treeStore.value = new TreeStore(props.items);
  expandAllItems();
});

watch(() => props.items, () => {
  treeStore.value = new TreeStore(props.items);
  expandAllItems();
}, { deep: true });

const expandAllItems = () => {
  if (!treeStore.value) return;
  const allItems = treeStore.value.getAll();
  expandedItems.value = new Set(allItems.map(item => item.id));
};

const collapseAllItems = () => {
  expandedItems.value = new Set();
};

const toggleAll = () => {
  if (expandedItems.value.size > 0) {
    collapseAllItems();
  } else {
    expandAllItems();
  }
};

const toggleItem = (item: FlatTreeItem) => {
  if (expandedItems.value.has(item.id)) {
    expandedItems.value.delete(item.id);
  } else {
    expandedItems.value.add(item.id);
  }
};

const isItemVisible = (item: TreeItem): boolean => {
  if (item.parent === null) return true;

  let currentId: string | number | null = item.parent;
  
  while (currentId !== null) {
    if (!expandedItems.value.has(currentId)) {
      return false;
    }
    
    // Получаем родительский элемент - явно указываем тип
    const parentItem = treeStore.value?.getItem(currentId) as TreeItem | undefined;
    
    if (!parentItem) {
      // Если родитель не найден, считаем что элемент виден
      return true;
    }
    
    // Переходим к следующему родителю
    currentId = parentItem.parent;
  }
  
  return true;
};

const flatItems = computed<FlatTreeItem[]>(() => {
  if (!treeStore.value) return [];
  
  const allItems = treeStore.value.getAll();
  const result: FlatTreeItem[] = [];
  let rowNumber = 1;
  
  const traverse = (item: TreeItem, level: number) => {
    if (!isItemVisible(item)) return;
    
    const hasChildren = treeStore.value!.getChildren(item.id).length > 0;
    
    result.push({
      ...item,
      rowNumber: rowNumber++,
      category: hasChildren ? 'Группа' : 'Элемент',
      level: level,
      hasChildren: hasChildren
    });
    
    if (hasChildren && expandedItems.value.has(item.id)) {
      const children = treeStore.value!.getChildren(item.id);
      children.forEach(child => {
        traverse(child, level + 1);
      });
    }
  };
  
  const rootItems = allItems.filter(item => item.parent === null);
  rootItems.forEach(item => {
    traverse(item, 0);
  });
  
  return result;
});

const onRowDoubleClick = (item: FlatTreeItem) => {
  console.log('Row double clicked:', item);
};

const addRootItem = () => {
  if (!treeStore.value) return;
  
  const newId = Date.now();
  const newItem: TreeItem = {
    id: newId,
    parent: null,
    label: `Новый элемент ${newId}`
  };
  
  treeStore.value.addItem(newItem);
  expandedItems.value.add(newId);
};
</script>

<style scoped>
.tree-grid-container {
  height: 600px;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.toolbar {
  margin-bottom: 10px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.toolbar button {
  padding: 8px 16px;
  cursor: pointer;
  background-color: #2196f3;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  transition: background-color 0.3s;
}

.toolbar button:hover {
  background-color: #1976d2;
}

.tree-table {
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: auto;
}

.table-header {
  display: flex;
  background-color: #f5f5f5;
  border-bottom: 1px solid #ddd;
  font-weight: bold;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-cell {
  padding: 12px;
  border-right: 1px solid #ddd;
}

.table-body {
  overflow-y: auto;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  transition: background-color 0.2s;
}

.table-row:hover {
  background-color: #f9f9f9;
}

.table-cell {
  padding: 12px;
  border-right: 1px solid #eee;
  display: flex;
  align-items: center;
}

.toggle-icon {
  cursor: pointer;
  margin-right: 8px;
  width: 16px;
  text-align: center;
  font-size: 12px;
}
</style>