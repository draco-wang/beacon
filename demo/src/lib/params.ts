const rawSources = import.meta.glob('../../../*.vue', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const sourceByPath: Record<string, string> = {}

for (const [key, source] of Object.entries(rawSources)) {
  sourceByPath[key.replace(/^(\.\.\/)+/, '')] = source
}

export interface ComponentParam {
  name: string
  type: string
  optional: boolean
  defaultValue?: string
  description: string
}

function parseDefaults(source: string): Record<string, string> {
  const result: Record<string, string> = {}
  const block = source.match(
    /withDefaults\(\s*defineProps<\{[\s\S]*?\}>\(\),\s*\{([\s\S]*?)\}\s*,?\s*\)/,
  )
  if (!block) return result
  for (const line of block[1].split('\n')) {
    const match = line.trim().match(/^([A-Za-z_$][\w$]*):\s*(.+?),?$/)
    if (match) result[match[1]] = match[2].replace(/,$/, '').trim()
  }
  return result
}

export function componentParams(path?: string): ComponentParam[] {
  if (!path) return []
  const source = sourceByPath[path]
  if (!source) return []
  const propsMatch = source.match(/defineProps<\{(.*?)\}>\s*\(/s)
  if (!propsMatch) return []

  const defaults = parseDefaults(source)
  const params: ComponentParam[] = []
  let comment = ''

  for (const rawLine of propsMatch[1].split('\n')) {
    const line = rawLine.trim()
    if (!line) continue

    if (line.startsWith('/*')) {
      comment = line.replace(/^\/\*\*?/, '').replace(/\*\/$/, '').trim()
      continue
    }

    if (line.startsWith('*')) {
      const text = line.replace(/^\*\/?/, '').trim()
      if (text) comment = comment ? `${comment} ${text}` : text
      continue
    }

    const match = line.match(/^([A-Za-z_$][\w$]*)(\?)?:\s*(.+?),?$/)
    if (!match) continue

    params.push({
      name: match[1],
      type: match[3].replace(/[,;]$/, '').trim(),
      optional: match[2] === '?',
      defaultValue: defaults[match[1]],
      description: comment,
    })
    comment = ''
  }

  return params
}
