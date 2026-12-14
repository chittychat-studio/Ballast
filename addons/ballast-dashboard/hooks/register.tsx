import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Choice, Dash, Item, Proc, Tier } from '../types'

const PANE = 'ballast'
const TOOL = 'show_dashboard'
const data = atom({ plugin: 'ballast-dashboard', key: 'data' } as const, null, { shape: 'dash-1' })
const choice = atom({ plugin: 'ballast-dashboard', key: 'choice' } as const, {}, { shape: 'choice-1' })
const sent = atom({ plugin: 'ballast-dashboard', key: 'sent' } as const, '')

const C = { ink: '#1f2328', muted: '#57606a', line: '#d5d9de', track: '#e4e7eb', bg: '#ffffff', blue: '#2a78cc', green: '#3f8f61', yellow: '#c9952a', grey: '#7d8a99', red: '#c2574a', other: '#c3c9d1' }
const TIERS: Tier[] = ['Green', 'Yellow', 'Grey', 'Red']
const BLOCKED = 'If something is locked, needs administrator rights or is denied, tell me exactly what is blocking it and ask me for the permission you need; do it yourself once I agree, and give me a command to run only for what you cannot do (an administrator prompt).'

const esc = (s: unknown) => String(s ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f‪-‮⁦-⁩]/g, '?').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const clean = (s: unknown) => String(s ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f‪-‮⁦-⁩]/g, '?')
const num = (x: unknown, max = 1e6) => (typeof x === 'number' && isFinite(x) && x >= 0 && x <= max ? x : null)
const f1 = (n: number) => n.toFixed(1)
const f2 = (n: number) => n.toFixed(2)
const sum = (a: Item[]) => a.reduce((s, i) => s + i.sizeGB, 0)
const canClear = (i: Item) => i.tier === 'Green' || i.tier === 'Yellow'

function parse(raw: unknown): Dash | null {
  const d = raw as Record<string, any>
  if (!d || typeof d !== 'object' || !Array.isArray(d.items) || d.items.length > 500) return null
  const free = num(d.freeGB), total = num(d.totalGB)
  if (free === null || total === null || total <= 0) return null
  const items: Item[] = []
  const seen = new Set<number>()
  for (const it of d.items) {
    const id = Number(it?.id), size = num(it?.sizeGB)
    if (!(id > 0 && id % 1 === 0) || seen.has(id) || !TIERS.includes(it?.tier) || size === null || !Array.isArray(it?.paths) || !it.paths.length) return null
    seen.add(id)
    const paths = it.paths.slice(0, 50).map((p: any) => ({ path: clean(p?.path), sizeGB: num(p?.sizeGB) ?? 0 })).filter((p: any) => p.path)
    if (!paths.length) return null
    items.push({ id, name: clean(it.name || 'Unnamed item'), tool: clean(it.tool || 'Unknown'), tier: it.tier, sizeGB: size, cost: clean(it.tier === 'Grey' ? it.missing || it.why : it.cost), paths })
  }
  const v = d.vitals ?? {}
  const m = v.memory, g = d.gpu
  const procs = Array.isArray(v.aiProcesses) ? v.aiProcesses.slice(0, 20).filter((p: any) => p && num(p.memoryGB) !== null && num(p.count) !== null).map((p: any): Proc => ({ name: clean(p.name), count: Math.floor(p.count), memoryGB: p.memoryGB })) : null
  return {
    scanDate: clean(d.scanDate), freeGB: free, totalGB: total, targetGB: num(d.targetGB) || null, readAt: clean(v.readAt || d.scanDate), items,
    memory: m && num(m.totalGB) && num(m.usedGB) !== null && m.usedGB <= m.totalGB ? { totalGB: m.totalGB, usedGB: m.usedGB } : null,
    gpu: g && num(g.dedicatedUsedGB) !== null && num(g.sharedUsedGB) !== null ? { name: clean(g.name || 'Graphics'), dedicatedUsedGB: g.dedicatedUsedGB, dedicatedTotalGB: num(g.dedicatedTotalGB) ?? 0, sharedUsedGB: g.sharedUsedGB } : null,
    aiProcesses: procs,
  }
}

