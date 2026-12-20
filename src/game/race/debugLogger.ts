export type RuntimeDebugDetails = Record<string, string | number | boolean | null | undefined>

export interface RuntimeDebugEntry {
  timestamp: number
  label: string
  details: RuntimeDebugDetails
}

type RuntimeDomNode = {
  id?: string
  className?: string
  textContent?: string
  children?: RuntimeDomNode[]
  prepend?: (node: RuntimeDomNode) => void
  appendChild?: (node: RuntimeDomNode) => void
  removeChild?: (node: RuntimeDomNode) => void
  lastElementChild?: RuntimeDomNode | null
}

type RuntimeDocumentLike = {
  getElementById: (id: string) => RuntimeDomNode | null
  createElement: (tagName: string) => RuntimeDomNode
  body?: RuntimeDomNode
  documentElement?: RuntimeDomNode
}

type RuntimeWindowLike = typeof globalThis & {
  __dragDominionTelemetry?: RuntimeDebugEntry[]
  document?: RuntimeDocumentLike
  location?: { search?: string }
}

const MAX_LOG_ENTRIES = 8
const runtimeDebugEntries: RuntimeDebugEntry[] = []
const runtimeDebugListeners = new Set<(entries: RuntimeDebugEntry[]) => void>()

const serializeDetails = (details: RuntimeDebugDetails): string =>
  Object.entries(details)
    .map(([key, value]) => {
      if (value === null || value === undefined) {
        return `${key}=null`
      }

      return `${key}=${String(value)}`
    })
    .join(' · ')

const getRuntimeWindow = (): RuntimeWindowLike | undefined => {
  if (typeof globalThis === 'undefined') {
    return undefined
  }

  return globalThis as RuntimeWindowLike
}

const getRuntimeDocument = (): RuntimeDocumentLike | undefined =>
  getRuntimeWindow()?.document

/** Debug output is opt-in: add ?debug to the URL to see it. */
export const isRuntimeDebugVisible = (): boolean =>
  new URLSearchParams(getRuntimeWindow()?.location?.search ?? '').has('debug')

export const getRuntimeTelemetryEntries = (): RuntimeDebugEntry[] => [...runtimeDebugEntries]

export const subscribeRuntimeTelemetry = (
  listener: (entries: RuntimeDebugEntry[]) => void,
): (() => void) => {
  runtimeDebugListeners.add(listener)

  return () => {
    runtimeDebugListeners.delete(listener)
  }
}

export const logRaceDebug = (label: string, details: RuntimeDebugDetails): void => {
  const entry: RuntimeDebugEntry = {
    timestamp: Date.now(),
    label,
    details,
  }

  runtimeDebugEntries.push(entry)
  if (runtimeDebugEntries.length > MAX_LOG_ENTRIES) {
    runtimeDebugEntries.shift()
  }

  const runtimeWindow = getRuntimeWindow()
  if (runtimeWindow) {
    runtimeWindow.__dragDominionTelemetry = runtimeDebugEntries
  }

  runtimeDebugListeners.forEach((listener) => listener([...runtimeDebugEntries]))

  if (!isRuntimeDebugVisible()) {
    return
  }

  if (typeof console !== 'undefined' && typeof console.debug === 'function') {
    console.debug(`[drag-dominion][${label}]`, details)
  }

  const runtimeDocument = getRuntimeDocument()
  if (runtimeDocument) {
    let root = runtimeDocument.getElementById('drag-dominion-runtime-telemetry')

    if (root === null) {
      root = runtimeDocument.createElement('div')
      root.id = 'drag-dominion-runtime-telemetry'
      root.className = 'runtime-telemetry'
      const mountTarget = runtimeDocument.body ?? runtimeDocument.documentElement
      if (mountTarget?.appendChild) {
        mountTarget.appendChild(root)
      }
    }

    const entryNode = runtimeDocument.createElement('div')
    entryNode.className = 'runtime-telemetry__entry'
    entryNode.textContent = `[${new Date(entry.timestamp).toLocaleTimeString()}] ${label} ${serializeDetails(details)}`
    if (root.prepend) {
      root.prepend(entryNode)
    }

    const children = root.children ?? []
    while (children.length > MAX_LOG_ENTRIES) {
      const lastNode = children[children.length - 1]
      if (lastNode && root.removeChild) {
        root.removeChild(lastNode)
      }
      break
    }
  }
}
