import { Router } from 'express'
import {
  getSchedules,
  getServices,
  getStops,
  searchJourneyOptions,
} from '../controllers/transportController.js'

export const transportRoutes = Router()

transportRoutes.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'RouteMate LK backend is running',
  })
})

transportRoutes.get('/stops', getStops)
transportRoutes.get('/services', getServices)
transportRoutes.get('/schedules', getSchedules)
transportRoutes.post('/journeys/search', searchJourneyOptions)
