import mongoose from 'mongoose';
import dotenv from 'dotenv';
import botReplyModel from './models/botReplyModel.js';

dotenv.config();

// Dữ liệu bổ sung cho chatbot thông minh hơn
const additionalBotReplies = [
  {
    intent: 'common_questions',
    keywords: ['gì', 'sao', 'tại sao', 'why', 'how', 'làm sao', 'thế nào', 'như thế nào', 'có phải', 'có đúng'],
    replies: [
      'Tôi sẽ cố gắng trả lời câu hỏi của bạn. Bạn có thể hỏi cụ thể hơn được không?',
      'Để tôi giúp bạn tốt hơn, bạn có thể mô tả rõ hơn vấn đề bạn gặp phải không?',
      'Tôi có thể hỗ trợ bạn về sản phẩm, đơn hàng, thanh toán và giao hàng. Bạn cần hỗ trợ gì?'
    ],
    category: 'general',
    priority: 3,
    description: 'Xử lý các câu hỏi chung chung',
    examples: ['Sao thế?', 'Tại sao lại vậy?', 'Làm sao để...?']
  },
  {
    intent: 'pricing_inquiry',
    keywords: ['giá', 'price', 'cost', 'tiền', 'bao nhiêu', 'giá cả', 'chi phí', 'rẻ', 'đắt', 'mắc'],
    replies: [
      'Giá của từng sản phẩm được hiển thị rõ trên trang web. Bạn có thể xem giá chi tiết khi chọn sản phẩm.',
      'Để biết giá chính xác, bạn vui lòng cho tôi biết tên sản phẩm bạn quan tâm.',
      'Chúng tôi có nhiều mức giá khác nhau tùy theo loại sản phẩm. Bạn đang tìm loại sản phẩm nào?'
    ],
    category: 'pricing',
    priority: 6,
    description: 'Câu hỏi về giá cả',
    examples: ['Giá bao nhiêu?', 'Sản phẩm này giá thế nào?', 'Có rẻ không?']
  },
  {
    intent: 'complaint_feedback',
    keywords: ['phiền', 'tệ', 'kém', 'không hài lòng', 'complaint', 'bad', 'terrible', 'awful', 'tại sao', 'lỗi', 'bug'],
    replies: [
      'Tôi rất xin lỗi vì trải nghiệm không tốt của bạn. Bạn có thể chia sẻ cụ thể vấn đề để tôi hỗ trợ tốt hơn không?',
      'Cảm ơn bạn đã phản hồi. Tôi sẽ ghi nhận và chuyển đến bộ phận liên quan để cải thiện.',
      'Tôi hiểu cảm giác của bạn. Để giải quyết vấn đề, bạn có thể cho tôi biết chi tiết hơn không?'
    ],
    category: 'support',
    priority: 8,
    description: 'Xử lý phàn nàn và feedback tiêu cực',
    examples: ['Sao dịch vụ tệ thế', 'Không hài lòng', 'Sản phẩm kém chất lượng']
  },
  {
    intent: 'compliments',
    keywords: ['tốt', 'hay', 'ok', 'tuyệt', 'good', 'great', 'excellent', 'amazing', 'cảm ơn', 'thanks', 'hài lòng'],
    replies: [
      'Cảm ơn bạn! Tôi rất vui khi có thể hỗ trợ bạn.',
      'Rất vui được phục vụ bạn! Bạn còn cần hỗ trợ gì khác không?',
      'Cảm ơn phản hồi tích cực của bạn. Tôi luôn sẵn sàng hỗ trợ!'
    ],
    category: 'general',
    priority: 5,
    description: 'Phản hồi tích cực từ khách hàng',
    examples: ['Cảm ơn', 'Tốt quá', 'Dịch vụ hay']
  },
  {
    intent: 'website_navigation',
    keywords: ['trang web', 'website', 'đăng nhập', 'login', 'đăng ký', 'register', 'tài khoản', 'account', 'quên mật khẩu'],
    replies: [
      'Để đăng nhập, bạn click vào nút "Đăng nhập" ở góc trên bên phải trang web.',
      'Nếu chưa có tài khoản, bạn có thể đăng ký miễn phí bằng cách click "Đăng ký".',
      'Trong trường hợp quên mật khẩu, bạn có thể sử dụng chức năng "Quên mật khẩu" trên trang đăng nhập.'
    ],
    category: 'support',
    priority: 6,
    description: 'Hướng dẫn sử dụng website',
    examples: ['Làm sao đăng nhập?', 'Quên mật khẩu', 'Tạo tài khoản']
  },
  {
    intent: 'product_availability',
    keywords: ['còn hàng', 'hết hàng', 'available', 'stock', 'inventory', 'có sẵn', 'trong kho'],
    replies: [
      'Tình trạng còn hàng được cập nhật real-time trên từng sản phẩm. Bạn có thể kiểm tra trực tiếp trên trang sản phẩm.',
      'Để kiểm tra tình trạng còn hàng, bạn vui lòng cho tôi biết tên sản phẩm cụ thể.',
      'Nếu sản phẩm hiển thị "Hết hàng", bạn có thể đăng ký nhận thông báo khi có hàng trở lại.'
    ],
    category: 'product',
    priority: 7,
    description: 'Kiểm tra tình trạng còn hàng',
    examples: ['Sản phẩm này còn hàng không?', 'Kiểm tra stock', 'Có sẵn không?']
  },
  {
    intent: 'help_general',
    keywords: ['giúp', 'help', 'hỗ trợ', 'support', 'trợ giúp', 'cần', 'muốn', 'làm'],
    replies: [
      'Tôi có thể hỗ trợ bạn về: Thông tin sản phẩm, Đặt hàng, Thanh toán, Giao hàng, Đổi trả. Bạn cần hỗ trợ gì?',
      'Tôi sẵn sàng giúp đỡ! Bạn có thể hỏi tôi về bất kỳ vấn đề nào liên quan đến mua sắm.',
      'Chào bạn! Tôi có thể hỗ trợ bạn tìm sản phẩm, kiểm tra đơn hàng, hoặc giải đáp thắc mắc. Bạn cần gì?'
    ],
    category: 'general',
    priority: 4,
    description: 'Yêu cầu hỗ trợ chung',
    examples: ['Giúp tôi', 'Cần hỗ trợ', 'Tôi muốn...']
  },
  {
    intent: 'goodbye',
    keywords: ['tạm biệt', 'bye', 'goodbye', 'chào', 'hẹn gặp lại', 'kết thúc', 'xong'],
    replies: [
      'Cảm ơn bạn đã liên hệ! Chúc bạn một ngày tốt lành!',
      'Tạm biệt! Hẹn gặp lại bạn lần sau. Chúc bạn mua sắm vui vẻ!',
      'Bye bye! Nếu có thắc mắc gì, đừng ngại liên hệ lại nhé!'
    ],
    category: 'general',
    priority: 5,
    description: 'Chào tạm biệt',
    examples: ['Tạm biệt', 'Bye', 'Kết thúc cuộc trò chuyện']
  }
];

