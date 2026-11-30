const ROUTE_NUMBER = /^(?:EX\s*)?[0-9A-Za-z]+(?:[-/][0-9A-Za-z]+)*$/

function cellsOf(line) {
  return line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim())
}

function readFare(value) {
  const token = String(value ?? '').trim()
  if (!token || token === '--' || token === '-' || token === '—') return null
  if (!/^\d+\.\d{2}$/.test(token)) return undefined
  const amount = Number(token)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 20000) return undefined
  return amount
}

function readRoute(chunk) {
  if (!Array.isArray(chunk) || chunk.length < 6) return null
  const routeNumber = chunk[0].replace(/\s+/g, '')
  const origin = chunk[1].replace(/\s+/g, ' ').trim()
  const destination = chunk[2].replace(/\s+/g, ' ').trim()
  if (!ROUTE_NUMBER.test(routeNumber)) return null
  if (origin.length < 2 || destination.length < 2) return null
  if (origin === destination) return null

  const fares = chunk.slice(3, 6).map(readFare)
  if (fares.some((fare) => fare === undefined)) return null
  if (fares.every((fare) => fare == null)) return null

  return {
    routeNumber,
    originPublished: origin,
    destinationPublished: destination,
    normalFareLkr: fares[0],
    semiLuxuryFareLkr: fares[1],
    luxuryFareLkr: fares[2],
  }
}

export function parseNtcFareMarkdown(text) {
  const records = []
  const rejected = []

  for (const line of String(text).split(/\r?\n/)) {
    if (!line.startsWith('|')) continue
    const cells = cellsOf(line)
    if (!cells.length || cells[0] === 'මාර්ග අංකය' || cells[0].startsWith('---')) continue
    if (cells.every((cell) => !cell || cell.startsWith('---'))) continue

    const chunks = []
    if (cells.length >= 6) chunks.push(cells.slice(0, 6))
    if (cells.length >= 12) chunks.push(cells.slice(6, 12))
    else if (cells.length > 6 && cells.slice(6).some(Boolean)) {
      rejected.push({ line, reason: 'The row does not split into complete 6-column fare records.' })
    }

    for (const chunk of chunks) {
      if (chunk.every((cell) => !cell)) continue
      const record = readRoute(chunk)
      if (!record) {
        rejected.push({ line: chunk.join(' | '), reason: 'Route number, places, or fares could not be validated.' })
        continue
      }
      records.push(record)
    }
  }

  return { records, rejected }
}
