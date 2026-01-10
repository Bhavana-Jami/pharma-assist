import { useState, useRef } from "react"
import { Upload, X, CheckCircle, AlertCircle, Loader2, File, ExternalLink } from "lucide-react"
import { uploadFileToDrive, authenticate, isAuthenticated, initializeGoogleAPI } from "../services/googleDriveService"

export default function FileUpload({ onUploadSuccess }) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState(null) // 'success', 'error', null
  const [uploadedFile, setUploadedFile] = useState(null)
  const [error, setError] = useState(null)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset states
    setError(null)
    setUploadStatus(null)
    setUploadedFile(null)
    setUploadProgress(0)

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      setError("File size exceeds 10MB limit")
      setUploadStatus("error")
      return
    }

    try {
      setIsUploading(true)
      setIsAuthenticating(true)

      // Initialize and authenticate if needed
      await initializeGoogleAPI()
      
      if (!isAuthenticated()) {
        await authenticate()
      }

      setIsAuthenticating(false)

      // Simulate progress (since we can't track actual upload progress easily with Drive API)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Upload file
      const result = await uploadFileToDrive(file)
      
      clearInterval(progressInterval)
      setUploadProgress(100)
      setUploadStatus("success")
      setUploadedFile(result)

      // Call success callback if provided
      if (onUploadSuccess) {
        onUploadSuccess(result)
      }

      // Reset after 3 seconds
      setTimeout(() => {
        setUploadStatus(null)
        setUploadedFile(null)
        setUploadProgress(0)
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }
      }, 3000)
    } catch (err) {
      console.error("Upload error:", err)
      setError(err.message || "Failed to upload file. Please try again.")
      setUploadStatus("error")
      setUploadProgress(0)
    } finally {
      setIsUploading(false)
      setIsAuthenticating(false)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()

    const file = e.dataTransfer.files?.[0]
    if (file && fileInputRef.current) {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(file)
      fileInputRef.current.files = dataTransfer.files
      handleFileSelect({ target: { files: dataTransfer.files } })
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i]
  }

  return (
    <div className="w-full">
      <div
        className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
          isUploading
            ? "border-primary-400 bg-primary-50"
            : uploadStatus === "success"
            ? "border-green-400 bg-green-50"
            : uploadStatus === "error"
            ? "border-red-400 bg-red-50"
            : "border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50/50"
        }`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {isAuthenticating ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin mb-3" />
            <p className="text-sm text-gray-600">Authenticating with Google Drive...</p>
          </div>
        ) : uploadStatus === "success" && uploadedFile ? (
          <div className="flex flex-col items-center justify-center py-4">
            <CheckCircle className="w-12 h-12 text-green-600 mb-3" />
            <p className="text-sm font-medium text-green-800 mb-1">File uploaded successfully!</p>
            <div className="flex items-center gap-2 mt-2">
              <File className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-700">{uploadedFile.name}</span>
            </div>
            {uploadedFile.webViewLink && (
              <a
                href={uploadedFile.webViewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View in Drive <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ) : uploadStatus === "error" ? (
          <div className="flex flex-col items-center justify-center py-4">
            <AlertCircle className="w-12 h-12 text-red-600 mb-3" />
            <p className="text-sm font-medium text-red-800 mb-1">Upload failed</p>
            <p className="text-xs text-red-600 text-center">{error}</p>
          </div>
        ) : isUploading ? (
          <div className="flex flex-col items-center justify-center py-4">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin mb-3" />
            <p className="text-sm text-gray-600 mb-2">Uploading to Google Drive...</p>
            <div className="w-full max-w-xs">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 text-center mt-1">{uploadProgress}%</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <Upload className="w-10 h-10 text-gray-400 mb-3" />
            <p className="text-sm font-medium text-gray-700 mb-1">
              Drag and drop a file here, or click to select
            </p>
            <p className="text-xs text-gray-500 mb-4">Maximum file size: 10MB</p>
            <label className="cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelect}
                disabled={isUploading}
              />
              <span className="btn btn-primary text-sm">Select File</span>
            </label>
          </div>
        )}
      </div>

      {error && uploadStatus !== "error" && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
          {error}
        </div>
      )}
    </div>
  )
}