const addMoreBotReplies = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to DB');
    
    console.log('📦 Thêm các intents bổ sung...');
    
    const results = {
      success: 0,
      failed: 0,
      errors: []
    };
    
    for (const reply of additionalBotReplies) {
      try {
        // Kiểm tra intent đã tồn tại chưa
        const existing = await botReplyModel.findOne({ intent: reply.intent });
        if (existing) {
          console.log(`⚠️ Intent "${reply.intent}" đã tồn tại, bỏ qua...`);
          results.failed++;
          continue;
        }
        
        const newReply = new botReplyModel(reply);
        await newReply.save();
        console.log(`✅ Đã thêm intent: ${reply.intent}`);
        results.success++;
        
      } catch (error) {
        console.log(`❌ Lỗi khi thêm intent "${reply.intent}":`, error.message);
        results.failed++;
        results.errors.push(`${reply.intent}: ${error.message}`);
      }
    }
    
    console.log('\n📊 KẾT QUẢ:');
    console.log(`✅ Thành công: ${results.success}`);
    console.log(`❌ Thất bại: ${results.failed}`);
    
    if (results.errors.length > 0) {
      console.log('\n🔍 CHI TIẾT LỖI:');
      results.errors.forEach(error => console.log(`  - ${error}`));
    }
    
    // Hiển thị tổng số intents hiện có
    const totalReplies = await botReplyModel.countDocuments();
    console.log(`\n🎯 Tổng số intents trong database: ${totalReplies}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

addMoreBotReplies();