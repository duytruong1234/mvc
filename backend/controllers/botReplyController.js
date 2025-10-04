import botReplyModel from '../models/botReplyModel.js'

// API: Lấy tất cả bot replies
const getBotReplies = async (req, res) => {
  try {
    const { category, isActive } = req.query
    
    const filter = {}
    if (category) filter.category = category
    if (isActive !== undefined) filter.isActive = isActive === 'true'
    
    const replies = await botReplyModel
      .find(filter)
      .populate('createdBy', 'name email')
      .sort({ priority: -1, createdAt: -1 })
    
    res.json({ success: true, replies })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Tạo bot reply mới
const createBotReply = async (req, res) => {
  try {
    const { intent, keywords, replies, category, description, examples, priority } = req.body
    
    if (!intent || !keywords || !replies) {
      return res.json({ success: false, message: 'Thiếu thông tin bắt buộc' })
    }
    
    // Kiểm tra intent đã tồn tại chưa
    const existingReply = await botReplyModel.findOne({ intent })
    if (existingReply) {
      return res.json({ success: false, message: 'Intent đã tồn tại' })
    }
    
    const newReply = new botReplyModel({
      intent,
      keywords: Array.isArray(keywords) ? keywords : [keywords],
      replies: Array.isArray(replies) ? replies : [replies],
      category: category || 'general',
      description,
      examples: Array.isArray(examples) ? examples : (examples ? [examples] : []),
      priority: priority || 1,
      createdBy: req.userId
    })
    
    await newReply.save()
    
    res.json({ success: true, message: 'Đã tạo bot reply mới', reply: newReply })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Cập nhật bot reply
const updateBotReply = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body
    
    const reply = await botReplyModel.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true }
    ).populate('createdBy', 'name email')
    
    if (!reply) {
      return res.json({ success: false, message: 'Không tìm thấy bot reply' })
    }
    
    res.json({ success: true, message: 'Đã cập nhật bot reply', reply })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Xóa bot reply
const deleteBotReply = async (req, res) => {
  try {
    const { id } = req.params
    
    const reply = await botReplyModel.findByIdAndDelete(id)
    
    if (!reply) {
      return res.json({ success: false, message: 'Không tìm thấy bot reply' })
    }
    
    res.json({ success: true, message: 'Đã xóa bot reply' })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Test bot reply với message
const testBotReply = async (req, res) => {
  try {
    const { message } = req.body
    
    if (!message) {
      return res.json({ success: false, message: 'Thiếu tin nhắn test' })
    }
    
    const normalizedMessage = message.toLowerCase().trim()
    const allReplies = await botReplyModel.find({ isActive: true })
    
    const matches = []
    
    for (const reply of allReplies) {
      let matchCount = 0
      const matchedKeywords = []
      
      for (const keyword of reply.keywords) {
        if (normalizedMessage.includes(keyword.toLowerCase())) {
          matchCount++
          matchedKeywords.push(keyword)
        }
      }
      
      if (matchCount > 0) {
        matches.push({
          intent: reply.intent,
          category: reply.category,
          matchCount,
          matchedKeywords,
          priority: reply.priority,
          sampleReply: reply.replies[0]
        })
      }
    }
    
    // Sort by match count và priority
    matches.sort((a, b) => {
      if (a.matchCount !== b.matchCount) {
        return b.matchCount - a.matchCount
      }
      return b.priority - a.priority
    })
    
    res.json({
      success: true,
      message: `Tìm thấy ${matches.length} intent phù hợp`,
      bestMatch: matches[0] || null,
      allMatches: matches
    })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Bulk import bot replies
const bulkImportReplies = async (req, res) => {
  try {
    const { replies } = req.body
    
    if (!Array.isArray(replies)) {
      return res.json({ success: false, message: 'Data phải là array' })
    }
    
    const results = {
      success: 0,
      failed: 0,
      errors: []
    }
    
    for (const reply of replies) {
      try {
        // Kiểm tra intent đã tồn tại chưa
        const existing = await botReplyModel.findOne({ intent: reply.intent })
        if (existing) {
          results.failed++
          results.errors.push(`Intent "${reply.intent}" đã tồn tại`)
          continue
        }
        
        const newReply = new botReplyModel({
          ...reply,
          createdBy: req.userId
        })
        
        await newReply.save()
        results.success++
        
      } catch (error) {
        results.failed++
        results.errors.push(`Lỗi tạo intent "${reply.intent}": ${error.message}`)
      }
    }
    
    res.json({
      success: true,
      message: `Import hoàn thành: ${results.success} thành công, ${results.failed} thất bại`,
      results
    })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

export {
  getBotReplies,
  createBotReply,
  updateBotReply,
  deleteBotReply,
  testBotReply,
  bulkImportReplies
}
