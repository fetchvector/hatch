'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { toast } from '@/hooks/use-toast'
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react'

interface FileWithPreview extends File {
  preview?: string
}

interface UploadStatus {
  status: 'idle' | 'uploading' | 'success' | 'error'
  progress: number
  message?: string
}

export default function Home() {
  const [files, setFiles] = useState<FileWithPreview[]>([])
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({ status: 'idle', progress: 0 })
  const [rejectedFiles, setRejectedFiles] = useState<any[]>([])

  const onDrop = useCallback((acceptedFiles: File[], fileRejections: any[]) => {
    const filesWithPreview = acceptedFiles.map(file =>
      Object.assign(file, {
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
      })
    )
    setFiles(filesWithPreview)
    setRejectedFiles(fileRejections)
    setUploadStatus({ status: 'idle', progress: 0 })

    // Show toast for rejected files
    if (fileRejections.length > 0) {
      fileRejections.forEach(rejection => {
        rejection.errors.forEach((error: any) => {
          let message = ''
          if (error.code === 'file-too-large') {
            message = `${rejection.file.name} is too large (max 50MB)`
          } else if (error.code === 'file-invalid-type') {
            message = `${rejection.file.name} is not a supported file type`
          } else {
            message = `${rejection.file.name}: ${error.message}`
          }
          
          toast({
            title: "File rejected",
            description: message,
            variant: "destructive",
          })
        })
      })
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    multiple: true,
    maxSize: 50 * 1024 * 1024, // 50MB
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp', '.webp'],
      'application/pdf': ['.pdf'],
      'text/*': ['.txt', '.md', '.csv'],
      'application/zip': ['.zip'],
      'application/x-zip-compressed': ['.zip'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    }
  })

  const getFileTypeIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return '🖼️'
    if (fileType.includes('pdf')) return '📄'
    if (fileType.includes('word')) return '📝'
    if (fileType.includes('excel') || fileType.includes('sheet')) return '📊'
    if (fileType.includes('zip')) return '📦'
    if (fileType.startsWith('text/')) return '📃'
    return '📎'
  }

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index)
    setFiles(newFiles)
    if (newFiles.length === 0) {
      setUploadStatus({ status: 'idle', progress: 0 })
    }
  }

  const clearRejectedFiles = () => {
    setRejectedFiles([])
  }

  const uploadFiles = async () => {
    if (files.length === 0) return

    setUploadStatus({ status: 'uploading', progress: 0 })

    try {
      const formData = new FormData()
      files.forEach(file => {
        formData.append('files', file)
      })

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setUploadStatus(prev => {
          if (prev.progress >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return { ...prev, progress: prev.progress + 10 }
        })
      }, 100)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const result = await response.json()
      
      setUploadStatus({
        status: 'success',
        progress: 100,
        message: `Successfully uploaded ${files.length} file${files.length > 1 ? 's' : ''}`
      })

      toast({
        title: "Upload successful!",
        description: `Your files have been uploaded successfully.`,
      })

      // Clear files after successful upload
      setTimeout(() => {
        setFiles([])
        setRejectedFiles([])
        setUploadStatus({ status: 'idle', progress: 0 })
      }, 3000)

    } catch (error) {
      setUploadStatus({
        status: 'error',
        progress: 0,
        message: 'Upload failed. Please try again.'
      })

      toast({
        title: "Upload failed",
        description: "There was an error uploading your files. Please try again.",
        variant: "destructive",
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="relative w-20 h-20 mx-auto">
              <img
                src="/hatch-icon.png"
                alt="hatch logo"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-5xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              hatch
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Simple, modern file uploading with drag & drop
            </p>
          </div>

          {/* Upload Area */}
          <Card className="w-full max-w-2xl shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Upload Files
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Dropzone */}
              <div
                {...getRootProps()}
                className={`border-3 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 ${
                  isDragActive
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 scale-[1.02]'
                    : 'border-slate-300 dark:border-slate-600 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/20'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className={`mx-auto h-16 w-16 mb-4 transition-colors ${
                  isDragActive ? 'text-blue-500' : 'text-slate-400'
                }`} />
                {isDragActive ? (
                  <p className="text-xl font-medium text-blue-600 dark:text-blue-400">
                    Drop the files here...
                  </p>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xl font-medium text-slate-700 dark:text-slate-300">
                      Drag & drop files here
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-500">
                      or click to browse files
                    </p>
                    <div className="flex justify-center space-x-2 text-xs text-slate-400">
                      <span>•</span>
                      <span>Max 50MB per file</span>
                      <span>•</span>
                      <span>Multiple files supported</span>
                      <span>•</span>
                    </div>
                  </div>
                )}
              </div>

              {/* File Rejection Errors */}
              {rejectedFiles.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-red-600 dark:text-red-400">
                      File Upload Errors
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearRejectedFiles}
                      className="text-slate-500 hover:text-red-500 text-sm"
                    >
                      Clear errors
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {rejectedFiles.map((rejection, index) => (
                      <div
                        key={index}
                        className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800"
                      >
                        <p className="text-sm font-medium text-red-800 dark:text-red-200">
                          {rejection.file.name}
                        </p>
                        <p className="text-xs text-red-600 dark:text-red-300">
                          {rejection.errors.map(error => {
                            if (error.code === 'file-too-large') {
                              return 'File size exceeds 50MB limit'
                            }
                            if (error.code === 'file-invalid-type') {
                              return 'File type not supported'
                            }
                            return error.message
                          }).join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* File List */}
              {files.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Files to upload ({files.length})
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFiles([])}
                      className="text-slate-500 hover:text-red-500 text-sm"
                    >
                      Clear all
                    </Button>
                  </div>
                  <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-center space-x-4">
                          {file.preview ? (
                            <img
                              src={file.preview}
                              alt={file.name}
                              className="h-12 w-12 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="h-12 w-12 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center text-2xl">
                              {getFileTypeIcon(file.type)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
                              {file.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          className="text-slate-400 hover:text-red-500 h-8 w-8 p-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Progress */}
              {uploadStatus.status === 'uploading' && (
                <div className="space-y-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                      <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                        Uploading files...
                      </span>
                    </div>
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                      {uploadStatus.progress}%
                    </span>
                  </div>
                  <Progress value={uploadStatus.progress} className="w-full h-2" />
                </div>
              )}

              {/* Status Messages */}
              {uploadStatus.status === 'success' && (
                <div className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-950/20 rounded-xl border border-green-200 dark:border-green-800">
                  <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                  <span className="text-sm font-medium text-green-800 dark:text-green-200">
                    {uploadStatus.message}
                  </span>
                </div>
              )}

              {uploadStatus.status === 'error' && (
                <div className="flex items-center space-x-3 p-4 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-200 dark:border-red-800">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                  <span className="text-sm font-medium text-red-800 dark:text-red-200">
                    {uploadStatus.message}
                  </span>
                </div>
              )}

              {/* Upload Button */}
              {files.length > 0 && (
                <Button
                  onClick={uploadFiles}
                  disabled={uploadStatus.status === 'uploading'}
                  className="w-full h-12 text-base font-medium bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  {uploadStatus.status === 'uploading' ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      <span>Uploading...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Upload className="h-5 w-5" />
                      <span>Upload {files.length} File{files.length > 1 ? 's' : ''}</span>
                    </div>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-12">
            <Card className="text-center border-0 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-6">
                <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Upload className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  Drag & Drop
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Simply drag your files to upload them instantly. No complicated forms or buttons needed.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center border-0 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-6">
                <div className="h-16 w-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <File className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  Multiple Files
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Upload multiple files at once with ease. Save time and boost your productivity.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center border-0 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-6">
                <div className="h-16 w-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <CheckCircle className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  Fast & Secure
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Quick uploads with secure file handling. Your files are processed safely and efficiently.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}