import botReplyModel from '../models/botReplyModel.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Dữ liệu chatbot cho thiết bị bảo hộ
const safetyBotReplies = [
    {
        intent: 'greeting',
        keywords: ['xin chào', 'hello', 'hi', 'chào', 'good morning', 'good afternoon'],
        replies: [
            'Xin chào! Tôi là trợ lý AI của cửa hàng thiết bị bảo hộ lao động. Tôi có thể giúp bạn tìm hiểu về các sản phẩm bảo hộ phù hợp.',
            'Chào bạn! Chào mừng đến với cửa hàng thiết bị an toàn lao động hàng đầu. Bạn cần tư vấn về loại thiết bị bảo hộ nào?',
            'Hello! Tôi có thể giúp bạn tìm kiếm thiết bị bảo hộ lao động chất lượng cao với chứng nhận quốc tế.'
        ],
        priority: 10,
        category: 'general',
        isActive: true
    },
    {
        intent: 'product_inquiry_helmet',
        keywords: ['mũ bảo hộ', 'mũ an toàn', 'helmet', 'hard hat', 'mũ công trường', 'bảo hộ đầu'],
        replies: [
            'Chúng tôi có nhiều loại mũ bảo hộ chất lượng cao:\n- Mũ bảo hộ ABS chứng nhận ANSI Z89.1\n- Mũ bảo hộ có đèn LED tích hợp\n- Mũ bảo hộ chống va đập cấp độ cao\nBạn làm việc trong môi trường nào để tôi tư vấn phù hợp?',
            'Mũ bảo hộ là thiết bị quan trọng nhất để bảo vệ đầu khỏi va đập. Sản phẩm của chúng tôi có:\n✅ Chứng nhận ANSI Z89.1\n✅ Chất liệu ABS cao cấp\n✅ Thiết kế thoáng khí\n✅ Dây đeo điều chỉnh được',
            'Để chọn mũ bảo hộ phù hợp, tôi cần biết:\n1. Môi trường làm việc (xây dựng, nhà máy, điện...)\n2. Yêu cầu đặc biệt (chống điện, có đèn...)\n3. Size đầu của bạn\nBạn có thể cho tôi biết thêm không?'
        ],
        priority: 9,
        category: 'product',
        isActive: true
    },
    {
        intent: 'product_inquiry_glasses',
        keywords: ['kính bảo hộ', 'kính an toàn', 'safety glasses', 'goggles', 'bảo hộ mắt', 'kính chống bụi'],
        replies: [
            'Kính bảo hộ của chúng tôi bao gồm:\n- Kính chống va đập ANSI Z87.1+\n- Kính chống tia UV 99.9%\n- Kính chống hóa chất và bụi\n- Kính hàn điện tử\nBạn cần bảo vệ mắt khỏi tác nhân nào?',
            'Bảo vệ mắt rất quan trọng! Sản phẩm chúng tôi có:\n✅ Tròng polycarbonate chống vỡ\n✅ Lớp phủ chống trầy xước\n✅ Thiết kế ergonomic thoải mái\n✅ Chứng nhận an toàn quốc tế',
            'Tùy vào công việc, bạn có thể cần:\n- Kính thường: cho văn phòng, nhà máy nhẹ\n- Kính kín: chống hóa chất, bụi mịn\n- Kính hàn: cho thợ hàn\n- Kính laser: cho công nghệ cao\nBạn làm công việc gì?'
        ],
        priority: 9,
        category: 'product',
        isActive: true
    },
    {
        intent: 'product_inquiry_gloves',
        keywords: ['găng tay', 'gloves', 'bảo hộ tay', 'găng tay chống cắt', 'găng tay cao su', 'work gloves'],
        replies: [
            'Găng tay bảo hộ đa dạng theo từng công việc:\n- Găng chống cắt cấp 1-5\n- Găng chống hóa chất\n- Găng cách điện\n- Găng chịu nhiệt\n- Găng y tế\nBạn cần bảo vệ tay khỏi nguy cơ gì?',
            'Chúng tôi có đầy đủ các loại găng tay:\n✅ Găng chống cắt sợi HPPE\n✅ Găng nitrile chống hóa chất\n✅ Găng da thật chịu nhiệt\n✅ Găng latex y tế\nTất cả đều có chứng nhận CE/ANSI',
            'Để chọn găng tay đúng, cần xem xét:\n1. Loại công việc (cắt, hàn, hóa chất...)\n2. Cấp độ bảo vệ cần thiết\n3. Size tay\n4. Thời gian sử dụng\nBạn có thể mô tả công việc của mình?'
        ],
        priority: 9,
        category: 'product',
        isActive: true
    },
    {
        intent: 'product_inquiry_boots',
        keywords: ['giày bảo hộ', 'giày an toàn', 'safety boots', 'steel toe', 'giày mũi thép', 'bảo hộ chân'],
        replies: [
            'Giày bảo hộ chất lượng cao của chúng tôi:\n- Giày mũi thép ASTM F2413\n- Giày chống thủng đế\n- Giày chống trượt\n- Giày cách điện\n- Giày chống hóa chất\nBạn cần giày cho môi trường nào?',
            'Giày bảo hộ bảo vệ chân khỏi:\n✅ Va đập (mũi thép)\n✅ Đâm thủng (đế kevlar)\n✅ Trượt ngã (đế chống trượt)\n✅ Hóa chất ăn mòn\n✅ Điện giật (cách điện)\nSize chân của bạn là bao nhiêu?',
            'Các loại giày bảo hộ phổ biến:\n- Giày cao cổ: xây dựng, lâm nghiệp\n- Giày thấp cổ: nhà máy, văn phòng\n- Ủng cao su: thực phẩm, hóa chất\n- Giày chuyên dụng: hàn, điện...\nBạn làm ngành nghề gì?'
        ],
        priority: 9,
        category: 'product',
        isActive: true
    },
    {
        intent: 'safety_standards',
        keywords: ['chứng nhận', 'tiêu chuẩn', 'an toàn', 'ANSI', 'OSHA', 'CE', 'ASTM', 'EN', 'NIOSH', 'chất lượng'],
        replies: [
            'Tất cả sản phẩm của chúng tôi đều có chứng nhận quốc tế:\n✅ ANSI (Mỹ): Z89.1, Z87.1, S3.19\n✅ OSHA: Tuân thủ quy định an toàn\n✅ CE (Châu Âu): EN 166, EN 388, EN 361\n✅ ASTM: F2413 (giày), F1506 (quần áo)\n✅ NIOSH: N95, P100 (khẩu trang)',
            'Chúng tôi cam kết chỉ bán sản phẩm đạt chuẩn:\n- Kiểm định chất lượng nghiêm ngặt\n- Có giấy chứng nhận gốc\n- Bảo hành theo tiêu chuẩn\n- Hướng dẫn sử dụng chi tiết\nBạn cần xem chứng nhận của sản phẩm nào?',
            'Tiêu chuẩn an toàn quan trọng:\n• ANSI Z89.1: Mũ bảo hộ\n• ANSI Z87.1: Kính bảo hộ\n• EN 388: Găng tay chống cắt\n• ASTM F2413: Giày an toàn\n• EN 361: Dây an toàn\nSản phẩm nào bạn quan tâm?'
        ],
        priority: 8,
        category: 'safety',
        isActive: true
    },
    {
        intent: 'usage_environment',
        keywords: ['công trường', 'nhà máy', 'xây dựng', 'hóa chất', 'điện', 'hàn', 'y tế', 'thực phẩm', 'construction', 'factory'],
        replies: [
            'Mỗi môi trường làm việc cần thiết bị bảo hộ riêng:\n🏗️ Xây dựng: Mũ, giày, áo phản quang\n🏭 Nhà máy: Kính, găng, khẩu trang\n⚡ Điện: Thiết bị cách điện\n🔥 Hàn: Mặt nạ, găng chịu nhiệt\n🧪 Hóa chất: Quần áo chống hóa chất\nBạn làm việc ở đâu?',
            'Chúng tôi có giải pháp cho mọi ngành:\n- Xây dựng & Công trình\n- Sản xuất & Chế tạo\n- Hóa chất & Dầu khí\n- Y tế & Phòng thí nghiệm\n- Thực phẩm & Đồ uống\n- Khai thác mỏ\nCần tư vấn cho ngành nào?',
            'Đánh giá rủi ro tại nơi làm việc:\n1. Rủi ro vật lý (va đập, cắt, ngã)\n2. Rủi ro hóa học (hóa chất, khí độc)\n3. Rủi ro sinh học (vi khuẩn, virus)\n4. Rủi ro điện (giật điện)\n5. Rủi ro môi trường (nhiệt, ồn)\nMôi trường của bạn có rủi ro gì?'
        ],
        priority: 7,
        category: 'consultation',
        isActive: true
    },
    {
        intent: 'price_inquiry',
        keywords: ['giá', 'price', 'cost', 'bao nhiêu tiền', 'chi phí', 'giá cả', 'price range'],
        replies: [
            'Giá sản phẩm tùy theo chất lượng và tính năng:\n💰 Mũ bảo hộ: 200k - 500k\n💰 Kính bảo hộ: 150k - 400k\n💰 Găng tay: 50k - 300k\n💰 Giày bảo hộ: 600k - 1.5tr\n💰 Khẩu trang: 20k - 100k\nSản phẩm nào bạn quan tâm?',
            'Chúng tôi có nhiều mức giá phù hợp mọi ngân sách:\n🔹 Phổ thông: Chất lượng tốt, giá hợp lý\n🔹 Cao cấp: Tính năng vượt trội\n🔹 Premium: Công nghệ tiên tiến\nBạn có ngân sách dự kiến không?',
            'Giá được tính theo:\n- Chất lượng vật liệu\n- Cấp độ bảo vệ\n- Thương hiệu\n- Chứng nhận quốc tế\n- Tính năng đặc biệt\nBạn ưu tiên yếu tố nào?'
        ],
        priority: 6,
        category: 'pricing',
        isActive: true
    },
    {
        intent: 'how_to_choose',
        keywords: ['chọn', 'lựa chọn', 'how to choose', 'tư vấn', 'phù hợp', 'nên mua', 'recommend'],
        replies: [
            'Để chọn thiết bị bảo hộ phù hợp:\n1️⃣ Xác định rủi ro tại nơi làm việc\n2️⃣ Chọn cấp độ bảo vệ phù hợp\n3️⃣ Kiểm tra chứng nhận an toàn\n4️⃣ Thử nghiệm tính thoải mái\n5️⃣ Xem xét ngân sách\nBạn cần tư vấn cụ thể không?',
            'Nguyên tắc "3 Đúng" khi chọn bảo hộ:\n✅ ĐÚNG loại: phù hợp với rủi ro\n✅ ĐÚNG cấp độ: mức bảo vệ cần thiết\n✅ ĐÚNG size: vừa vặn, thoải mái\nTôi có thể giúp bạn áp dụng nguyên tắc này!',
            'Checklist chọn thiết bị bảo hộ:\n☑️ Có chứng nhận không?\n☑️ Phù hợp môi trường làm việc?\n☑️ Thoải mái khi sử dụng?\n☑️ Dễ bảo dưỡng?\n☑️ Giá cả hợp lý?\nBạn quan tâm sản phẩm nào?'
        ],
        priority: 8,
        category: 'consultation',
        isActive: true
    },
    {
        intent: 'maintenance',
        keywords: ['bảo dưỡng', 'maintenance', 'vệ sinh', 'làm sạch', 'bảo quản', 'tuổi thọ', 'thay thế'],
        replies: [
            'Hướng dẫn bảo dưỡng thiết bị bảo hộ:\n🧼 Vệ sinh định kỳ với nước sạch\n🌡️ Bảo quản nơi khô ráo, thoáng mát\n🔍 Kiểm tra hư hỏn trước mỗi lần dùng\n⏰ Thay thế theo chu kỳ khuyến nghị\n📋 Ghi chép nhật ký sử dụng',
            'Tuổi thọ thiết bị bảo hộ:\n- Mũ bảo hộ: 2-5 năm\n- Kính bảo hộ: 2-3 năm\n- Găng tay: 6 tháng - 2 năm\n- Giày bảo hộ: 1-3 năm\n- Khẩu trang: 1 lần sử dụng hoặc theo hướng dẫn\nBạn cần hướng dẫn cụ thể không?',
            'Dấu hiệu cần thay thế:\n⚠️ Xuất hiện vết nứt, rách\n⚠️ Mất tính đàn hồi\n⚠️ Ố vàng, phai màu\n⚠️ Không vừa vặn như ban đầu\n⚠️ Hết hạn sử dụng\nThiết bị nào bạn đang sử dụng?'
        ],
        priority: 6,
        category: 'maintenance',
        isActive: true
    },
    {
        intent: 'order_support',
        keywords: ['đặt hàng', 'order', 'mua', 'giao hàng', 'thanh toán', 'shipping', 'delivery'],
        replies: [
            'Quy trình đặt hàng đơn giản:\n1️⃣ Chọn sản phẩm và thêm vào giỏ\n2️⃣ Điền thông tin giao hàng\n3️⃣ Chọn phương thức thanh toán\n4️⃣ Xác nhận đơn hàng\n5️⃣ Nhận hàng và kiểm tra\nBạn cần hỗ trợ bước nào?',
            'Chính sách đặt hàng:\n🚚 Giao hàng toàn quốc 24-48h\n💳 Thanh toán: COD, chuyển khoản, thẻ\n📦 Đóng gói cẩn thận, bảo đảm chất lượng\n🔄 Đổi trả trong 7 ngày\n📞 Hỗ trợ 24/7\nBạn ở tỉnh thành nào?',
            'Thông tin cần thiết khi đặt hàng:\n- Sản phẩm cụ thể\n- Số lượng và size\n- Địa chỉ giao hàng\n- Số điện thoại liên lạc\n- Thời gian mong muốn nhận hàng\nTôi có thể giúp bạn đặt hàng ngay!'
        ],
        priority: 7,
        category: 'order',
        isActive: true
    },
    {
        intent: 'unknown',
        keywords: ['không hiểu', 'what', 'help', 'support', 'hỗ trợ'],
        replies: [
            'Tôi có thể giúp bạn:\n🛡️ Tư vấn thiết bị bảo hộ\n📋 So sánh sản phẩm\n✅ Kiểm tra chứng nhận\n💰 Báo giá chi tiết\n📞 Kết nối với chuyên gia\nBạn cần hỗ trợ gì cụ thể?',
            'Xin lỗi, tôi chưa hiểu rõ câu hỏi của bạn. Bạn có thể hỏi về:\n- Loại thiết bị bảo hộ cần thiết\n- Tiêu chuẩn an toàn\n- Giá cả sản phẩm\n- Cách chọn size\n- Hướng dẫn sử dụng\nHãy hỏi cụ thể hơn nhé!',
            'Để tôi hỗ trợ tốt hơn, bạn có thể:\n💬 Mô tả công việc/môi trường làm việc\n❓ Hỏi về sản phẩm cụ thể\n📝 Cung cấp yêu cầu đặc biệt\n🎯 Nêu rõ mục đích sử dụng\nVậy bạn cần tư vấn về vấn đề gì?'
        ],
        priority: 1,
        category: 'general',
        isActive: true
    }
];

