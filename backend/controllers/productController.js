import productModel from "../models/productModel.js";
import { v2 as cloudinary } from 'cloudinary';

// Hàm thêm sản phẩm - cấu hình mặc định an toàn
const addProduct = async (req, res) => {
    try {
        console.log("Adding product...");
        console.log("Files received:", req.files ? req.files.length : 0);

        const { name, description, price, category, subCategory, sizes, bestseller, onSale, salePrice, saleStartDate, saleEndDate, isFlashSale } = req.body;

        // Thiết lập mặc định cho hình ảnh
        let imagesUrl = [];

        // Nếu có files, upload lên Cloudinary
        if (req.files && req.files.length > 0) {
            console.log("Uploading images to Cloudinary...");
            
            imagesUrl = await Promise.all(
                req.files.map(async (item) => {
                    return new Promise((resolve, reject) => {
                        cloudinary.uploader.upload_stream(
                            { 
                                resource_type: 'image',
                                folder: 'products'
                            },
                            (error, result) => {
                                if (error) {
                                    console.log("Upload error:", error);
                                    reject(error);
                                } else {
                                    console.log("Upload success:", result.secure_url);
                                    resolve(result.secure_url);
                                }
                            }
                        ).end(item.buffer);
                    });
                })
            );
        } else {
            // Mặc định: sử dụng placeholder image nếu không có file
            imagesUrl = ["https://via.placeholder.com/400x400?text=No+Image"];
            console.log("No files uploaded, using placeholder image");
        }

        console.log("Final image URLs:", imagesUrl);

        const productData = {
            name,
            description,
            category,
            price: Number(price),
            subCategory,
            bestseller: bestseller === "true" ? true : false,
            sizes: JSON.parse(sizes),
            image: imagesUrl,
            date: Date.now(),
            
            // ===== SALE/DISCOUNT FIELDS =====
            onSale: onSale === "true" ? true : false,
            salePrice: onSale === "true" && salePrice ? Number(salePrice) : null,
            saleStartDate: onSale === "true" && saleStartDate ? new Date(saleStartDate) : null,
            saleEndDate: onSale === "true" && saleEndDate ? new Date(saleEndDate) : null,
            isFlashSale: isFlashSale === "true" ? true : false,
            
            // ===== SAFETY EQUIPMENT FIELDS =====
            protectionType: req.body.protectionType ? JSON.parse(req.body.protectionType) : [],
            safetyLevel: req.body.safetyLevel || 'standard',
            certifications: req.body.certifications ? JSON.parse(req.body.certifications) : [],
            material: req.body.material ? JSON.parse(req.body.material) : {},
            usageEnvironment: req.body.usageEnvironment ? JSON.parse(req.body.usageEnvironment) : [],
            compliance: req.body.compliance ? JSON.parse(req.body.compliance) : [],
            
            // ===== INVENTORY FIELDS =====
            stock: req.body.stockBySize ? JSON.parse(req.body.stockBySize).reduce((total, sizeStock) => total + sizeStock.quantity, 0) : 0,
            minStockLevel: 5, // Default value
            maxStockLevel: 1000, // Default value
            reorderPoint: 10, // Default value
            
            // Use stockBySize from frontend or create based on sizes
            stockBySize: req.body.stockBySize ? JSON.parse(req.body.stockBySize) : (() => {
                const sizesArray = JSON.parse(sizes);
                // Create stockBySize with 0 quantity for each size
                return sizesArray.map(size => ({
                    size: size,
                    quantity: 0
                }));
            })(),
            
            supplier: {
                name: req.body.supplierName || '',
                contactInfo: req.body.supplierContact || '',
                email: req.body.supplierEmail || ''
            },
            
            warehouse: {
                location: req.body.warehouseLocation || 'Main Warehouse',
                section: req.body.warehouseSection || '',
                shelf: req.body.warehouseShelf || ''
            },
            
            status: 'active'
        };

        console.log("Product data before save:", productData);

        const product = new productModel(productData);
        const savedProduct = await product.save();
        
        console.log("Saved product:", savedProduct);

        res.json({ success: true, message: "Product Added", product: savedProduct });

    } catch (error) {
        console.log("Error:", error);
        res.json({ success: false, message: error.message });
    }
}

