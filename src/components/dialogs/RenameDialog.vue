<template>
  <div class="dialog-overlay" @click.self="$emit('close')">
    <div class="dialog">
      <h2>重命名</h2>
      <div class="form-group">
        <label>新名称：</label>
        <input v-model="newName" type="text" @keyup.enter="handleRename" />
      </div>
      <div class="dialog-actions">
        <button @click="$emit('close')" class="btn btn-secondary">取消</button>
        <button @click="handleRename" class="btn btn-primary">确认</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { FileItem } from '../../types/fileService'

interface Props {
  file: FileItem
  fileService: any
}

interface Emits {
  rename: [newName: string]
  close: []
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const newName = ref(props.file.name)

watch(
  () => props.file,
  (newFile) => {
    newName.value = newFile.name
  }
)

function handleRename() {
  if (!newName.value.trim() || newName.value === props.file.name) return
  emit('rename', newName.value)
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

.form-group input {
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
