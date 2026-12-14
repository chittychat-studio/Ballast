export type Tier = 'Green' | 'Yellow' | 'Grey' | 'Red'
export type Item = { id: number; name: string; tool: string; tier: Tier; sizeGB: number; cost: string; paths: { path: string; sizeGB: number }[] }
export type Proc = { name: string; count: number; memoryGB: number }
export type Dash = {
  scanDate: string
  freeGB: number
  totalGB: number
  targetGB: number | null
  gpu: { name: string; dedicatedUsedGB: number; dedicatedTotalGB: number; sharedUsedGB: number } | null
  memory: { totalGB: number; usedGB: number } | null
  aiProcesses: Proc[] | null
  readAt: string
  items: Item[]
}
export type Choice = Record<string, 'clear' | 'check'>

declare module 'claude-code' {
  interface PluginState {
    'ballast-dashboard': { data: Shaped<Dash | null>; choice: Shaped<Choice>; sent: string }
  }
}
