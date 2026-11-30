import { Router } from 'express'
import { coverageReport, officialDatabase } from '../official/catalog.js'

export const officialRoutes = Router()

officialRoutes.get('/official/coverage', (_req, res) => {
  res.json({
    success: true,
    data: coverageReport(officialDatabase()),
  })
})
