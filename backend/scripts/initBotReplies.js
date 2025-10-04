import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import botReplyModel from '../models/botReplyModel.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load environment variables
dotenv.config({ path: __dirname + '/../.env' })

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ DB Connected')
  } catch (error) {
    console.log('❌ DB Connection Error:', error)
    process.exit(1)
  }
}

// Sample bot replies data
const sampleReplies = [
  {
    intent: 'greeting',
    keywords: ['xin chào', 'chào', 'hello', 'hi', 'hey'],
    replies: [
      'Xin chào! Tôi là chatbot hỗ trợ khách hàng. Bạn cần hỗ trợ gì hôm nay?',
      'Chào bạn! Tôi có thể giúp bạn tìm sản phẩm, kiểm tra đơn hàng hoặc giải đáp thắc mắc. Bạn cần gì?',
      'Hi! Chào mừng bạn đến với cửa hàng. Tôi sẵn sàng hỗ trợ bạn!'
    ],
    category: 'general',
    priority: 5,
    description: 'Chào hỏi khách hàng',
    examples: ['Xin chào', 'Hi', 'Hello']
  },
  {
    intent: 'shipping_info',
    keywords: ['ship', 'vận chuyển', 'giao hàng', 'phí ship', 'shipping'],
    replies: [
      'Phí vận chuyển của chúng tôi là 25.000đ toàn quốc. Miễn phí ship cho đơn hàng từ 500.000đ.',
      'Chúng tôi giao hàng toàn quốc với phí ship 25k. Đơn hàng trên 500k được miễn phí giao hàng.',
      'Thời gian giao hàng: 2-3 ngày tại nội thành, 3-7 ngày tại tỉnh. Phí ship: 25k (miễn phí từ 500k).'
    ],
    category: 'shipping',
    priority: 4,
    description: 'Thông tin về vận chuyển và phí ship',
    examples: ['Phí ship bao nhiêu?', 'Giao hàng mất bao lâu?', 'Có miễn phí ship không?']
  },
  {
    intent: 'payment_methods',
    keywords: ['thanh toán', 'payment', 'trả tiền', 'card', 'thẻ', 'cod'],
    replies: [
      'Chúng tôi hỗ trợ thanh toán qua: Thẻ tín dụng/ghi nợ, Chuyển khoản ngân hàng, và COD (thanh toán khi nhận hàng).',
      'Bạn có thể thanh toán bằng thẻ Visa/Mastercard, chuyển khoản, hoặc COD. Tất cả đều an toàn và bảo mật.',
      'Phương thức thanh toán: Thẻ ngân hàng, Chuyển khoản, COD. Chúng tôi chấp nhận Visa, Mastercard, và các ngân hàng Việt Nam.'
    ],
    category: 'payment',
    priority: 4,
    description: 'Thông tin về phương thức thanh toán',
    examples: ['Thanh toán như thế nào?', 'Có nhận COD không?', 'Dùng thẻ được không?']
  },
  {
    intent: 'order_status',
    keywords: ['đơn hàng', 'order', 'kiểm tra đơn', 'trạng thái', 'status'],
    replies: [
      'Để kiểm tra trạng thái đơn hàng, vui lòng cung cấp mã đơn hàng của bạn.',
      'Tôi có thể giúp bạn kiểm tra đơn hàng. Bạn có thể cho tôi mã đơn hàng không?',
      'Vui lòng cung cấp mã đơn hàng để tôi kiểm tra trạng thái cho bạn.'
    ],
    category: 'order',
    priority: 5,
    description: 'Kiểm tra trạng thái đơn hàng - sẽ xử lý special trong controller',
    examples: ['Kiểm tra đơn hàng', 'Đơn hàng của tôi như thế nào?', 'Order status']
  },
  {
    intent: 'product_search',
    keywords: ['sản phẩm', 'product', 'tìm kiếm', 'search', 'có bán', 'item'],
    replies: [
      'Tôi có thể giúp bạn tìm sản phẩm. Bạn đang tìm loại sản phẩm nào?',
      'Chúng tôi có rất nhiều sản phẩm đa dạng. Bạn có thể mô tả sản phẩm cần tìm không?',
      'Để tìm sản phẩm phù hợp, bạn có thể cho tôi biết tên hoặc mô tả sản phẩm không?'
    ],
    category: 'product',
    priority: 4,
    description: 'Tìm kiếm sản phẩm - sẽ xử lý special trong controller',
    examples: ['Tìm áo thun', 'Có bán giày không?', 'Sản phẩm mới']
  },
  {
    intent: 'return_policy',
    keywords: ['đổi trả', 'return', 'hoàn tiền', 'refund', 'bảo hành', 'warranty'],
    replies: [
      'Chính sách đổi trả: Trong vòng 7 ngày kể từ khi nhận hàng, sản phẩm còn nguyên vẹn, có hóa đơn.',
      'Bạn có thể đổi trả sản phẩm trong 7 ngày nếu sản phẩm lỗi hoặc không đúng mô tả. Vui lòng giữ nguyên bao bì.',
      'Chúng tôi hỗ trợ đổi trả miễn phí trong 7 ngày đầu. Sản phẩm phải còn mới, chưa sử dụng và có đầy đủ phụ kiện.'
    ],
    category: 'support',
    priority: 3,
    description: 'Chính sách đổi trả và bảo hành',
    examples: ['Làm sao để đổi hàng?', 'Chính sách hoàn tiền?', 'Bảo hành bao lâu?']
  },
  {
    intent: 'contact_info',
    keywords: ['liên hệ', 'contact', 'số điện thoại', 'email', 'địa chỉ', 'phone'],
    replies: [
      'Thông tin liên hệ:\n📞 Hotline: 1900-xxxx\n📧 Email: support@shop.com\n🏢 Địa chỉ: 123 Đường ABC, Quận XYZ, TP.HCM',
      'Bạn có thể liên hệ với chúng tôi qua:\n- Hotline: 1900-xxxx (8h-22h)\n- Email: support@shop.com\n- Hoặc chat trực tiếp tại đây!',
      'Để được hỗ trợ nhanh nhất:\n📞 Gọi: 1900-xxxx\n📧 Email: support@shop.com\n💬 Chat ngay tại đây!'
    ],
    category: 'general',
    priority: 3,
    description: 'Thông tin liên hệ của cửa hàng',
    examples: ['Số điện thoại shop?', 'Địa chỉ cửa hàng', 'Liên hệ như thế nào?']
  },
  {
    intent: 'business_hours',
    keywords: ['giờ làm việc', 'mở cửa', 'đóng cửa', 'hours', 'time'],
    replies: [
      'Giờ làm việc của chúng tôi:\n🕐 Thứ 2 - Thứ 6: 8:00 - 22:00\n🕐 Thứ 7 - Chủ nhật: 9:00 - 21:00',
      'Chúng tôi phục vụ:\n- Các ngày trong tuần: 8h - 22h\n- Cuối tuần: 9h - 21h\n- Chatbot 24/7!',
      'Thời gian hoạt động:\n📅 T2-T6: 8:00-22:00\n📅 T7-CN: 9:00-21:00\n🤖 Chatbot luôn sẵn sàng!'
    ],
    category: 'general',
    priority: 2,
    description: 'Giờ làm việc của cửa hàng',
    examples: ['Mấy giờ mở cửa?', 'Làm việc đến mấy giờ?', 'Chủ nhật có mở không?']
  },
  {
    intent: 'promotion',
    keywords: ['khuyến mãi', 'promotion', 'giảm giá', 'sale', 'ưu đãi', 'coupon', 'voucher'],
    replies: [
      'Hiện tại chúng tôi có các khuyến mãi:\n🎉 Giảm 10% cho đơn hàng đầu tiên\n🎉 Mua 2 tặng 1 cho một số sản phẩm\n🎉 Miễn phí ship đơn từ 500k',
      'Ưu đãi đặc biệt:\n💥 NEW10: Giảm 10% cho khách mới\n💥 SHIP0: Miễn phí ship\n💥 SALE50: Giảm 50k cho đơn từ 1tr',
      'Khuyến mãi HOT:\n🔥 Flash Sale cuối tuần giảm đến 50%\n🔥 Tích điểm đổi quà\n🔥 Sinh nhật shop - ưu đãi lớn!'
    ],
    category: 'general',
    priority: 4,
    description: 'Thông tin khuyến mãi và ưu đãi',
    examples: ['Có khuyến mãi gì không?', 'Mã giảm giá', 'Sale gì vậy?']
  },
  {
    intent: 'human_support',
    keywords: ['nhân viên', 'human', 'admin', 'tư vấn', 'hỗ trợ'],
    replies: [
      'Tôi sẽ kết nối bạn với nhân viên tư vấn. Vui lòng chờ trong giây lát...',
      'Để được hỗ trợ tốt nhất, tôi sẽ chuyển bạn đến nhân viên chăm sóc khách hàng.',
      'Nhân viên sẽ hỗ trợ bạn ngay. Trong lúc chờ, bạn có thể mô tả vấn đề cần giải quyết.'
    ],
    category: 'support',
    priority: 5,
    description: 'Chuyển đến nhân viên hỗ trợ',
    examples: ['Tôi muốn nói chuyện với nhân viên', 'Kết nối với admin', 'Cần tư vấn']
  }
]

const initializeBotReplies = async () => {
  try {
    await connectDB()
    
    // Xóa dữ liệu cũ nếu có
    await botReplyModel.deleteMany({})
    console.log('🗑️ Cleared existing bot replies')
    
    // Thêm dữ liệu mới
    const createdReplies = await botReplyModel.insertMany(sampleReplies)
    console.log(`✅ Created ${createdReplies.length} bot replies`)
    
    // In danh sách đã tạo
    createdReplies.forEach(reply => {
      console.log(`📝 ${reply.intent} (${reply.category}) - ${reply.keywords.length} keywords`)
    })
    
    console.log('\n🎉 Bot replies initialization completed!')
    process.exit(0)
    
  } catch (error) {
    console.error('❌ Error initializing bot replies:', error)
    process.exit(1)
  }
}

// Chạy script
initializeBotReplies()