// function for list product
const listProducts = async (req, res) => {
    try {
        console.log('Fetching products from database...');
        // Select all fields including safety equipment data and sale fields
        const products = await productModel.find({}).select('name description price image category subCategory sizes bestseller date stock stockBySize minStockLevel reorderPoint supplier sku averageRating totalReviews ratingBreakdown protectionType safetyLevel certifications material usageEnvironment compliance onSale salePrice discountPercentage saleStartDate saleEndDate isFlashSale');
        console.log('Found products:', products.length);
        
        // Add computed stock status for each product
        const productsWithStockStatus = products.map(product => {
            const productObj = product.toObject();
            
            // Calculate total stock from stockBySize if available
            let totalStock = productObj.stock || 0;
            if (productObj.stockBySize && productObj.stockBySize.length > 0) {
                totalStock = productObj.stockBySize.reduce((sum, sizeStock) => sum + sizeStock.quantity, 0);
            }
            
            // Add stock status
            let stockStatus = 'in_stock';
            if (totalStock === 0) {
                stockStatus = 'out_of_stock';
            } else if (totalStock <= (productObj.reorderPoint || 5)) {
                stockStatus = 'low_stock';
            }
            
            return {
                ...productObj,
                totalStock,
                stockStatus
            };
        });
        
        // If no products found, return mock data for testing with stock info
        if (products.length === 0) {
            console.log('No products in database, returning mock data');
            const mockProducts = [
                {
                    _id: "1",
                    name: "Sample Product 1",
                    price: 100,
                    image: ["/api/placeholder/400/400"],
                    category: "Men",
                    subCategory: "Topwear",
                    sizes: ["S", "M", "L"],
                    bestseller: true,
                    description: "Sample product description",
                    stock: 15,
                    totalStock: 15,
                    stockStatus: 'in_stock',
                    stockBySize: [
                        { size: "S", quantity: 5 },
                        { size: "M", quantity: 5 },
                        { size: "L", quantity: 5 }
                    ]
                },
                {
                    _id: "2", 
                    name: "Sample Product 2",
                    price: 150,
                    image: ["/api/placeholder/400/400"],
                    category: "Women",
                    subCategory: "Topwear", 
                    sizes: ["S", "M", "L"],
                    bestseller: false,
                    description: "Another sample product",
                    stock: 3,
                    totalStock: 3,
                    stockStatus: 'low_stock',
                    stockBySize: [
                        { size: "S", quantity: 1 },
                        { size: "M", quantity: 1 },
                        { size: "L", quantity: 1 }
                    ]
                }
            ];
            res.json({ success: true, products: mockProducts });
        } else {
            res.json({ success: true, products: productsWithStockStatus });
        }
    } catch (error) {
        console.log('Error fetching products:', error);
        res.json({ success: false, message: error.message });
    }
}

// function for removing product
const removeProduct = async (req, res) => {
    try {
        await productModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Product Removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// function for single product info
const singleProduct = async (req, res) => {
    try {
        const { productId } = req.body;
        const product = await productModel.findById(productId);
        res.json({ success: true, product });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// Function to get sale products
const getSaleProducts = async (req, res) => {
    try {
        console.log('Fetching sale products from database...');
        
        // Find products that are on sale and currently active
        const now = new Date();
        const saleProducts = await productModel.find({
            onSale: true,
            $and: [
                {
                    $or: [
                        { saleStartDate: null },
                        { saleStartDate: { $lte: now } }
                    ]
                },
                {
                    $or: [
                        { saleEndDate: null },
                        { saleEndDate: { $gte: now } }
                    ]
                }
            ]
        }).select('name description price salePrice discountPercentage image category subCategory sizes stock stockBySize isFlashSale saleStartDate saleEndDate averageRating totalReviews protectionType safetyLevel').limit(10);

        console.log('Found sale products:', saleProducts.length);

        // Add computed fields for each sale product
        const processedSaleProducts = saleProducts.map(product => {
            const productObj = product.toObject();
            
            // Calculate total stock
            let totalStock = productObj.stock || 0;
            if (productObj.stockBySize && productObj.stockBySize.length > 0) {
                totalStock = productObj.stockBySize.reduce((sum, sizeStock) => sum + sizeStock.quantity, 0);
            }
            
            // Calculate savings
            const savings = productObj.price - productObj.salePrice;
            
            return {
                ...productObj,
                totalStock,
                savings,
                originalPrice: productObj.price,
                discountedPrice: productObj.salePrice,
                isSaleActive: true
            };
        });

        res.json({ 
            success: true, 
            products: processedSaleProducts,
            count: processedSaleProducts.length 
        });

    } catch (error) {
        console.log("Error fetching sale products:", error);
        res.json({ success: false, message: error.message });
    }
}

export { listProducts, addProduct, removeProduct, singleProduct, getSaleProducts };
