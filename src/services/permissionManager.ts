import type { Permission, PermissionInfo } from '../types/fileService'

export class PermissionManager {
  private userPermissions: PermissionInfo

  constructor(permissionInfo: PermissionInfo) {
    this.userPermissions = permissionInfo
  }

  // 检查全局权限
  hasPermission(permission: Permission): boolean {
    return this.userPermissions.permissions.includes(permission)
  }

  // 检查特定目录权限
  hasDirectoryPermission(directoryId: string, permission: Permission): boolean {
    const dirPermissions = this.userPermissions.directoryPermissions?.[directoryId]
    
    // 如果特定目录未定义权限，使用全局权限
    if (!dirPermissions) {
      return this.hasPermission(permission)
    }
    
    return dirPermissions.includes(permission)
  }

  // 检查是否可以执行操作
  canPerformAction(action: Permission, directoryId?: string): boolean {
    if (directoryId) {
      return this.hasDirectoryPermission(directoryId, action)
    }
    return this.hasPermission(action)
  }

  // 获取可用操作列表
  getAvailableActions(directoryId?: string): Permission[] {
    if (directoryId) {
      const dirPermissions = this.userPermissions.directoryPermissions?.[directoryId]
      return dirPermissions || this.userPermissions.permissions
    }
    return this.userPermissions.permissions
  }
}
