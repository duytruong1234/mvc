import mongoose from 'mongoose';
import dotenv from 'dotenv';
import botReplyModel from './models/botReplyModel.js';

dotenv.config();

// Copy các hàm từ controller để test
const normalizeText = (text) => {
  const slangDict = {
    'ko': 'không', 'k': 'không', 'ok': 'được', 'dc': 'được', 'đc': 'được',
    'vs': 'với', 'tks': 'cảm ơn', 'thanks': 'cảm ơn', 'tk': 'cảm ơn',
    'cx': 'cũng', 'j': 'gì', 'sp': 'sản phẩm', 'đh': 'đơn hàng',
    'gh': 'giao hàng', 'tt': 'thanh toán', 'ship': 'giao hàng',
    'r': 'rồi', 'z': 'gì', 'lmj': 'làm gì', 'lm': 'làm'
  };

  let normalized = text.toLowerCase().trim();
  Object.keys(slangDict).forEach(slang => {
    const regex = new RegExp(`\\b${slang}\\b`, 'gi');
    normalized = normalized.replace(regex, slangDict[slang]);
  });
  
  return normalized.replace(/[^\w\sàáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/gi, '')
    .replace(/\s+/g, ' ');
};

const calculateSimilarity = (str1, str2) => {
  if (str1 === str2) return 100;
  if (str1.includes(str2) || str2.includes(str1)) return 80;
  
  const words1 = str1.split(' ');
  const words2 = str2.split(' ');
  const commonWords = words1.filter(word => words2.includes(word));
  const overlapRatio = commonWords.length / Math.max(words1.length, words2.length);
  
  return Math.round(overlapRatio * 60);
};

const findMatchingIntent = async (message) => {
  const normalizedMessage = normalizeText(message);
  const allReplies = await botReplyModel.find({ isActive: true }).sort({ priority: -1 });
  
  let bestMatch = null;
  let maxScore = 0;
  
  for (const reply of allReplies) {
    let totalScore = 0;
    let matchCount = 0;
    
    for (const keyword of reply.keywords) {
      const normalizedKeyword = normalizeText(keyword);
      const similarity = calculateSimilarity(normalizedMessage, normalizedKeyword);
      
      if (similarity >= 60) {
        matchCount++;
        totalScore += similarity;
      }
      
      if (normalizedMessage.includes(normalizedKeyword)) {
        totalScore += 20;
        matchCount++;
      }
    }
    
    if (matchCount > 0) {
      const finalScore = (totalScore / reply.keywords.length) + (reply.priority * 5) + (matchCount * 10);
      
      if (finalScore > maxScore) {
        maxScore = finalScore;
        bestMatch = reply;
      }
    }
  }
  
  return maxScore >= 50 ? bestMatch : null;
};

const testMessages = [
  'chào bạn',
  'xin chào',
  'hello',
  'tôi muốn biết giá sp này',
  'sản phẩm này bao nhiều tiền?',
  'có rẻ k?',
  'ko biết giá',
  'làm sao để đăng nhập?',
  'quên mật khẩu r',
  'tks bạn',
  'cảm ơn',
  'dịch vụ tệ quá',
  'sao ship lâu thế?',
  'đơn hàng của tôi thế nào?',
  'kiểm tra đh',
  'còn hàng k?',
  'hết hàng r à?',
  'giúp tôi với',
  'cần hỗ trợ',
  'tạm biệt',
  'bye',
  'z thế?',
  'lmj vậy?'
];

const testChatbot = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to DB');
    
    console.log('\n🧪 TEST CHATBOT RESPONSES:');
    console.log('='.repeat(50));
    
    for (const message of testMessages) {
      console.log(`\n👤 User: "${message}"`);
      
      try {
        const matchedIntent = await findMatchingIntent(message);
        
        if (matchedIntent) {
          const randomReply = matchedIntent.replies[Math.floor(Math.random() * matchedIntent.replies.length)];
          console.log(`🤖 Bot (${matchedIntent.intent}): ${randomReply}`);
        } else {
          console.log('🤖 Bot: Xin lỗi, tôi chưa hiểu câu hỏi của bạn. Bạn có muốn gặp nhân viên hỗ trợ không?');
        }
      } catch (error) {
        console.log(`❌ Error processing message: ${error.message}`);
      }
    }
    
    console.log('\n✅ Test completed!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

testChatbot();