import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { chatRoutes } from './routes/chatRoutes.js'
import { reportRoutes } from './routes/reportRoutes.js'
import { transportRoutes } from './routes/transportRoutes.js'
import { prepareReportDatabase } from './services/reportDatabase.js'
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

app.use(cors({ origin: clientOrigin }))
app.use(async (_req, _res, next) => {
  await databaseReady
  next()
})
app.use(express.json({ limit: '32kb' }))
app.use('/api', transportRoutes)
app.use('/api', reportRoutes)
app.use('/api', chatRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

// Vercel runs this file as a serverless app. Local development still listens on a port.
export default app

if (!process.env.VERCEL) {
  databaseReady.finally(() => {
    app.listen(port, () => {
      console.log(`RouteMate LK backend is running on http://localhost:${port}`)
      console.log(
        `Loaded demonstration transport data: ${transportData.stopCount} stops, ${transportData.serviceCount} services.`,
      )
    })
  })
}
