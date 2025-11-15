import OpenAI from 'openai'
import type { FlowData, FlowNode } from '../types.js'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface CodeAnalysisResult {
  nodes: FlowNode[]
  edges: Array<{ id: string; source: string; target: string }>
}

export async function analyzeCode(
  codeContent: string,
  fileExtension: string
): Promise<FlowData> {
  const language = getLanguageName(fileExtension)

  const prompt = `Analyze the following ${language} code and create a hierarchical tree structure representing the logical flow.

The structure should:
1. Start with a root node (level 1) representing the entry point or main function
2. Each subsequent level represents the next logical step in the execution flow
3. Nodes can have multiple children if there are parallel execution paths
4. Each node should have:
   - A unique ID (like "node-1", "node-2", etc.)
   - A descriptive label (what this step does)
   - A level number (1, 2, 3, etc.)
   - Optional: a code snippet showing the relevant code

Return the result as a JSON object with this exact structure:
{
  "nodes": [
    {
      "id": "node-1",
      "label": "Main entry point",
      "level": 1,
      "code": "function main() { ... }",
      "children": ["node-2", "node-3"]
    },
    {
      "id": "node-2",
      "label": "Initialize variables",
      "level": 2,
      "code": "let x = 0;",
      "children": ["node-4"]
    }
  ],
  "edges": [
    {
      "id": "edge-1",
      "source": "node-1",
      "target": "node-2"
    }
  ]
}

Make sure:
- The root node is always level 1
- All edges connect parent nodes to their children
- The structure represents the actual execution flow
- Each node has a clear, descriptive label

Here's the code to analyze:

\`\`\`${language}
${codeContent}
\`\`\`

Return ONLY the JSON object, no additional text or markdown formatting.`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-5.1',
      messages: [
        {
          role: 'system',
          content:
            'You are a code analysis expert. Analyze code and return hierarchical flow structures as JSON. Always return valid JSON only, no markdown code blocks.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      reasoning_effort: 'high', // Use high reasoning effort for complex code analysis
      response_format: { type: 'json_object' },
    })

    const responseContent = completion.choices[0]?.message?.content
    if (!responseContent) {
      throw new Error('No response from GPT')
    }

    // Parse the JSON response
    let parsedData: CodeAnalysisResult
    try {
      // Remove markdown code blocks if present
      const cleanedContent = responseContent
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim()
      parsedData = JSON.parse(cleanedContent)
    } catch (parseError) {
      console.error('Failed to parse GPT response:', responseContent)
      throw new Error('Invalid JSON response from GPT')
    }

    // Ensure all nodes have required fields and generate edges from children
    const nodes: FlowNode[] = parsedData.nodes.map((node) => ({
      id: node.id,
      label: node.label,
      level: node.level,
      code: node.code,
      children: node.children || [],
    }))

    // Generate edges from node children relationships
    const edges: Array<{ id: string; source: string; target: string }> = []
    nodes.forEach((node) => {
      if (node.children) {
        node.children.forEach((childId, index) => {
          edges.push({
            id: `edge-${node.id}-${childId}`,
            source: node.id,
            target: childId,
          })
        })
      }
    })

    // Also include any explicit edges from the response
    if (parsedData.edges) {
      parsedData.edges.forEach((edge) => {
        if (!edges.find((e) => e.id === edge.id)) {
          edges.push(edge)
        }
      })
    }

    return { nodes, edges }
  } catch (error) {
    console.error('Error in code analysis:', error)
    throw error
  }
}

function getLanguageName(extension: string): string {
  const languageMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    rs: 'rust',
  }
  return languageMap[extension] || 'code'
}

