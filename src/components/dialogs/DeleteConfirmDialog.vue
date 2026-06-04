<template>
  <div class="dialog-overlay" @click.self="$emit('close')">
    <div class="dialog">
      <h2>删除确认</h2>
      <p>确定要删除 <strong>{{ file.name }}</strong> 吗？此操作不可撤销。</p>
      <div class="dialog-actions">
        <button @click="$emit('close')" class="btn btn-secondary">取消</button>
        <button @click="$emit('confirm')" class="btn btn-danger">删除</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FileItem } from '../../types/fileService'

interface Emits {
  confirm: []
  close: []
}

withDefaults(
  defineProps<{
    file: FileItem
  }>(),
  {}
)

defineEmits<Emits>()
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
  margin: 0 0 15px 0;
}

.dialog p {
  margin: 0 0 24px 0;
  color: #666;
}

.dialog-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}
</style>
