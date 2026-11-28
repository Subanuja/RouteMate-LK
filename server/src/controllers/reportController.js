/**
 * Passenger report API.
 * Every saved report stays pending review. There is no admin verification yet.
 */

import { activeReportStore } from '../services/reportDatabase.js'
import { REPORT_TYPES, validateReportSubmission } from '../services/reportValidation.js'

const MODES = new Set(['bus', 'train'])
const TYPES = new Set(REPORT_TYPES)

function fail(res, statusCode, errors) {
  return res.status(statusCode).json({
    success: false,
    message: errors[0],
    errors,
  })
}

function publicReport(report) {
  return {
    id: report.id,
    transportMode: report.transportMode,
    reportType: report.reportType,
    serviceId: report.serviceId,
    stopId: report.stopId,
    description: report.description,
    reportedAt: report.reportedAt,
    status: report.status,
    source: report.source,
  }
}

export function createReportHandlers(store = activeReportStore) {
  return {
    async postReport(req, res) {
      const validation = validateReportSubmission(req.body)
      if (!validation.ok) return fail(res, 400, validation.errors)

      try {
        const saved = await store.add(validation.value)
        return res.status(201).json({
          success: true,
          message: 'Report submitted successfully. It is pending review.',
          data: {
            id: saved.id,
            status: saved.status,
            reportedAt: saved.reportedAt,
            source: saved.source,
          },
        })
      } catch (error) {
        console.error('Passenger report could not be saved.')
        return fail(res, 500, ['The report could not be saved. Please try again.'])
      }
    },

    async getReports(req, res) {
      const transportMode = typeof req.query.transportMode === 'string' ? req.query.transportMode : ''
      const reportType = typeof req.query.reportType === 'string' ? req.query.reportType : ''
      const stopId = typeof req.query.stopId === 'string' ? req.query.stopId.trim() : ''
      const serviceId = typeof req.query.serviceId === 'string' ? req.query.serviceId.trim() : ''

      if (transportMode && !MODES.has(transportMode)) {
        return fail(res, 400, ['Transport mode must be bus or train.'])
      }
      if (reportType && !TYPES.has(reportType)) {
        return fail(res, 400, ['That report type is not recognised.'])
      }

      try {
        const reports = await store.readAll()
        const filtered = reports
          .filter((report) => !transportMode || report.transportMode === transportMode)
          .filter((report) => !reportType || report.reportType === reportType)
          .filter((report) => !stopId || report.stopId === stopId)
          .filter((report) => !serviceId || report.serviceId === serviceId)
          .sort((left, right) => right.reportedAt.localeCompare(left.reportedAt))

        return res.json({
          success: true,
          message: 'Passenger reports retrieved successfully',
          data: filtered.map(publicReport),
          meta: {
            disclaimer:
              'Passenger reports are community-submitted information and may not be independently verified.',
          },
        })
      } catch (error) {
        console.error('Passenger reports could not be read.')
        return fail(res, 500, ['Passenger reports could not be loaded.'])
      }
    },
  }
}

const handlers = createReportHandlers()

export const postReport = handlers.postReport
export const getReports = handlers.getReports
