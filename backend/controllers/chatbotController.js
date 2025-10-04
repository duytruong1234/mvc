import conversationModel from '../models/conversationModel.js'
import botReplyModel from '../models/botReplyModel.js'
import userModel from '../models/userModel.js'
import orderModel from '../models/orderModel.js'
import productModel from '../models/productModel.js'
import { v4 as uuidv4 } from 'uuid'

// Utility để normalize text (tối ưu cho tiếng Việt)
const normalizeText = (text) => {
  // Từ điển chuyển đổi từ viết tắt và lái văn
  const slangDict = {
    'ko': 'không',
    'k': 'không', 
    'ok': 'được',
    'dc': 'được',
    'đc': 'được',
    'vs': 'với',
    'vs': 'và',
    'vì': 'vì',
    'tks': 'cảm ơn',
    'thanks': 'cảm ơn',
    'tk': 'cảm ơn',
    'cx': 'cũng',
    'j': 'gì',
    'gì': 'gì',
    'sp': 'sản phẩm',
    'đh': 'đơn hàng',
    'gh': 'giao hàng',
    'tt': 'thanh toán',
    'ck': 'chuyển khoản',
    'cod': 'cod',
    'ship': 'giao hàng',
    'free ship': 'miễn phí vận chuyển',
    'sdt': 'số điện thoại',
    'dt': 'điện thoại',
    'dc': 'địa chỉ',
    'add': 'địa chỉ',
    'info': 'thông tin',
    'khg': 'không',
    'kg': 'không',
    'hok': 'không',
    'hong': 'không',
    'r': 'rồi',
    'òi': 'rồi',
    'oy': 'rồi',
    'oki': 'ok',
    'okela': 'ok',
    'okie': 'ok',
    'uk': 'ừ',
    'uh': 'ừ',
    'uhm': 'ừ',
    'á': 'ạ',
    'ạk': 'ạ',
    'zị': 'gì',
    'z': 'gì',
    'sz': 'sao',
    'lm': 'làm',
    'lmj': 'làm gì',
    'nc': 'nói chuyện',
    'nch': 'nói chuyện',
    'nyc': 'như vậy',
    'nv': 'nhân viên',
    'ad': 'admin',
    'adm': 'admin',
    'rep': 'trả lời',
    'reply': 'trả lời',
    'fb': 'facebook',
    'zalo': 'zalo',
    'call': 'gọi',
    'gọi': 'gọi điện',
    'liên hệ': 'liên hệ',
    'lh': 'liên hệ',
    'cmt': 'comment',
    'inbox': 'tin nhắn',
    'ib': 'tin nhắn',
    'mess': 'tin nhắn',
    'msg': 'tin nhắn'
  };

  let normalized = text.toLowerCase().trim();
  
  // Thay thế các từ viết tắt
  Object.keys(slangDict).forEach(slang => {
    const regex = new RegExp(`\\b${slang}\\b`, 'gi');
    normalized = normalized.replace(regex, slangDict[slang]);
  });
  
  return normalized
    // Chỉ loại bỏ các ký tự không cần thiết, giữ lại dấu tiếng Việt
    .replace(/[^\w\sàáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/gi, '')
    .replace(/\s+/g, ' '); // Replace multiple spaces with single space
}

// Utility để tính độ tương đồng giữa 2 chuỗi
const calculateSimilarity = (str1, str2) => {
  // Exact match
  if (str1 === str2) return 100
  
  // Substring match
  if (str1.includes(str2) || str2.includes(str1)) return 80
  
  // Word overlap match
  const words1 = str1.split(' ')
  const words2 = str2.split(' ')
  const commonWords = words1.filter(word => words2.includes(word))
  const overlapRatio = commonWords.length / Math.max(words1.length, words2.length)
  
  return Math.round(overlapRatio * 60)
}

// Tìm intent phù hợp nhất từ message (cải thiện)
const findMatchingIntent = async (message) => {
  const normalizedMessage = normalizeText(message)
  const allReplies = await botReplyModel.find({ isActive: true }).sort({ priority: -1 })
  
  let bestMatch = null
  let maxScore = 0
  
  for (const reply of allReplies) {
    let totalScore = 0
    let matchCount = 0
    
    for (const keyword of reply.keywords) {
      const normalizedKeyword = normalizeText(keyword)
      const similarity = calculateSimilarity(normalizedMessage, normalizedKeyword)
      
      // Nếu độ tương đồng >= 60% thì coi là match
      if (similarity >= 60) {
        matchCount++
        totalScore += similarity
      }
      
      // Bonus cho exact keyword match
      if (normalizedMessage.includes(normalizedKeyword)) {
        totalScore += 20
        matchCount++
      }
    }
    
    // Tính điểm cuối cùng dựa trên số keywords match và priority
    if (matchCount > 0) {
      const finalScore = (totalScore / reply.keywords.length) + (reply.priority * 5) + (matchCount * 10)
      
      if (finalScore > maxScore) {
        maxScore = finalScore
        bestMatch = reply
      }
    }
  }
  
  // Chỉ trả về kết quả nếu đạt ngưỡng tối thiểu
  return maxScore >= 50 ? bestMatch : null
}

// Xử lý special intents (order status, product info, etc.)
const handleSpecialIntent = async (intent, message, conversation) => {
  try {
    switch (intent) {
      case 'order_status':
        // Tìm order ID trong message
        const orderIdMatch = message.match(/\b[a-f\d]{24}\b/i) // MongoDB ObjectId pattern
        if (orderIdMatch) {
          const orderId = orderIdMatch[0]
          const order = await orderModel.findById(orderId).populate('items.productId')
          
          if (order) {
            return `Đơn hàng #${orderId} của bạn hiện tại có trạng thái: **${order.status}**. 
                   Tổng giá trị: ${order.amount.toLocaleString()}đ. 
                   ${order.status === 'delivered' ? 'Cảm ơn bạn đã mua hàng!' : 'Chúng tôi sẽ cập nhật sớm nhất!'}`
          } else {
            return 'Không tìm thấy đơn hàng với mã này. Vui lòng kiểm tra lại mã đơn hàng.'
          }
        }
        return 'Vui lòng cung cấp mã đơn hàng để tôi kiểm tra trạng thái cho bạn.'
        
      case 'product_search':
        // Tìm product trong message
        const productKeywords = message.split(' ').filter(word => word.length > 2)
        const products = await productModel.find({
          $or: [
            { name: { $regex: productKeywords.join('|'), $options: 'i' } },
            { description: { $regex: productKeywords.join('|'), $options: 'i' } },
            { category: { $regex: productKeywords.join('|'), $options: 'i' } }
          ]
        }).limit(3)
        
        if (products.length > 0) {
          let response = 'Tôi tìm thấy những sản phẩm này cho bạn:\n\n'
          products.forEach(product => {
            response += `🛍️ **${product.name}**\n`
            response += `💰 Giá: ${product.price.toLocaleString()}đ\n`
            response += `📦 Còn hàng: ${product.stock > 0 ? 'Có' : 'Hết hàng'}\n\n`
          })
          return response
        }
        return 'Không tìm thấy sản phẩm phù hợp. Bạn có thể mô tả rõ hơn sản phẩm cần tìm không?'
        
      default:
        return null
    }
  } catch (error) {
    console.error('Error in handleSpecialIntent:', error)
    return null
  }
}

// API: Gửi tin nhắn cho chatbot
const sendMessage = async (req, res) => {
  try {
    const { message, sessionId, userId, customerInfo } = req.body
    
    if (!message || !sessionId) {
      return res.json({ success: false, message: 'Thiếu thông tin tin nhắn hoặc session' })
    }
    
    // Tìm hoặc tạo conversation
    let conversation = await conversationModel.findOne({ sessionId })
    
    if (!conversation) {
      conversation = new conversationModel({
        sessionId,
        userId: userId || null,
        customerInfo: customerInfo || {},
        messages: []
      })
    }
    
    // Thêm tin nhắn của user
    conversation.messages.push({
      sender: 'user',
      message,
      timestamp: new Date()
    })
    
    // Tìm intent phù hợp
    const matchedIntent = await findMatchingIntent(message)
    let botReply = 'Xin lỗi, tôi chưa hiểu câu hỏi của bạn. Bạn có muốn gặp nhân viên hỗ trợ không?'
    
    if (matchedIntent) {
      // Thử xử lý special intent trước
      const specialReply = await handleSpecialIntent(matchedIntent.intent, message, conversation)
      
      if (specialReply) {
        botReply = specialReply
      } else {
        // Sử dụng reply ngẫu nhiên từ list replies
        const randomIndex = Math.floor(Math.random() * matchedIntent.replies.length)
        botReply = matchedIntent.replies[randomIndex]
      }
    } else {
      // Nếu không match được, đề xuất chuyển sang admin
      conversation.status = 'waiting_for_admin'
    }
    
    // Thêm reply của bot
    conversation.messages.push({
      sender: 'bot',
      message: botReply,
      timestamp: new Date()
    })
    
    conversation.lastActivity = new Date()
    await conversation.save()
    
    // Emit socket event để real-time
    const io = req.app.get('io')
    if (io) {
      io.to(`conversation_${sessionId}`).emit('new_message', {
        sender: 'bot',
        message: botReply,
        timestamp: new Date()
      })
    }
    
    res.json({
      success: true,
      reply: botReply,
      conversationId: conversation._id,
      intent: matchedIntent?.intent || 'unknown'
    })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Lấy lịch sử conversation
const getConversation = async (req, res) => {
  try {
    const { sessionId } = req.params
    
    const conversation = await conversationModel
      .findOne({ sessionId })
      .populate('userId', 'name email')
      .populate('assignedAdmin', 'name email')
    
    if (!conversation) {
      return res.json({ success: false, message: 'Không tìm thấy cuộc hội thoại' })
    }
    
    res.json({ success: true, conversation })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Tạo session ID mới
const createSession = async (req, res) => {
  try {
    const sessionId = uuidv4()
    
    res.json({
      success: true,
      sessionId,
      message: 'Xin chào! Tôi là chatbot hỗ trợ. Bạn cần hỗ trợ gì hôm nay?'
    })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Admin - Lấy danh sách conversations
const getConversations = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query
    
    const filter = {}
    if (status) filter.status = status
    
    const conversations = await conversationModel
      .find(filter)
      .populate('userId', 'name email')
      .populate('assignedAdmin', 'name email')
      .sort({ lastActivity: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
    
    const total = await conversationModel.countDocuments(filter)
    
    res.json({
      success: true,
      conversations,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        hasNext: page * limit < total
      }
    })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Admin - Gửi tin nhắn
const adminSendMessage = async (req, res) => {
  try {
    const { conversationId, message, adminId } = req.body
    
    const conversation = await conversationModel.findById(conversationId)
    if (!conversation) {
      return res.json({ success: false, message: 'Không tìm thấy cuộc hội thoại' })
    }
    
    conversation.messages.push({
      sender: 'admin',
      message,
      timestamp: new Date()
    })
    
    conversation.assignedAdmin = adminId
    conversation.status = 'active'
    conversation.lastActivity = new Date()
    
    await conversation.save()
    
    // Emit socket event
    const io = req.app.get('io')
    if (io) {
      io.to(`conversation_${conversation.sessionId}`).emit('new_message', {
        sender: 'admin',
        message,
        timestamp: new Date()
      })
    }
    
    res.json({ success: true, message: 'Đã gửi tin nhắn' })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// API: Admin - Cập nhật trạng thái conversation
const updateConversationStatus = async (req, res) => {
  try {
    const { conversationId, status } = req.body
    
    await conversationModel.findByIdAndUpdate(conversationId, {
      status,
      lastActivity: new Date()
    })
    
    res.json({ success: true, message: 'Đã cập nhật trạng thái' })
    
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

export {
  sendMessage,
  getConversation,
  createSession,
  getConversations,
  adminSendMessage,
  updateConversationStatus
}
