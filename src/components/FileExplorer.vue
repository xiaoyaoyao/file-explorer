<template>
  <div class="file-explorer">
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-state">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>

    <!-- 主内容 -->
    <template v-else>
      <!-- 工具栏 -->
      <div class="toolbar">
        <button
          v-if="canCreate()"
          @click="showCreateDialog = true"
          class="btn btn-primary"
        >
          + 新建
        </button>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索文件..."
          class="search-input"
        />
      </div>

      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <span
          @click="navigateTo(null)"
          class="breadcrumb-item cursor-pointer"
        >
          根目录
        </span>
        <span v-for="(item, index) in breadcrumbs" :key="item.id" class="breadcrumb-item">
          <span>/</span>
          <span @click="navigateTo(item.id)" class="cursor-pointer">
            {{ item.name }}
          </span>
        </span>
      </div>

      <!-- 文件列表 -->
      <div class="file-list">
        <div v-if="filteredFiles.length === 0" class="empty-state">
          暂无文件
        </div>
        <div
          v-for="file in filteredFiles"
          :key="file.id"
          class="file-item"
          @click="selectFile(file)"
          :class="{ selected: selectedFile?.id === file.id }"
        >
          <!-- 文件图标 -->
          <span class="file-icon">
            {{ file.type === 'directory' ? '📁' : '📄' }}
          </span>

          <!-- 文件名 -->
          <span class="file-name" @dblclick.stop="editFile(file)">
            {{ file.name }}
          </span>

          <!-- 操作按钮 -->
          <div class="file-actions">
            <button
              v-if="file.type === 'directory' && canView()"
              @click.stop="openDirectory(file)"
              class="btn-icon"
              title="打开"
            >
              🔓
            </button>
            <button
              v-if="canRename(file.parentId)"
              @click.stop="editFile(file)"
              class="btn-icon"
              title="重命名"
            >
              ✏️
            </button>
            <button
              v-if="canDelete(file.parentId)"
              @click.stop="confirmDelete(file)"
              class="btn-icon btn-danger"
              title="删除"
            >
              🗑️
            </button>
          </div>

          <!-- 文件信息 -->
          <div class="file-info">
            <span v-if="file.size" class="info-item">
              {{ formatFileSize(file.size) }}
            </span>
            <span class="info-item">
              {{ formatDate(file.updatedAt) }}
            </span>
          </div>
        </div>
      </div>

      <!-- 文件详情面板 -->
      <div v-if="selectedFile" class="details-panel">
        <h3>文件详情</h3>
        <dl>
          <dt>名称：</dt>
          <dd>{{ selectedFile.name }}</dd>
          <dt>类型：</dt>
          <dd>{{ selectedFile.type === 'directory' ? '目录' : '文件' }}</dd>
          <dt>大小：</dt>
          <dd>{{ selectedFile.size ? formatFileSize(selectedFile.size) : '-' }}</dd>
          <dt>创建时间：</dt>
          <dd>{{ formatDate(selectedFile.createdAt) }}</dd>
          <dt>修改时间：</dt>
          <dd>{{ formatDate(selectedFile.updatedAt) }}</dd>
        </dl>
      </div>

      <!-- 新建对话框 -->
      <CreateDialog
        v-if="showCreateDialog"
        :current-directory-id="currentDirectoryId"
        @create="handleCreate"
        @close="showCreateDialog = false"
        :file-service="fileService"
      />

      <!-- 编辑对话框 -->
      <RenameDialog
        v-if="editingFile"
        :file="editingFile"
        @rename="handleRename"
        @close="editingFile = null"
        :file-service="fileService"
      />

      <!-- 删除确认对话框 -->
      <DeleteConfirmDialog
        v-if="deleteTarget"
        :file="deleteTarget"
        @confirm="handleDelete"
        @close="deleteTarget = null"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { FileItem, IFileService, PermissionInfo } from '../types/fileService'
import { Permission } from '../types/fileService'
import { PermissionManager } from '../services/permissionManager'
import CreateDialog from './dialogs/CreateDialog.vue'
import RenameDialog from './dialogs/RenameDialog.vue'
import DeleteConfirmDialog from './dialogs/DeleteConfirmDialog.vue'

interface Props {
  fileService: IFileService
  userId: string
  initialDirectoryId?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialDirectoryId: undefined,
})

// 状态
const isLoading = ref(true)
const fileList = ref<FileItem[]>([])
const currentDirectoryId = ref<string | null>(props.initialDirectoryId || null)
const selectedFile = ref<FileItem | null>(null)
const editingFile = ref<FileItem | null>(null)
const deleteTarget = ref<FileItem | null>(null)
const showCreateDialog = ref(false)
const searchQuery = ref('')
const breadcrumbs = ref<FileItem[]>([])

let permissionManager: PermissionManager | null = null

