import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { analyzeCode } from './services/codeAnalyzer.js'
import { validateFlowData } from './services/flowValidator.js'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 8000

app.use(cors())
app.use(express.json())

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
})

app.post('/api/analyze', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    const fileContent = req.file.buffer.toString('utf-8')
    const fileName = req.file.originalname
    const fileExtension = fileName.split('.').pop()?.toLowerCase() || ''

    // Analyze code with GPT-5.1
    const flowData = await analyzeCode(fileContent, fileExtension)

    // Validate the flow data
    const validatedData = await validateFlowData(flowData)

    res.json(validatedData)
  } catch (error) {
    console.error('Error analyzing code:', error)
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to analyze code',
    })
  }
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})

