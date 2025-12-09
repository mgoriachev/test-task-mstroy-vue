<template>
  <div id="app">
    <div style="margin-bottom: 40px;">
      <TreeGrid :items="initialItems" />
    </div>  
    
    <div class="tree-store-test">
      <h3>Тестирование методов TreeStore:</h3>
      <div class="test-buttons">
        <button @click="testGetAll">getAll()</button>
        <button @click="testGetItem">getItem(1)</button>
        <button @click="testGetChildren">getChildren(1)</button>
        <button @click="testGetAllChildren">getAllChildren(1)</button>
        <button @click="testGetAllParents">getAllParents(7)</button>
      </div>
      <div v-if="testResult" class="test-result">
        <h4>Результат теста:</h4>
        <pre>{{ testResult }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import TreeGrid from './components/TreeGrid.vue';
import { TreeStore } from './utils/tree-store';
import type { TreeItem } from './types/tree-item';

const initialItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064lcee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064lcee', label: 'Айтем 4' },
  { id: 5, parent: '91064lcee', label: 'Айтем 5' },
  { id: 6, parent: '91064lcee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' }
];

const testResult = ref<string>('');

const treeStore = new TreeStore([...initialItems]);

const testGetAll = () => {
  const result = treeStore.getAll();
  testResult.value = JSON.stringify(result, null, 2);
  console.log('getAll():', result);
};

const testGetItem = () => {
  const result = treeStore.getItem(1);
  testResult.value = JSON.stringify(result, null, 2);
  console.log('getItem(1):', result);
};

const testGetChildren = () => {
  const result = treeStore.getChildren(1);
  testResult.value = JSON.stringify(result, null, 2);
  console.log('getChildren(1):', result);
};

const testGetAllChildren = () => {
  const result = treeStore.getAllChildren(1);
  testResult.value = JSON.stringify(result, null, 2);
  console.log('getAllChildren(1):', result);
};

const testGetAllParents = () => {
  const result = treeStore.getAllParents(7);
  testResult.value = JSON.stringify(result, null, 2);
  console.log('getAllParents(7):', result);
};
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  color: #2196f3;
  text-align: center;
  margin-bottom: 30px;
  border-bottom: 2px solid #eee;
  padding-bottom: 15px;
}

.tree-store-test {
  background-color: #fff3e0;
  padding: 15px;
  border-radius: 8px;
  margin-top: 30px;
}

.tree-store-test h3 {
  color: #ff9800;
  margin-top: 0;
}

.test-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 15px;
}

.test-buttons button {
  padding: 8px 16px;
  background-color: #ff9800;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.test-buttons button:hover {
  background-color: #f57c00;
}

.test-result {
  background-color: white;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #ddd;
  max-height: 300px;
  overflow-y: auto;
}

.test-result h4 {
  margin-top: 0;
  color: #555;
}

.test-result pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 12px;
  color: #333;
}
</style>