import http from 'node:http'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { Server } from 'socket.io'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { setTrackingBroadcaster } from './realtime/trackingHub.js'
import { chatRoutes } from './routes/chatRoutes.js'
import { reportRoutes } from './routes/reportRoutes.js'
import { trackingRoutes } from './routes/trackingRoutes.js'
import { transportRoutes } from './routes/transportRoutes.js'
import { officialRoutes } from './routes/officialRoutes.js'
import { prepareOfficialDatabase } from './official/catalog.js'
import { prepareReportDatabase } from './services/reportDatabase.js'
import { prepareTrackingDatabase } from './services/trackingDatabase.js'
import { validateTransportData } from './validators/transportDataValidator.js'

dotenv.config()

const transportData = validateTransportData()
if (!transportData.ok) {
  console.error('Invalid demonstration transport data:')
  for (const error of transportData.errors) {
    console.error(`- ${error}`)
  }
  throw new Error('Demonstration transport data failed validation.')
}

const app = express()
const port = process.env.PORT || 5000
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const databaseReady = prepareReportDatabase()
const trackingReady = prepareTrackingDatabase()
const officialReady = prepareOfficialDatabase()

app.use(cors({ origin: clientOrigin }))
app.use(async (_req, _res, next) => {
  await databaseReady
  await trackingReady
  await officialReady
  next()
})
app.use(express.json({ limit: '32kb' }))
app.use('/api', transportRoutes)
app.use('/api', officialRoutes)
app.use('/api', reportRoutes)
app.use('/api', chatRoutes)
app.use('/api', trackingRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

// Vercel runs this file as a serverless app. Local development still listens on a port.
export default app

if (!process.env.VERCEL) {
  const server = http.createServer(app)
  const io = new Server(server, { cors: { origin: clientOrigin } })

  io.on('connection', (socket) => {
    socket.on('tracking:subscribe', (routeNumber) => {
      const room =
        typeof routeNumber === 'string' && routeNumber.trim()
          ? `route:${routeNumber.trim().slice(0, 20)}`
          : ''
      if (room) socket.join(room)
    })
  })

  setTrackingBroadcaster((bus) => {
    io.to(`route:${bus.routeNumber}`).emit('tracking:positions', { buses: [bus] })
  })

  Promise.all([databaseReady, trackingReady]).finally(() => {
    server.listen(port, () => {
      console.log(`RouteMate LK backend is running on http://localhost:${port}`)
      console.log(
        `Loaded demonstration transport data: ${transportData.stopCount} stops, ${transportData.serviceCount} services.`,
      )
    })
  })
}
