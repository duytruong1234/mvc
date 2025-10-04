import mongoose from 'mongoose'

const botReplySchema = new mongoose.Schema({
  intent: {
    type: String,
    required: true,
    unique: true
  },
  keywords: [{
    type: String,
    required: true
  }],
  replies: [{
    type: String,
    required: true
  }],
  category: {
    type: String,
    enum: ['general', 'product', 'order', 'shipping', 'payment', 'support', 'safety', 'consultation', 'pricing', 'maintenance'],
    default: 'general'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 1 // Thứ tự ưu tiên khi match keywords
  },
  description: String, // Mô tả cho admin hiểu intent này dùng để làm gì
  examples: [String], // Ví dụ câu hỏi từ user
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  }
}, {
  timestamps: true
})

// Index để search nhanh
botReplySchema.index({ intent: 1 })
botReplySchema.index({ keywords: 1 })
botReplySchema.index({ category: 1 })
botReplySchema.index({ isActive: 1 })

const botReplyModel = mongoose.model('botReply', botReplySchema)

export default botReplyModel
