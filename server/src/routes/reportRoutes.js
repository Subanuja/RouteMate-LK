import { Router } from 'express'
import { getReports, postReport } from '../controllers/reportController.js'

export const reportRoutes = Router()

reportRoutes.get('/reports', getReports)
reportRoutes.post('/reports', postReport)
