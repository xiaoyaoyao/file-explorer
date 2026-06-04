<template>
  <div class="dialog-overlay" @click.self="$emit('close')">
    <div class="dialog">
      <h2>新建</h2>
      <div class="form-group">
        <label>名称：</label>
        <input v-model="name" type="text" placeholder="输入文件名" />
      </div>
      <div class="form-group">
        <label>类型：</label>
        <select v-model="type">
          <option value="file">文件</option>
          <option value="directory">目录</option>
        </select>
      </div>
      <div class="dialog-actions">
        <button @click="$emit('close')" class="btn btn-secondary">取消</button>
        <button @click="handleCreate" class="btn btn-primary">创建</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Emits {
  create: [name: string, type: 'file' | 'directory']
  close: []
}

withDefaults(
  defineProps<{
    currentDirectoryId?: string
    fileService: any
  }>(),
  {
    currentDirectoryId: undefined,
  }
)

const emit = defineEmits<Emits>()

const name = ref('')
const type = ref<'file' | 'directory'>('file')

function handleCreate() {
  if (!name.value.trim()) return
  emit('create', name.value, type.value)
  name.value = ''
  type.value = 'file'
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: white;
  border-radius: 8px;
  padding: 24px;
  min-width: 400px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.dialog h2 {
  margin: 0 0 20px 0;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.dialog-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 24px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}
</style>
