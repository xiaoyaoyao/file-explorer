import type { IFileService, FileItem, PermissionInfo } from '../types/fileService'
import { Permission } from '../types/fileService'

export class MockFileService implements IFileService {
  private files: Map<string, FileItem> = new Map()
  private fileCounter: number = 2

  constructor() {
    this.initializeMockData()
  }

  private initializeMockData() {
    const rootFiles: FileItem[] = [
      {
        id: '1',
        name: '项目文件',
        type: 'directory',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDirectory: true,
      },
      {
        id: '2',
        name: 'README.md',
        type: 'file',
        size: 1024,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDirectory: false,
      },
      {
        id: '3',
        name: '受限目录',
        type: 'directory',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDirectory: true,
      },
    ]

    // 项目文件子目录
    const projectFiles: FileItem[] = [
      {
        id: '4',
        name: 'package.json',
        type: 'file',
        size: 512,
        parentId: '1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDirectory: false,
      },
      {
        id: '5',
        name: 'src',
        type: 'directory',
        parentId: '1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDirectory: true,
      },
    ]

    // 受限目录子文件
    const restrictedFiles: FileItem[] = [
      {
        id: '6',
        name: '机密文件.txt',
        type: 'file',
        size: 256,
        parentId: '3',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDirectory: false,
      },
    ]

    ;[...rootFiles, ...projectFiles, ...restrictedFiles].forEach((file) => {
      this.files.set(file.id, file)
      this.fileCounter = Math.max(this.fileCounter, parseInt(file.id))
    })
  }

  async getFileList(parentId?: string): Promise<FileItem[]> {
    // 模拟网络延迟
    await new Promise((resolve) => setTimeout(resolve, 300))
    
    return Array.from(this.files.values()).filter(
      (f) => f.parentId === (parentId || undefined)
    )
  }

  async getFileDetail(fileId: string): Promise<FileItem> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    
    const file = this.files.get(fileId)
    if (!file) throw new Error('File not found')
    return file
  }

  async create(
    parentId: string,
    name: string,
    type: 'file' | 'directory'
  ): Promise<FileItem> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    
    const newFile: FileItem = {
      id: String(++this.fileCounter),
      name,
      type,
      parentId: parentId || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDirectory: type === 'directory',
      size: type === 'file' ? 0 : undefined,
    }
    this.files.set(newFile.id, newFile)
    return newFile
  }

  async delete(fileId: string): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    
    const file = this.files.get(fileId)
    if (!file) throw new Error('File not found')
    
    // 删除该文件及其子文件
    this.files.delete(fileId)
    Array.from(this.files.values()).forEach((f) => {
      if (f.parentId === fileId) {
        this.delete(f.id)
      }
    })
    
    return true
  }

  async rename(fileId: string, newName: string): Promise<FileItem> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    
    const file = this.files.get(fileId)
    if (!file) throw new Error('File not found')
    file.name = newName
    file.updatedAt = new Date().toISOString()
    return file
  }

  async getUserPermissions(userId: string): Promise<PermissionInfo> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    
    return {
      userId,
      permissions: [
        Permission.VIEW,
        Permission.CREATE,
        Permission.DELETE,
        Permission.RENAME,
      ],
      directoryPermissions: {
        // 特定目录的权限限制示例
        '3': [Permission.VIEW], // 受限目录只能查看
      },
    }
  }

  async getDirectoryPermissions(
    directoryId: string,
    userId: string
  ): Promise<Permission[]> {
    const permissions = await this.getUserPermissions(userId)
    return permissions.directoryPermissions?.[directoryId] || permissions.permissions
  }
}
