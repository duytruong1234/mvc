import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  sender: { 
    type: String, 
    enum: ['user', 'bot', 'admin'], 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'file'],
    default: 'text'
  }
})

const conversationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'user',
    default: null // Cho phép anonymous users
  },
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  messages: [messageSchema],
  status: {
    type: String,
    enum: ['active', 'closed', 'waiting_for_admin'],
    default: 'active'
  },
  assignedAdmin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    default: null
  },
  customerInfo: {
    name: String,
    email: String,
    phone: String
  },
  tags: [String], // để categorize conversations
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

// Index để tìm kiếm nhanh
conversationSchema.index({ sessionId: 1 })
conversationSchema.index({ userId: 1 })
conversationSchema.index({ status: 1 })
conversationSchema.index({ lastActivity: -1 })

const conversationModel = mongoose.model('conversation', conversationSchema)

export default conversationModel
