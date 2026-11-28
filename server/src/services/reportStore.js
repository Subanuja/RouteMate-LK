/**
 * Local JSON storage for passenger reports.
 * This is only suitable for the hackathon prototype. It is not a production
 * database and it is not safe for many people writing at the same time.
 */

import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const storageDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../storage',
)

export const DEFAULT_REPORTS_PATH = path.join(storageDirectory, 'reports.json')

function isStoredReport(value) {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    (value.transportMode === 'bus' || value.transportMode === 'train') &&
    typeof value.reportType === 'string' &&
    typeof value.reportedAt === 'string' &&
    value.status === 'PENDING_REVIEW' &&
    value.source === 'PASSENGER_SUBMITTED'
  )
}

async function replaceFile(temporaryPath, filePath) {
  try {
    await rename(temporaryPath, filePath)
  } catch (error) {
    if (error?.code !== 'EPERM' && error?.code !== 'EEXIST') throw error
    await unlink(filePath).catch(() => {})
    await rename(temporaryPath, filePath)
  }
}

export function createReportStore(filePath = DEFAULT_REPORTS_PATH) {
  async function writeAll(reports) {
    await mkdir(path.dirname(filePath), { recursive: true })
    const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.tmp`
    await writeFile(temporaryPath, `${JSON.stringify(reports, null, 2)}\n`, 'utf8')
    await replaceFile(temporaryPath, filePath)
  }

  async function readAll() {
    let text
    try {
      text = await readFile(filePath, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') {
        await writeAll([])
        return []
      }
      throw error
    }

    try {
      const parsed = JSON.parse(text)
      if (!Array.isArray(parsed)) return []
      return parsed.filter(isStoredReport)
    } catch {
      return []
    }
  }

  async function add(fields) {
    const report = {
      id: randomUUID(),
      transportMode: fields.transportMode,
      reportType: fields.reportType,
      serviceId: fields.serviceId,
      stopId: fields.stopId,
      description: fields.description,
      reportedAt: new Date().toISOString(),
      status: 'PENDING_REVIEW',
      source: 'PASSENGER_SUBMITTED',
    }
    const current = await readAll()
    await writeAll([report, ...current])
    return report
  }

  return { readAll, add, filePath }
}

export const reportStore = createReportStore()