// 计算属性
const filteredFiles = computed(() => {
  if (!searchQuery.value) {
    return fileList.value
  }
  return fileList.value.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

// 初始化
onMounted(async () => {
  try {
    await initializePermissions()
    await loadFileList()
  } catch (error) {
    console.error('Failed to initialize:', error)
  } finally {
    isLoading.value = false
  }
})

// 初始化权限
async function initializePermissions() {
  try {
    const permissions = await props.fileService.getUserPermissions(props.userId)
    permissionManager = new PermissionManager(permissions)
  } catch (error) {
    console.error('Failed to load permissions:', error)
    // 创建默认权限
    permissionManager = new PermissionManager({
      userId: props.userId,
      permissions: [Permission.VIEW],
    })
  }
}

// 加载文件列表
async function loadFileList() {
  try {
    fileList.value = await props.fileService.getFileList(
      currentDirectoryId.value || undefined
    )
    await updateBreadcrumbs()
  } catch (error) {
    console.error('Failed to load file list:', error)
  }
}

// 更新面包屑
async function updateBreadcrumbs() {
  breadcrumbs.value = []
  let parentId = currentDirectoryId.value

  while (parentId) {
    try {
      const file = await props.fileService.getFileDetail(parentId)
      breadcrumbs.value.unshift(file)
      parentId = file.parentId || null
    } catch (error) {
      console.error('Failed to load breadcrumb:', error)
      break
    }
  }
}

// 权限检查方法
function canView(): boolean {
  if (!permissionManager) return false
  return permissionManager.hasPermission(Permission.VIEW)
}

function canCreate(): boolean {
  if (!permissionManager) return false
  return permissionManager.canPerformAction(
    Permission.CREATE,
    currentDirectoryId.value || undefined
  )
}

function canDelete(directoryId?: string): boolean {
  if (!permissionManager) return false
  return permissionManager.canPerformAction(Permission.DELETE, directoryId)
}

function canRename(directoryId?: string): boolean {
  if (!permissionManager) return false
  return permissionManager.canPerformAction(Permission.RENAME, directoryId)
}

// 操作方法
function navigateTo(directoryId: string | null) {
  currentDirectoryId.value = directoryId
  selectedFile.value = null
  loadFileList()
}

function selectFile(file: FileItem) {
  selectedFile.value = file
}

function openDirectory(file: FileItem) {
  if (file.type === 'directory') {
    navigateTo(file.id)
  }
}

function editFile(file: FileItem) {
  editingFile.value = file
}

function confirmDelete(file: FileItem) {
  deleteTarget.value = file
}

async function handleCreate(name: string, type: 'file' | 'directory') {
  try {
    await props.fileService.create(currentDirectoryId.value || '', name, type)
    showCreateDialog.value = false
    await loadFileList()
  } catch (error) {
    console.error('Failed to create file:', error)
  }
}

async function handleRename(newName: string) {
  if (!editingFile.value) return

  try {
    await props.fileService.rename(editingFile.value.id, newName)
    editingFile.value = null
    await loadFileList()
  } catch (error) {
    console.error('Failed to rename file:', error)
  }
}

async function handleDelete() {
  if (!deleteTarget.value) return

  try {
    await props.fileService.delete(deleteTarget.value.id)
    deleteTarget.value = null
    selectedFile.value = null
    await loadFileList()
  } catch (error) {
    console.error('Failed to delete file:', error)
  }
}

// 工具函数
function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.file-explorer {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 20px;
  padding: 20px;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  position: relative;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  grid-column: 1 / -1;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  margin-top: 15px;
  color: #666;
  font-size: 14px;
}

.toolbar {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-primary {
  background-color: #667eea;
  color: white;
}

.btn-primary:hover {
  background-color: #5568d3;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
}

.search-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.breadcrumb {
  grid-column: 1 / -1;
  padding: 10px 0;
  font-size: 14px;
  color: #666;
  overflow-x: auto;
}

.breadcrumb-item {
  margin: 0 5px;
}

.cursor-pointer {
  cursor: pointer;
  color: #667eea;
  transition: all 0.2s;
}

.cursor-pointer:hover {
  text-decoration: underline;
  color: #5568d3;
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  padding-right: 10px;
}

.file-list::-webkit-scrollbar {
  width: 6px;
}

.file-list::-webkit-scrollbar-track {
  background: transparent;
}

.file-list::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}

.file-list::-webkit-scrollbar-thumb:hover {
  background: #bbb;
}

.file-item {
  display: grid;
  grid-template-columns: 30px 1fr auto 150px;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border: 1px solid #eee;
  border-radius: 4px;
  background: #f9f9f9;
  cursor: pointer;
  transition: all 0.2s;
}

.file-item:hover {
  background: #f0f0f0;
  border-color: #ddd;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.file-item.selected {
  background: #e3f2fd;
  border-color: #667eea;
  box-shadow: 0 1px 4px rgba(102, 126, 234, 0.2);
}

.file-icon {
  font-size: 20px;
}

.file-name {
  word-break: break-all;
  font-weight: 500;
}

.file-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.file-item:hover .file-actions {
  opacity: 1;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 4px 8px;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.btn-icon:hover {
  opacity: 1;
}

.btn-danger {
  color: #dc3545;
}

.file-info {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #999;
}

.info-item {
  white-space: nowrap;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
  font-size: 14px;
}

.details-panel {
  background: #f9f9f9;
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 15px;
  overflow-y: auto;
  max-height: 100%;
}

.details-panel h3 {
  margin: 0 0 15px 0;
  font-size: 16px;
  color: #333;
}

.details-panel dl {
  margin: 0;
}

.details-panel dt {
  font-weight: bold;
  margin-top: 10px;
  font-size: 12px;
  color: #666;
}

.details-panel dd {
  margin: 5px 0 0 0;
  font-size: 14px;
  color: #333;
  word-break: break-all;
}
</style>
