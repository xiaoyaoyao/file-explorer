# File Explorer - Vue 3 Component

一个通用的文件浏览系统组件，使用 Vue 3 构建，支持完整的文件操作和权限控制。

## 功能特性

- ✅ **文件浏览** - 递归目录导航，面包屑导航
- ✅ **文件操作** - 新增、删除、重命名文件/目录
- ✅ **权限管理** - 全局权限和特定目录权限控制
- ✅ **基础信息显示** - 文件大小、修改时间等
- ✅ **搜索功能** - 实时搜索文件/目录
- ✅ **通用组件** - 只需传入服务接口实现
- ✅ **类型安全** - 完整的 TypeScript 支持
- ✅ **可扩展** - 清晰的接口设计

## 项目结构

```
file-explorer/
├── src/
│   ├── components/
│   │   ├── FileExplorer.vue           # 主组件
│   │   └── dialogs/
│   │       ├── CreateDialog.vue        # 新建对话框
│   │       ├── RenameDialog.vue        # 重命名对话框
│   │       └── DeleteConfirmDialog.vue # 删除确认对话框
│   ├── services/
│   │   ├── permissionManager.ts        # 权限管理服务
│   │   └── mockFileService.ts          # 模拟文件服务
│   ├── types/
│   │   └── fileService.ts              # 服务接口和类型定义
│   ├── App.vue                         # 根组件
│   └── main.ts                         # 入口文件
├── public/
│   └── index.html                      # HTML 模板
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 `http://localhost:5173`

### 生产构建

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 使用方式

### 1. 实现文件服务接口

```typescript
import type { IFileService } from './types/fileService';

class YourFileService implements IFileService {
  async getFileList(parentId?: string) {
    // 实现获取文件列表
  }
  
  async create(parentId: string, name: string, type: 'file' | 'directory') {
    // 实现创建文件/目录
  }
  
  // 实现其他方法...
}
```

### 2. 在组件中使用

```vue
<template>
  <FileExplorer 
    :file-service="fileService"
    :user-id="userId"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import FileExplorer from '@/components/FileExplorer.vue';
import YourFileService from '@/services/YourFileService';

const userId = ref('user-123');
const fileService = new YourFileService();
</script>
```

## API 文档

### FileExplorer Props

| 属性 | 类型 | 必需 | 说明 |
|------|------|------|------|
| fileService | IFileService | ✅ | 文件服务实现 |
| userId | string | ✅ | 当前用户ID |
| initialDirectoryId | string | ❌ | 初始目录ID |

### IFileService 接口

```typescript
interface IFileService {
  // 获取文件列表
  getFileList(parentId?: string): Promise<FileItem[]>;
  
  // 获取文件详情
  getFileDetail(fileId: string): Promise<FileItem>;
  
  // 创建文件/目录
  create(parentId: string, name: string, type: 'file' | 'directory'): Promise<FileItem>;
  
  // 删除文件/目录
  delete(fileId: string): Promise<boolean>;
  
  // 重命名文件/目录
  rename(fileId: string, newName: string): Promise<FileItem>;
  
  // 获取用户权限
  getUserPermissions(userId: string): Promise<PermissionInfo>;
  
  // 获取特定目录的权限
  getDirectoryPermissions(directoryId: string, userId: string): Promise<Permission[]>;
}
```

### 权限系统

#### Permission 枚举

```typescript
enum Permission {
  VIEW = 'view',      // 查看
  CREATE = 'create',  // 创建
  DELETE = 'delete',  // 删除
  RENAME = 'rename'   // 重命名
}
```

#### PermissionInfo 接口

```typescript
interface PermissionInfo {
  userId: string;
  permissions: Permission[];                      // 全局权限
  directoryPermissions?: Record<string, Permission[]>; // 目录级权限
}
```

## 权限控制示例

```typescript
// 用户有全局权限
const globalPermissions: PermissionInfo = {
  userId: 'user-123',
  permissions: [Permission.VIEW, Permission.CREATE, Permission.DELETE, Permission.RENAME],
  directoryPermissions: {
    'restricted-dir': [Permission.VIEW], // 限制目录只能查看
    'readonly-dir': [Permission.VIEW]    // 只读目录
  }
};
```

## 开发指南

### 添加新的文件操作

1. 在 `IFileService` 中添加新的方法
2. 在文件服务实现中实现该方法
3. 在 `FileExplorer.vue` 中调用该方法
4. 根据需要添加权限检查

### 自定义样式

Component 使用 scoped CSS，可以直接修改 `.vue` 文件中的样式部分进行自定义。

### 错误处理

所有服务方法都应该抛出异常以进行错误处理，Component 会捕获这些异常并记录到控制台。

## 许可证

MIT
