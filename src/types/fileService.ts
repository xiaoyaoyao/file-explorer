// 权限枚举
export enum Permission {
  VIEW = 'view',
  CREATE = 'create',
  DELETE = 'delete',
  RENAME = 'rename',
}

// 文件/目录信息
export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'directory';
  size?: number;
  createdAt: string;
  updatedAt: string;
  parentId?: string;
  isDirectory: boolean;
}

// 权限信息
export interface PermissionInfo {
  userId: string;
  permissions: Permission[];
  directoryPermissions?: Record<string, Permission[]>; // 特定目录权限
}

// 文件服务接口
export interface IFileService {
  // 获取文件列表
  getFileList(parentId?: string): Promise<FileItem[]>;
  
  // 获取单个文件详情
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

// 操作结果
export interface OperationResult {
  success: boolean;
  message: string;
  data?: any;
}