const updateSafetyBotReplies = async () => {
    try {
        console.log('🤖 Cập nhật dữ liệu chatbot cho thiết bị bảo hộ...');
        
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Đã kết nối MongoDB');

        // Xóa dữ liệu cũ
        await botReplyModel.deleteMany({});
        console.log('🗑️ Đã xóa dữ liệu chatbot cũ');

        // Thêm dữ liệu mới
        const result = await botReplyModel.insertMany(safetyBotReplies);
        console.log(`✅ Đã thêm ${result.length} mẫu trả lời cho chatbot`);

        // Hiển thị thống kê
        console.log('\n📊 THỐNG KÊ DỮ LIỆU CHATBOT:');
        const categories = {};
        result.forEach(item => {
            categories[item.category] = (categories[item.category] || 0) + 1;
        });

        Object.entries(categories).forEach(([category, count]) => {
            console.log(`- ${category}: ${count} intents`);
        });

        console.log('\n🎯 DANH SÁCH INTENTS:');
        result.forEach((item, index) => {
            console.log(`${index + 1}. ${item.intent} (Priority: ${item.priority})`);
            console.log(`   Keywords: ${item.keywords.slice(0, 3).join(', ')}${item.keywords.length > 3 ? '...' : ''}`);
            console.log(`   Replies: ${item.replies.length} mẫu trả lời\n`);
        });

        console.log('🎉 Cập nhật chatbot hoàn thành!');
        
    } catch (error) {
        console.error('❌ Lỗi cập nhật chatbot:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
};

// Chạy script
updateSafetyBotReplies().catch(console.error);
