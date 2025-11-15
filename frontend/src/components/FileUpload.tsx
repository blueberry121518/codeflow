import { useState, useRef } from 'react'

interface FileUploadProps {
  onFileUpload: (file: File) => void
  error: string | null
}

export default function FileUpload({ onFileUpload, error }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file && isValidFileType(file)) {
      onFileUpload(file)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && isValidFileType(file)) {
      onFileUpload(file)
    }
  }

  const isValidFileType = (file: File): boolean => {
    const validExtensions = ['.ts', '.js', '.py', '.rs', '.tsx', '.jsx']
    return validExtensions.some(ext => file.name.endsWith(ext))
  }

  return (
    <>
      <div className="flex flex-col justify-center space-y-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 border-2 border-white rounded flex items-center justify-center">
              <div className="w-4 h-0.5 bg-white"></div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white">CODE</div>
              <div className="text-4xl font-bold text-white">FLOW</div>
            </div>
          </div>
          <div className="text-sm text-slate-400 uppercase tracking-wider">Vision</div>
          <h1 className="text-5xl font-bold text-white leading-tight">
            Understand your codebase without reading it.
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            Upload a single code file. CodeFlow will translate it into a visual flow graph
            that shows the hierarchical logic structure from top to bottom.
          </p>
          <div className="flex items-center space-x-2 text-slate-400">
            <span className="text-sm">Built with GPT-5.1 reasoning cores.</span>
          </div>
          <p className="text-sm text-slate-400 mt-4">
            Drag a file or use the uploader on the right.
          </p>
        </div>
      </div>

      <div className="relative">
        <div
          className={`bg-slate-800/50 backdrop-blur-sm border-2 border-slate-700 rounded-lg p-8 transition-all ${
            isDragging ? 'border-blue-500 bg-slate-700/50' : ''
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-4">Input</div>
          <div className="text-2xl font-semibold text-white mb-6">
            Drop your .ts, .js, .py, or .rs file
          </div>
          <p className="text-sm text-slate-400 mb-6">
            We will never store your code. Files go straight to the GPT-5.1 analyst core.
          </p>
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded text-red-300 text-sm">
              {error}
            </div>
          )}
          <div className="flex space-x-4">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Upload →
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 border border-slate-600 hover:border-slate-500 text-slate-300 hover:text-white font-medium rounded-lg transition-colors"
            >
              Browse
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".ts,.js,.tsx,.jsx,.py,.rs"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
        <div className="absolute -z-10 inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-lg blur-3xl"></div>
      </div>
    </>
  )
}

