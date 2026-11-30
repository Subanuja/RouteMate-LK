import { Router } from 'express'
import { getLiveBuses, getTrackingStatus, postLivePosition } from '../controllers/trackingController.js'

export const trackingRoutes = Router()

trackingRoutes.get('/tracking/status', getTrackingStatus)
trackingRoutes.get('/tracking/buses', getLiveBuses)
trackingRoutes.post('/tracking/positions', postLivePosition)
