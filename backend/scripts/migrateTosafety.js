import mongoose from 'mongoose';
import productModel from '../models/productModel.js';
import dotenv from 'dotenv';

dotenv.config();

// Mapping từ quần áo sang thiết bị bảo hộ
const categoryMapping = {
    "Men": "head-protection",
    "Women": "eye-face-protection", 
    "Kids": "hand-protection",
    "Unisex": "body-protection"
};

const subCategoryMapping = {
    "Topwear": "safety-helmets",
    "Bottomwear": "safety-glasses",
    "Winterwear": "work-gloves",
    "Casual": "safety-boots",
    "Formal": "safety-vests",
    "Party": "coveralls",
    "Gym": "respirators",
    "Sports": "harnesses"
};

// Dữ liệu mẫu cho thiết bị bảo hộ
const safetyDataTemplates = [
    {
        protectionType: ["head"],
        safetyLevel: "standard",
        certifications: [{ 
            standard: "ANSI Z89.1", 
            certNumber: "ANZ-2024-001",
            issuedBy: "ANSI"
        }],
        material: { 
            primary: "ABS Plastic", 
            properties: ["impact-resistant", "uv-resistant"] 
        },
        usageEnvironment: ["construction", "factory"],
        compliance: [{ regulation: "OSHA", level: "Compliant" }]
    },
    {
        protectionType: ["eye"],
        safetyLevel: "high", 
        certifications: [{ 
            standard: "ANSI Z87.1", 
            certNumber: "ANZ-2024-002",
            issuedBy: "ANSI"
        }],
        material: { 
            primary: "Polycarbonate", 
            properties: ["scratch-resistant", "anti-fog", "uv-protection"] 
        },
        usageEnvironment: ["laboratory", "factory", "outdoor"],
        compliance: [{ regulation: "ANSI Z87.1", level: "Class 1" }]
    },
    {
        protectionType: ["hand"],
        safetyLevel: "premium",
        certifications: [{ 
            standard: "EN 388", 
            certNumber: "EN-2024-003",
            issuedBy: "CE"
        }],
        material: { 
            primary: "Synthetic Leather", 
            secondary: "Kevlar",
            properties: ["cut-resistant", "puncture-resistant", "grip-enhanced"] 
        },
        usageEnvironment: ["construction", "factory", "automotive"],
        compliance: [{ regulation: "EN 388", level: "4544" }]
    },
    {
        protectionType: ["foot"],
        safetyLevel: "high",
        certifications: [{ 
            standard: "ASTM F2413", 
            certNumber: "ASTM-2024-004",
            issuedBy: "ASTM"
        }],
        material: { 
            primary: "Leather", 
            secondary: "Steel Toe",
            properties: ["slip-resistant", "oil-resistant", "puncture-resistant"] 
        },
        usageEnvironment: ["construction", "factory", "outdoor"],
        compliance: [{ regulation: "ASTM F2413", level: "Class 75" }]
    },
    {
        protectionType: ["body"],
        safetyLevel: "standard",
        certifications: [{ 
            standard: "ANSI/ISEA 107", 
            certNumber: "ANSI-2024-005",
            issuedBy: "ANSI"
        }],
        material: { 
            primary: "Polyester", 
            properties: ["high-visibility", "reflective", "breathable"] 
        },
        usageEnvironment: ["construction", "road-work", "outdoor"],
        compliance: [{ regulation: "ANSI/ISEA 107", level: "Class 2" }]
    },
    {
        protectionType: ["respiratory"],
        safetyLevel: "premium",
        certifications: [{ 
            standard: "NIOSH N95", 
            certNumber: "NIOSH-2024-006",
            issuedBy: "NIOSH"
        }],
        material: { 
            primary: "Non-woven Fabric", 
            properties: ["filtration-95%", "breathable", "disposable"] 
        },
        usageEnvironment: ["healthcare", "factory", "laboratory"],
        compliance: [{ regulation: "NIOSH 42 CFR 84", level: "N95" }]
    }
];

const migrateTosafety = async () => {
    try {
        console.log('🔄 Bắt đầu migration từ quần áo sang thiết bị bảo hộ...');
        
        // Kết nối MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Đã kết nối MongoDB');

        // Lấy tất cả sản phẩm hiện tại
        const products = await productModel.find({});
        console.log(`📦 Tìm thấy ${products.length} sản phẩm cần chuyển đổi`);

        let updatedCount = 0;
        let errorCount = 0;

        for (let i = 0; i < products.length; i++) {
            const product = products[i];
            
            try {
                console.log(`\n🔄 Đang xử lý: ${product.name}`);
                
                // Chuyển đổi category và subcategory
                const newCategory = categoryMapping[product.category] || "head-protection";
                const newSubCategory = subCategoryMapping[product.subCategory] || "safety-helmets";
                
                // Lấy template dữ liệu bảo hộ ngẫu nhiên
                const safetyTemplate = safetyDataTemplates[i % safetyDataTemplates.length];
                
                // Cập nhật tên sản phẩm cho phù hợp
                let newName = product.name;
                if (newCategory === "head-protection") {
                    newName = newName.replace(/shirt|t-shirt|top/gi, "Safety Helmet")
                                   .replace(/Men|Women|Kids/gi, "Industrial");
                } else if (newCategory === "eye-face-protection") {
                    newName = newName.replace(/dress|skirt|pants/gi, "Safety Glasses")
                                   .replace(/Men|Women|Kids/gi, "Protection");
                } else if (newCategory === "hand-protection") {
                    newName = newName.replace(/jacket|coat|sweater/gi, "Work Gloves")
                                   .replace(/Men|Women|Kids/gi, "Heavy Duty");
                }
                
                // Cập nhật mô tả
                let newDescription = product.description
                    .replace(/fabric|cotton|polyester|silk/gi, safetyTemplate.material.primary)
                    .replace(/fashion|style|trendy|casual/gi, "safety certified")
                    .replace(/comfortable|soft/gi, "protective")
                    .replace(/wear|outfit/gi, "safety equipment");

                // Cập nhật sản phẩm
                await productModel.findByIdAndUpdate(product._id, {
                    name: newName,
                    description: newDescription,
                    category: newCategory,
                    subCategory: newSubCategory,
                    protectionType: safetyTemplate.protectionType,
                    safetyLevel: safetyTemplate.safetyLevel,
                    certifications: safetyTemplate.certifications,
                    material: safetyTemplate.material,
                    usageEnvironment: safetyTemplate.usageEnvironment,
                    compliance: safetyTemplate.compliance
                });

                updatedCount++;
                console.log(`✅ Đã cập nhật: ${newName}`);
                console.log(`   Category: ${product.category} → ${newCategory}`);
                console.log(`   SubCategory: ${product.subCategory} → ${newSubCategory}`);
                console.log(`   Protection: ${safetyTemplate.protectionType.join(', ')}`);
                
            } catch (error) {
                errorCount++;
                console.error(`❌ Lỗi khi cập nhật ${product.name}:`, error.message);
            }
        }

        console.log('\n📊 KẾT QUẢ MIGRATION:');
        console.log(`✅ Thành công: ${updatedCount}/${products.length} sản phẩm`);
        console.log(`❌ Lỗi: ${errorCount}/${products.length} sản phẩm`);
        console.log('🎉 Migration hoàn thành!');
        
    } catch (error) {
        console.error('❌ Lỗi migration:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
};

// Chạy migration
migrateTosafety().catch(console.error);
