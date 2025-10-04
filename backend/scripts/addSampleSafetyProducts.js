import mongoose from 'mongoose';
import productModel from '../models/productModel.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleSafetyProducts = [
    {
        name: "Mũ Bảo Hộ Công Nghiệp Premium",
        description: "Mũ bảo hộ chất lượng cao được chứng nhận ANSI Z89.1, thiết kế nhẹ và thoáng khí, phù hợp cho công trường xây dựng và nhà máy.",
        price: 250000,
        image: ["helmet1.jpg", "helmet2.jpg", "helmet3.jpg"],
        category: "head-protection",
        subCategory: "safety-helmets",
        sizes: ["S", "M", "L", "XL"],
        bestseller: true,
        date: Date.now(),
        protectionType: ["head"],
        safetyLevel: "premium",
        certifications: [{
            standard: "ANSI Z89.1",
            certNumber: "ANZ-2024-HP001",
            issuedBy: "ANSI",
            expiryDate: new Date('2027-12-31')
        }],
        material: {
            primary: "ABS Plastic",
            secondary: "EVA Foam",
            properties: ["impact-resistant", "uv-resistant", "lightweight", "adjustable"]
        },
        usageEnvironment: ["construction", "factory", "mining"],
        compliance: [{
            regulation: "OSHA 29 CFR 1926.95",
            level: "Type I Class E"
        }],
        stock: 150,
        minStockLevel: 20,
        reorderPoint: 30,
        supplier: {
            name: "Safety Pro Equipment",
            contactInfo: "+84 28 1234 5678",
            email: "contact@safetypro.vn"
        }
    },
    {
        name: "Kính Bảo Hộ Chống Tia UV",
        description: "Kính bảo hộ polycarbonate chống va đập, tia UV và hóa chất. Thiết kế ergonomic thoải mái cho việc sử dụng lâu dài.",
        price: 180000,
        image: ["glasses1.jpg", "glasses2.jpg", "glasses3.jpg"],
        category: "eye-face-protection",
        subCategory: "safety-glasses",
        sizes: ["One Size"],
        bestseller: false,
        date: Date.now(),
        protectionType: ["eye"],
        safetyLevel: "high",
        certifications: [{
            standard: "ANSI Z87.1",
            certNumber: "ANZ-2024-EY001",
            issuedBy: "ANSI",
            expiryDate: new Date('2028-06-30')
        }],
        material: {
            primary: "Polycarbonate",
            secondary: "TPR",
            properties: ["scratch-resistant", "anti-fog", "uv-protection", "lightweight"]
        },
        usageEnvironment: ["laboratory", "factory", "outdoor", "construction"],
        compliance: [{
            regulation: "ANSI Z87.1",
            level: "Z87+ High Impact"
        }],
        stock: 200,
        minStockLevel: 30,
        reorderPoint: 50
    },
    {
        name: "Găng Tay Chống Cắt Cấp Độ 5",
        description: "Găng tay bảo hộ chống cắt cấp độ cao nhất, được làm từ sợi HPPE và Kevlar, phù hợp cho các công việc có nguy cơ cắt cao.",
        price: 320000,
        image: ["gloves1.jpg", "gloves2.jpg", "gloves3.jpg"],
        category: "hand-protection",
        subCategory: "cut-resistant",
        sizes: ["S", "M", "L", "XL", "XXL"],
        bestseller: true,
        date: Date.now(),
        protectionType: ["hand"],
        safetyLevel: "premium",
        certifications: [{
            standard: "EN 388",
            certNumber: "EN-2024-GL001",
            issuedBy: "CE",
            expiryDate: new Date('2029-03-15')
        }],
        material: {
            primary: "HPPE Fiber",
            secondary: "Kevlar",
            properties: ["cut-resistant-level-5", "puncture-resistant", "grip-enhanced", "washable"]
        },
        usageEnvironment: ["factory", "automotive", "glass-handling", "metal-working"],
        compliance: [{
            regulation: "EN 388:2016",
            level: "4X44E"
        }],
        stock: 100,
        minStockLevel: 15,
        reorderPoint: 25
    },
    {
        name: "Giày Bảo Hộ Mũi Thép Chống Trượt",
        description: "Giày bảo hộ da thật với mũi thép, đế chống trượt và chống thủng. Thiết kế thoáng khí, thoải mái cho việc đi lại cả ngày.",
        price: 850000,
        image: ["boots1.jpg", "boots2.jpg", "boots3.jpg"],
        category: "foot-protection",
        subCategory: "steel-toe",
        sizes: ["38", "39", "40", "41", "42", "43", "44", "45"],
        bestseller: true,
        date: Date.now(),
        protectionType: ["foot"],
        safetyLevel: "high",
        certifications: [{
            standard: "ASTM F2413",
            certNumber: "ASTM-2024-FT001",
            issuedBy: "ASTM",
            expiryDate: new Date('2028-12-31')
        }],
        material: {
            primary: "Genuine Leather",
            secondary: "Steel Toe Cap",
            properties: ["slip-resistant", "oil-resistant", "puncture-resistant", "breathable"]
        },
        usageEnvironment: ["construction", "factory", "warehouse", "outdoor"],
        compliance: [{
            regulation: "ASTM F2413-18",
            level: "I/75 C/75"
        }],
        stock: 80,
        minStockLevel: 10,
        reorderPoint: 20
    },
    {
        name: "Áo Phản Quang Cao Cấp",
        description: "Áo phản quang chuẩn ANSI Class 2, vải thoáng khí, có túi đa năng. Phù hợp cho công nhân xây dựng, giao thông và cứu hộ.",
        price: 450000,
        image: ["vest1.jpg", "vest2.jpg", "vest3.jpg"],
        category: "body-protection",
        subCategory: "safety-vests",
        sizes: ["S", "M", "L", "XL", "XXL"],
        bestseller: false,
        date: Date.now(),
        protectionType: ["body"],
        safetyLevel: "standard",
        certifications: [{
            standard: "ANSI/ISEA 107",
            certNumber: "ANSI-2024-VS001",
            issuedBy: "ANSI",
            expiryDate: new Date('2027-09-30')
        }],
        material: {
            primary: "Polyester Mesh",
            secondary: "Reflective Tape",
            properties: ["high-visibility", "reflective", "breathable", "lightweight"]
        },
        usageEnvironment: ["construction", "road-work", "warehouse", "emergency"],
        compliance: [{
            regulation: "ANSI/ISEA 107-2020",
            level: "Class 2"
        }],
        stock: 120,
        minStockLevel: 20,
        reorderPoint: 35
    },
    {
        name: "Khẩu Trang N95 Y Tế",
        description: "Khẩu trang N95 được NIOSH chứng nhận, lọc 95% các hạt bụi và vi khuẩn. Thiết kế 3D thoải mái, không gây dị ứng.",
        price: 25000,
        image: ["mask1.jpg", "mask2.jpg", "mask3.jpg"],
        category: "respiratory-protection",
        subCategory: "dust-masks",
        sizes: ["One Size"],
        bestseller: true,
        date: Date.now(),
        protectionType: ["respiratory"],
        safetyLevel: "premium",
        certifications: [{
            standard: "NIOSH N95",
            certNumber: "NIOSH-2024-RP001",
            issuedBy: "NIOSH",
            expiryDate: new Date('2026-12-31')
        }],
        material: {
            primary: "Non-woven Fabric",
            secondary: "Melt-blown Layer",
            properties: ["filtration-95%", "breathable", "hypoallergenic", "disposable"]
        },
        usageEnvironment: ["healthcare", "laboratory", "factory", "public"],
        compliance: [{
            regulation: "NIOSH 42 CFR 84",
            level: "N95 Certified"
        }],
        stock: 500,
        minStockLevel: 100,
        reorderPoint: 150
    },
    {
        name: "Dây An Toàn Toàn Thân",
        description: "Dây an toàn toàn thân chất lượng cao với móc khóa tự động, dây dù chịu lực 22kN. Phù hợp cho công việc trên cao.",
        price: 1200000,
        image: ["harness1.jpg", "harness2.jpg", "harness3.jpg"],
        category: "fall-protection",
        subCategory: "harnesses",
        sizes: ["S", "M", "L", "XL"],
        bestseller: false,
        date: Date.now(),
        protectionType: ["fall"],
        safetyLevel: "premium",
        certifications: [{
            standard: "EN 361",
            certNumber: "EN-2024-FP001",
            issuedBy: "CE",
            expiryDate: new Date('2029-06-30')
        }],
        material: {
            primary: "Polyester Webbing",
            secondary: "Steel Hardware",
            properties: ["high-strength", "adjustable", "comfortable", "corrosion-resistant"]
        },
        usageEnvironment: ["construction", "roofing", "tower-work", "rescue"],
        compliance: [{
            regulation: "EN 361:2002",
            level: "Class A"
        }],
        stock: 45,
        minStockLevel: 8,
        reorderPoint: 15
    },
    {
        name: "Nút Tai Chống Ồn Silicone",
        description: "Nút tai bảo hộ silicone mềm, giảm tiếng ồn lên đến 32dB. Có thể tái sử dụng, thoải mái khi đeo lâu.",
        price: 35000,
        image: ["earplug1.jpg", "earplug2.jpg", "earplug3.jpg"],
        category: "hearing-protection",
        subCategory: "earplugs",
        sizes: ["One Size"],
        bestseller: false,
        date: Date.now(),
        protectionType: ["hearing"],
        safetyLevel: "standard",
        certifications: [{
            standard: "ANSI S3.19",
            certNumber: "ANSI-2024-HP001",
            issuedBy: "ANSI",
            expiryDate: new Date('2027-12-31')
        }],
        material: {
            primary: "Medical Grade Silicone",
            properties: ["noise-reduction-32db", "reusable", "hypoallergenic", "comfortable"]
        },
        usageEnvironment: ["factory", "construction", "airport", "shooting-range"],
        compliance: [{
            regulation: "ANSI S3.19-1974",
            level: "NRR 32dB"
        }],
        stock: 300,
        minStockLevel: 50,
        reorderPoint: 80
    }
];

