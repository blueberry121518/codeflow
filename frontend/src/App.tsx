import { useState } from 'react'
import FileUpload from './components/FileUpload'
import LoadingScreen from './components/LoadingScreen'
import FlowCanvas from './components/FlowCanvas'
import type { FlowData } from './types'

function App() {
  const [isLoading, setIsLoading] = useState(false)
  const [flowData, setFlowData] = useState<FlowData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFileUpload = async (file: File) => {
    setIsLoading(true)
    setError(null)
    setFlowData(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('http://localhost:8000/api/analyze', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to analyze code')
      }

      const data = await response.json()
      setFlowData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setFlowData(null)
    setError(null)
  }

  if (flowData) {
    return <FlowCanvas data={flowData} onReset={handleReset} />
  }

  if (isLoading) {
    return <LoadingScreen />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-8">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        <FileUpload onFileUpload={handleFileUpload} error={error} />
      </div>
    </div>
  )
}

export default App

