import OpenAI from 'openai'
import type { FlowData } from '../types.js'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function validateFlowData(flowData: FlowData): Promise<FlowData> {
  // Basic validation
  const errors: string[] = []

  if (!flowData.nodes || !Array.isArray(flowData.nodes)) {
    errors.push('Nodes must be an array')
  }

  if (!flowData.edges || !Array.isArray(flowData.edges)) {
    errors.push('Edges must be an array')
  }

  if (flowData.nodes) {
    // Check for root node (level 1)
    const rootNodes = flowData.nodes.filter((n) => n.level === 1)
    if (rootNodes.length === 0) {
      errors.push('No root node found (level 1)')
    }

    // Check all nodes have required fields
    flowData.nodes.forEach((node, index) => {
      if (!node.id) {
        errors.push(`Node at index ${index} missing id`)
      }
      if (!node.label) {
        errors.push(`Node ${node.id} missing label`)
      }
      if (typeof node.level !== 'number') {
        errors.push(`Node ${node.id} missing or invalid level`)
      }
    })

    // Check all edges reference valid nodes
    if (flowData.edges) {
      const nodeIds = new Set(flowData.nodes.map((n) => n.id))
      flowData.edges.forEach((edge) => {
        if (!nodeIds.has(edge.source)) {
          errors.push(`Edge references non-existent source node: ${edge.source}`)
        }
        if (!nodeIds.has(edge.target)) {
          errors.push(`Edge references non-existent target node: ${edge.target}`)
        }
      })
    }
  }

  // If there are errors, try to fix them with GPT
  if (errors.length > 0) {
    console.warn('Flow data validation errors:', errors)
    return await fixFlowData(flowData, errors)
  }

  return flowData
}

async function fixFlowData(
  flowData: FlowData,
  errors: string[]
): Promise<FlowData> {
  const prompt = `The following flow data has validation errors. Please fix them and return valid flow data.

Errors found:
${errors.join('\n')}

Current flow data:
${JSON.stringify(flowData, null, 2)}

Return a fixed version with:
1. All nodes must have: id, label, level
2. All edges must have: id, source, target
3. All edge sources and targets must reference existing node IDs
4. There must be at least one root node with level 1
5. The structure should be hierarchical (parent nodes have lower levels than children)

Return ONLY the JSON object, no additional text or markdown formatting.`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-5.1',
      messages: [
        {
          role: 'system',
          content:
            'You are a data validation expert. Fix invalid flow data structures and return valid JSON only, no markdown code blocks.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.2,
      reasoning_effort: 'high', // Use high reasoning effort for validation and fixing
      response_format: { type: 'json_object' },
    })

    const responseContent = completion.choices[0]?.message?.content
    if (!responseContent) {
      throw new Error('No response from GPT for validation fix')
    }

    // Parse the fixed data
    const cleanedContent = responseContent
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    const fixedData: FlowData = JSON.parse(cleanedContent)

    // Validate the fixed data recursively (with a limit to prevent infinite loops)
    return await validateFlowData(fixedData)
  } catch (error) {
    console.error('Error fixing flow data:', error)
    // Return original data if fix fails
    return flowData
  }
}

