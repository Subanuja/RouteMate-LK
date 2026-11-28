import { Router } from 'express'
import { postChat } from '../controllers/chatController.js'
import { chatRateLimit } from '../middleware/chatRateLimit.js'

export const chatRoutes = Router()

chatRoutes.post('/chat', chatRateLimit, postChat)
