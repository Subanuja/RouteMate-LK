import fs from 'node:fs'
import path from 'node:path'
import { importTabularRecords, officialDatabase } from './catalog.js'

function readCsv(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim())
  if (!lines.length) return []
  const headers = splitCsv(lines[0]).map((header) => header.trim())
  return lines.slice(1).map((line) => {
    const cells = splitCsv(line)
    return Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? '']))
  })
}

function splitCsv(line) {
  const cells = []
  let current = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"'
        index += 1
      } else {
        quoted = !quoted
      }
    } else if (char === ',' && !quoted) {
      cells.push(current)
      current = ''
    } else {
      current += char
    }
  }
  cells.push(current)
  return cells
}

async function readTable(file) {
  const extension = path.extname(file).toLowerCase()
  if (extension === '.json') {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    return Array.isArray(parsed) ? parsed : parsed.records || parsed.schedules || []
  }
  if (extension === '.csv') return readCsv(fs.readFileSync(file, 'utf8'))
  if (extension === '.xlsx' || extension === '.xls') {
    const { Workbook } = await import('exceljs')
    const workbook = new Workbook()
    await workbook.xlsx.readFile(file)
    const sheet = workbook.worksheets[0]
    const headers = []
    const rows = []
    sheet.eachRow((row, rowNumber) => {
      const values = row.values.slice(1).map((value) => (value == null ? '' : String(value)))
      if (rowNumber === 1) {
        headers.push(...values)
        return
      }
      rows.push(Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])))
    })
    return rows
  }
  throw new Error('Use a .csv, .json, or .xlsx file.')
}

const fileFlag = process.argv.indexOf('--file')
if (fileFlag === -1) {
  console.error('Usage: node src/official/importCli.js --file routes.csv --source-url https://example.gov/timetable.csv --publisher "National Transport Commission"')
  process.exit(1)
}

const file = path.resolve(process.argv[fileFlag + 1])
const sourceUrl = process.argv[process.argv.indexOf('--source-url') + 1]
const publisher = process.argv[process.argv.indexOf('--publisher') + 1] || 'Official import'
const rows = await readTable(file)
const result = importTabularRecords(officialDatabase(), rows, {
  id: `import-${path.basename(file).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  publisher,
  title: path.basename(file),
  url: sourceUrl,
  retrievedOn: new Date().toISOString().slice(0, 10),
  notes: 'Imported from a local CSV, JSON, or Excel file. Empty timetable fields were not filled in.',
})
console.log(JSON.stringify(result, null, 2))