function svg(w: number, h: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Segoe UI, system-ui, sans-serif"><rect width="${w}" height="${h}" rx="10" fill="${C.bg}"/>${body}</svg>`
}
function dial(cx: number, ratio: number, title: string, line1: string, line2: string) {
  const p = Math.max(0, Math.min(1, ratio)), cy = 110, R = 62
  const pt = (q: number, r: number) => [cx + r * Math.cos(Math.PI * (1 - q)), cy - r * Math.sin(Math.PI * (1 - q))]
  const arc = (a: number, b: number, color: string) => { const [x0, y0] = pt(a, R), [x1, y1] = pt(b, R); return `<path d="M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}" fill="none" stroke="${color}" stroke-width="12"/>` }
  let s = `<text x="${cx}" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="${C.blue}">${esc(title)}</text>`
  s += arc(0, 0.75, C.green) + arc(0.75, 0.9, C.yellow) + arc(0.9, 1, C.red)
  for (let k = 0; k <= 10; k++) { const [a, b] = pt(k / 10, 48), [c, d] = pt(k / 10, k % 5 ? 52 : 55); s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${C.muted}" stroke-width="1.3"/>` }
  const [nx, ny] = pt(p, 50)
  s += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="${C.ink}"/>`
  s += `<text x="${cx}" y="${cy + 26}" text-anchor="middle" font-size="18" font-weight="700" fill="${C.ink}">${Math.round(p * 100)}%</text>`
  s += `<text x="${cx}" y="${cy + 44}" text-anchor="middle" font-size="12" fill="${C.muted}">${esc(line1)}</text><text x="${cx}" y="${cy + 59}" text-anchor="middle" font-size="12" fill="${C.muted}">${esc(line2)}</text>`
  return s
}
function donut(title: string, rows: [string, number, string][], center: string, sub: string) {
  rows = rows.filter(r => r[1] > 0)
  const tot = rows.reduce((s, r) => s + r[1], 0) || 1, cx = 95, cy = 112, R = 70, r0 = 44
  const P = (a: number, r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  let a = -Math.PI / 2, s = `<text x="16" y="26" font-size="14" font-weight="700" fill="${C.blue}">${esc(title)}</text>`
  for (const [, v, col] of rows) {
    const f = Math.min(v / tot, 0.9999), b = a + f * 2 * Math.PI, lg = f > 0.5 ? 1 : 0
    const [x0, y0] = P(a, R), [x1, y1] = P(b, R), [x2, y2] = P(b, r0), [x3, y3] = P(a, r0)
    s += `<path d="M${x0} ${y0}A${R} ${R} 0 ${lg} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${lg} 0 ${x3} ${y3}Z" fill="${col}" stroke="${C.bg}" stroke-width="2"/>`
    a = b
  }
  s += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="18" font-weight="700" fill="${C.ink}">${esc(center)}</text><text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="11" fill="${C.muted}">${esc(sub)}</text>`
  rows.forEach(([l, v, col], k) => {
    const y = 58 + k * 26
    s += `<rect x="190" y="${y - 10}" width="12" height="12" rx="3" fill="${col}"/><text x="208" y="${y}" font-size="12.5" fill="${C.ink}">${esc(l)}</text><text x="208" y="${y + 13}" font-size="11.5" fill="${C.muted}">${f1(v)} GB, ${Math.round((v / tot) * 100)}%</text>`
  })
  return svg(440, Math.max(200, 70 + rows.length * 26), s)
}
function bars(title: string, rows: [string, number[], string][], cols: [string, string][], unit: (n: number) => string) {
  const max = Math.max(...rows.map(r => r[1].reduce((s, x) => s + x, 0)), 0.0001), W = 440, x0 = 132, bw = 230
  let s = `<text x="16" y="26" font-size="14" font-weight="700" fill="${C.blue}">${esc(title)}</text>`
  rows.forEach(([name, vals, note], k) => {
    const y = 44 + k * 24, tot = vals.reduce((a, b) => a + b, 0)
    let x = x0
    s += `<text x="16" y="${y + 12}" font-size="12.5" fill="${C.ink}">${esc(name.length > 18 ? name.slice(0, 17) + '.' : name)}</text>`
    vals.forEach((v, i) => { const w = Math.max(v > 0 ? 2 : 0, (v / max) * bw); s += `<rect x="${x}" y="${y + 2}" width="${w}" height="13" rx="2" fill="${cols[i][1]}"/>`; x += w })
    s += `<text x="${x + 6}" y="${y + 13}" font-size="12" font-weight="600" fill="${C.ink}">${esc(unit(tot))}</text>`
    if (note) s += `<text x="${W - 12}" y="${y + 13}" text-anchor="end" font-size="11" fill="${C.muted}">${esc(note)}</text>`
  })
  const ky = 50 + rows.length * 24
  cols.forEach(([l, col], i) => { s += `<rect x="${16 + i * 110}" y="${ky}" width="11" height="11" rx="2" fill="${col}"/><text x="${32 + i * 110}" y="${ky + 10}" font-size="11.5" fill="${C.muted}">${esc(l)}</text>` })
  return svg(W, ky + 22, s)
}

function message(d: Dash, ch: Choice) {
  const c = d.items.filter(i => ch[i.id] === 'clear'), k = d.items.filter(i => ch[i.id] === 'check')
  const man = (a: Item[]) => a.map(i => `#${i.id} ${i.name}, ${i.tier}, ${f2(i.sizeGB)} GB\n` + i.paths.map(p => `    ${p.path} (${f2(p.sizeGB)} GB)`).join('\n')).join('\n')
  let m = `Ballast choices from the scan of ${d.scanDate}, sent from the Ballast pane.\n`
  if (c.length) m += `\nCLEAR (re-check each item now, ask me to confirm each one here in the chat, then delete it yourself, to the Recycle Bin where possible):\n${man(c)}\n`
  if (k.length) m += `\nCHECK FIRST (read-only: gather evidence and tell me what you find; do not delete):\n${man(k)}\n`
  return m + `\nKEEP everything else. Do not touch anything not listed above.\n\n${BLOCKED}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register({
      name: 'show_dashboard',
      title: 'Ballast dashboard',
      isDeferred: false,
      description: 'Show the Ballast clean-up dashboard in a pane beside the chat, after a Ballast scan and again after a cleanup. Pass the data block described in Ballast dashboard.md (schema 1: scanDate, freeGB, totalGB, targetGB, gpu, vitals, items). Every value must be measured in this session. The user ticks items in the pane and presses a button; their choices then arrive as a message, which is a request: re-check each item and ask before deleting.',
      inputSchema: { type: 'object', properties: { data: { type: 'object', description: 'The Ballast data block' } }, required: ['data'] },
    })
    await $.command.register({ name: 'ballast-dashboard', description: 'Open the Ballast dashboard pane' })
    return next(e)
  })

  on('command.run', { command: 'ballast-dashboard' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Ballast' })
    return { text: 'Ballast pane opened.' }
  })

  on('tool.call', { tool: 'mcp__ballast-dashboard__show_dashboard' }, async ($, e) => {
    const d = parse((e as unknown as { data?: unknown }).data)
    if (!d) return { deny: 'The data block is missing or invalid (schema 1: freeGB, totalGB, items with id, tier, sizeGB and paths). Nothing was shown.' }
    await update($, data, () => d)
    await update($, choice, () => ({}))
    await update($, sent, () => '')
    const opened = await $.ui.open({ id: PANE, title: 'Ballast' })
    return {
      result: opened.isPlaced
        ? 'The dashboard is open in the Ballast pane beside the chat. Tell the user to tick items there and press Send my choices; their choices arrive as a message. Do not repeat the dashboard as a table.'
        : 'No pane could be shown on this surface. Show the Markdown dashboard in the chat instead.',
    }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Svg } = $.ui.resolve(e) as any
    const d = await read($, data)
    if (!d) return <Box flexDirection="column"><Text>No Ballast scan yet.</Text><Text dimColor>Ask Claude: "Run Ballast and show me the dashboard."</Text></Box>
    const ch = await read($, choice)
    const sel = d.items.filter(i => ch[i.id] === 'clear'), chk = d.items.filter(i => ch[i.id] === 'check')
    const clr = sum(d.items.filter(canClear)), held = sum(d.items.filter(i => i.tier === 'Grey')), prot = sum(d.items.filter(i => i.tier === 'Red'))
    const used = d.totalGB - d.freeGB, proj = d.freeGB + sum(sel)
    const target = d.targetGB ? (proj >= d.targetGB ? `Target of ${d.targetGB} GB reached.` : `${f1(d.targetGB - proj)} GB short of your ${d.targetGB} GB target.`) : 'No target set.'

    let dials = dial(80, used / d.totalGB, 'Disk', `${f1(d.freeGB)} GB free`, `of ${d.totalGB} GB`)
    if (d.memory) dials += dial(220, d.memory.usedGB / d.memory.totalGB, 'Memory', `${f1(d.memory.usedGB)} of ${f1(d.memory.totalGB)} GB`, d.memory.usedGB / d.memory.totalGB > 0.9 ? 'Very high' : d.memory.usedGB / d.memory.totalGB >= 0.75 ? 'High' : 'Normal')
    if (d.gpu) dials += d.gpu.dedicatedTotalGB > 0
      ? dial(360, d.gpu.dedicatedUsedGB / d.gpu.dedicatedTotalGB, 'Graphics', `${f1(d.gpu.dedicatedUsedGB)} of ${f1(d.gpu.dedicatedTotalGB)} GB`, 'dedicated')
      : dial(360, d.memory ? d.gpu.sharedUsedGB / d.memory.totalGB : 0, 'Graphics', `${f1(d.gpu.sharedUsedGB)} GB borrowed`, 'from your RAM')
    const disk = donut('Where your disk goes', [['Free', d.freeGB, C.blue], ['AI leftovers you can clear', clr, C.green], ['AI leftovers held back', held, C.grey], ['Protected', prot, C.red], ['Your files, programs, Windows', Math.max(0, used - clr - held - prot), C.other]], `${d.totalGB} GB`, 'drive')
    const byTool: Record<string, number[]> = {}
    d.items.forEach(i => { const b = (byTool[i.tool] ||= [0, 0, 0]); b[canClear(i) ? 0 : i.tier === 'Grey' ? 1 : 2] += i.sizeGB })
    const tools = Object.entries(byTool).sort((a, b) => b[1].reduce((x, y) => x + y) - a[1].reduce((x, y) => x + y)).slice(0, 12)
    const toolChart = bars('Space by tool', tools.map(([n, v]) => [n, v, ''] as [string, number[], string]), [['Can clear', C.green], ['Held back', C.grey], ['Protected', C.red]], n => `${f2(n)} GB`)
    const procs = d.aiProcesses
    const procChart = procs && procs.length ? bars('AI tools running now', [...procs].sort((a, b) => b.memoryGB - a.memoryGB).map(p => [p.name, [p.memoryGB], `${p.count} running`] as [string, number[], string]), [['Memory in use', C.blue]], n => `${f1(n)} GB`) : null

    const toggle = (i: Item) => () => update($, choice, cur => { const nx = { ...cur }; const v = canClear(i) ? 'clear' : 'check'; if (nx[i.id] === v) delete nx[i.id]; else nx[i.id] = v; return nx })
    const row = (i: Item) => {
      if (i.tier === 'Red') return <Text key={`r${i.id}`} dimColor>  Locked  #{i.id} {i.name}  {f2(i.sizeGB)} GB</Text>
      const ticked = Boolean(ch[i.id]), verb = canClear(i) ? 'Clear' : 'Check first'
      return (
        <Box key={`b${i.id}`} flexDirection="column">
          <Button key={`i${i.id}`} label={`${ticked ? '[x]' : '[ ]'} ${verb}  #${i.id} ${i.name}  ${f2(i.sizeGB)} GB  (${i.tier})`} onPress={toggle(i)} />
          <Text dimColor>      {i.cost}</Text>
        </Box>
      )
    }
    const status = await read($, sent)
    const refresh = async () => {
      await update($, sent, () => 'Asked Claude for a fresh scan. This pane updates when it is done.')
      await $.prompt.submit({ text: 'Ballast: scan again, read-only, and update the dashboard pane with fresh numbers (show_dashboard). Do not delete anything.', consent: 'Pressed "Refresh" in the Ballast pane' })
    }
    const send = async () => {
      const now = await read($, choice), dd = await read($, data)
      if (!dd || !Object.keys(now).length) return
      await update($, sent, () => 'Sent to Claude. Claude re-checks each item and asks you in the chat; this pane updates when it is done.')
      await $.prompt.submit({ text: message(dd, now), consent: 'Pressed "Send my choices" in the Ballast pane' })
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Box gap={1}><Text bold>Ballast  <Text dimColor>scan of {d.readAt}</Text></Text><Button key="refresh-top" label="Refresh" onPress={refresh} /></Box>
        {status ? <Text color="green">{status}</Text> : null}
        <Text>Free {f1(d.freeGB)} GB of {d.totalGB} GB{sel.length ? `, ${f1(proj)} GB after your ticks` : ''}. {target}</Text>
        <Svg source={svg(440, 190, dials)} alt={`Vitals: disk ${Math.round((used / d.totalGB) * 100)}% used${d.memory ? `, memory ${Math.round((d.memory.usedGB / d.memory.totalGB) * 100)}% in use` : ''}`} />
        <Svg source={disk} alt="Where your disk goes" />
        {procChart && <Svg source={procChart} alt="AI tools running now, memory by group" />}
        <Svg source={toolChart} alt="Space found by tool" />
        <Text bold>Can clear ({f1(clr)} GB)</Text>
        {d.items.filter(canClear).sort((a, b) => b.sizeGB - a.sizeGB).map(row)}
        <Text bold>Held back ({f1(held)} GB): tick to have Claude look closer, read-only</Text>
        {d.items.filter(i => i.tier === 'Grey').sort((a, b) => b.sizeGB - a.sizeGB).map(row)}
        {prot > 0 && <Text bold>Protected ({f1(prot)} GB), never offered</Text>}
        {d.items.filter(i => i.tier === 'Red').map(row)}
        <Box gap={1}>
          <Button key="send" variant="primary" label={sel.length || chk.length ? `Send my choices: ${sel.length} to clear (${f2(sum(sel))} GB)${chk.length ? `, ${chk.length} to check` : ''}` : 'Tick items above, then send them to Claude'} onPress={send} />
          <Button key="reset" label="Untick all" onPress={() => update($, choice, () => ({}))} />
          <Button key="refresh" label="Refresh (scan again)" onPress={refresh} />
        </Box>
        <Text dimColor>Nothing is deleted from this pane. Claude re-checks each item and asks you before deleting it.</Text>
      </Box>
    )
  })
}
