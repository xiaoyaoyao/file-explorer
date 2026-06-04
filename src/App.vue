<template>
  <div id="app" class="app-container">
    <header class="app-header">
      <h1>📁 File Explorer - Vue 3</h1>
      <p>A universal file explorer component with permissions system</p>
    </header>
    <main class="app-main">
      <FileExplorer 
        :file-service="fileService"
        :user-id="userId"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import FileExplorer from './components/FileExplorer.vue'
import { MockFileService } from './services/mockFileService'

const userId = ref('user-123')
const fileService = new MockFileService()
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
  overflow: hidden;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px 30px;
  border-bottom: 1px solid #eee;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  color: white;
}

.app-header h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 600;
}

.app-header p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  overflow: hidden;
  background: white;
}
</style>
