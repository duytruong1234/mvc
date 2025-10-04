import mongoose from 'mongoose';
import dotenv from 'dotenv';
import botReplyModel from './models/botReplyModel.js';

dotenv.config();

const checkBotReplies = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to DB');
    
    const replies = await botReplyModel.find({}).select('intent keywords replies category isActive').lean();
    
    console.log('\n📊 THỐNG KÊ BOT REPLIES:');
    console.log('Total replies:', replies.length);
    console.log('Active replies:', replies.filter(r => r.isActive).length);
    
    if (replies.length === 0) {
      console.log('\n❌ KHÔNG CÓ DỮ LIỆU BOT REPLIES!');
      console.log('Cần chạy script khởi tạo dữ liệu chatbot.');
    } else {
      console.log('\n📝 DANH SÁCH INTENTS:');
      replies.forEach((reply, index) => {
        console.log(`${index + 1}. ${reply.intent} (${reply.category})`);
        console.log(`   Keywords: ${reply.keywords.join(', ')}`);
        console.log(`   Replies: ${reply.replies.length} variants`);
        console.log('');
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

checkBotReplies();