const addSampleSafetyProducts = async () => {
    try {
        console.log('🔄 Bắt đầu thêm dữ liệu mẫu thiết bị bảo hộ...');
        
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Đã kết nối MongoDB');

        // Xóa sản phẩm cũ nếu có
        console.log('🗑️ Đang xóa dữ liệu cũ...');
        await productModel.deleteMany({});
        console.log('✅ Đã xóa dữ liệu cũ');

        // Thêm sản phẩm mới
        console.log('📦 Đang thêm sản phẩm mẫu...');
        const result = await productModel.insertMany(sampleSafetyProducts);
        
        console.log(`✅ Đã thêm ${result.length} sản phẩm thiết bị bảo hộ`);
        
        // Hiển thị danh sách sản phẩm đã thêm
        console.log('\n📋 DANH SÁCH SẢN PHẨM ĐÃ THÊM:');
        result.forEach((product, index) => {
            console.log(`${index + 1}. ${product.name}`);
            console.log(`   Danh mục: ${product.category} > ${product.subCategory}`);
            console.log(`   Giá: ${product.price.toLocaleString('vi-VN')}đ`);
            console.log(`   Bảo hộ: ${product.protectionType.join(', ')}`);
            console.log(`   Cấp độ: ${product.safetyLevel}`);
            console.log(`   Kho: ${product.stock} sp\n`);
        });

        console.log('🎉 Hoàn thành thêm dữ liệu mẫu!');
        
    } catch (error) {
        console.error('❌ Lỗi khi thêm dữ liệu mẫu:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
};

// Chạy script
addSampleSafetyProducts().catch(console.error);
