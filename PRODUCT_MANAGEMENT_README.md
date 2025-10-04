# Product Management System - Hệ thống Quản lý Sản phẩm

## 1. Giới thiệu chức năng

Chức năng Product Management được thiết kế để quản lý toàn bộ danh mục sản phẩm thiết bị bảo hộ lao động của website thương mại điện tử. Hệ thống này phục vụ cho admin và nhân viên quản lý để thêm, sửa, xóa và theo dõi sản phẩm với đầy đủ thông tin chuyên ngành về thiết bị an toàn.

**Đối tượng sử dụng:**
- Admin hệ thống
- Nhân viên quản lý kho
- Nhân viên bán hàng

## 2. Các tính năng chính

- **Thêm sản phẩm mới** - Tạo sản phẩm với thông tin chi tiết và upload hình ảnh
- **Danh sách sản phẩm** - Xem tất cả sản phẩm với thông tin tồn kho
- **Xóa sản phẩm** - Loại bỏ sản phẩm khỏi hệ thống
- **Xem chi tiết sản phẩm** - Hiển thị thông tin đầy đủ của từng sản phẩm
- **Quản lý tồn kho theo size** - Theo dõi số lượng cho từng kích cỡ
- **Quản lý chứng nhận an toàn** - Lưu trữ thông tin chứng nhận CE, ANSI, OSHA
- **Phân loại thiết bị bảo hộ** - Categorize theo loại bảo vệ (đầu, mắt, tay, chân, v.v.)
- **Đánh giá và xếp hạng** - Tích hợp hệ thống review của khách hàng
- **Tự động tạo SKU** - Generate mã sản phẩm tự động
- **Upload hình ảnh Cloudinary** - Lưu trữ hình ảnh trên cloud

## 3. Luồng sử dụng/Quy trình sử dụng

### Thêm sản phẩm mới:
1. Admin đăng nhập vào hệ thống
2. Truy cập trang "Add Product"
3. Điền thông tin cơ bản: tên, mô tả, giá, danh mục
4. Chọn upload hình ảnh sản phẩm (hỗ trợ nhiều file)
5. Điền thông tin chuyên ngành:
   - Loại bảo vệ (protectionType)
   - Mức độ an toàn (safetyLevel)
   - Chứng nhận (certifications)
   - Vật liệu (material)
   - Môi trường sử dụng (usageEnvironment)
6. Cấu hình tồn kho:
   - Số lượng theo từng size
   - Mức tồn kho tối thiểu
   - Điểm đặt hàng lại
7. Nhập thông tin nhà cung cấp
8. Click "Add Product" để lưu

### Quản lý danh sách sản phẩm:
1. Truy cập trang "Products List"
2. Xem danh sách với thông tin tồn kho realtime
3. Sử dụng các action:
   - Edit: Chỉnh sửa thông tin sản phẩm
   - Delete: Xóa sản phẩm (có xác nhận)
   - View: Xem chi tiết đầy đủ

### Theo dõi tồn kho:
1. Trong danh sách sản phẩm, quan sát cột "Stock Status"
2. Màu đỏ: Hết hàng (Out of Stock)
3. Màu vàng: Sắp hết (Low Stock) 
4. Màu xanh: Còn hàng (In Stock)

## 4. Mô tả bảng dữ liệu/API liên quan

### Product Model Schema:
```javascript
{
  // Thông tin cơ bản
  name: String,                    // Tên sản phẩm
  description: String,             // Mô tả
  price: Number,                   // Giá
  image: Array,                    // Mảng URL hình ảnh
  category: String,                // Danh mục chính
  subCategory: String,             // Danh mục phụ
  sizes: Array,                    // Mảng kích cỡ
  bestseller: Boolean,             // Sản phẩm bán chạy
  
  // Thông tin thiết bị bảo hộ
  protectionType: Array,           // Loại bảo vệ: head, eye, hand, foot, body, respiratory
  safetyLevel: String,             // Mức an toàn: basic, standard, high, premium
  certifications: Array,          // Chứng nhận: CE, ANSI, OSHA
  material: Object,                // Vật liệu và tính chất
  usageEnvironment: Array,         // Môi trường: construction, factory, laboratory
  compliance: Array,              // Tuân thủ quy định
  
  // Quản lý tồn kho
  stock: Number,                   // Tổng tồn kho
  stockBySize: Array,              // Tồn kho theo size
  minStockLevel: Number,           // Mức tồn kho tối thiểu
  reorderPoint: Number,            // Điểm đặt hàng lại
  supplier: Object,                // Thông tin nhà cung cấp
  sku: String,                     // Mã sản phẩm (auto-generated)
  status: String,                  // Trạng thái: active, inactive, discontinued
  
  // Review & Rating
  averageRating: Number,           // Điểm đánh giá trung bình
  totalReviews: Number,            // Tổng số đánh giá
  ratingBreakdown: Object,         // Phân tích điểm theo mức
  
  // Lịch sử tồn kho
  stockHistory: Array,             // Lịch sử nhập/xuất kho
  lastStockUpdate: Date            // Lần cập nhật cuối
}
```

### API Endpoints:

#### GET `/api/product/list`
**Mô tả:** Lấy danh sách tất cả sản phẩm với thông tin tồn kho
```javascript
// Response:
{
  "success": true,
  "products": [
    {
      "_id": "product_id",
      "name": "Mũ bảo hộ XYZ",
      "price": 150000,
      "image": ["url1", "url2"],
      "category": "Head Protection",
      "stock": 25,
      "stockStatus": "in_stock",
      "stockBySize": [
        {"size": "M", "quantity": 10},
        {"size": "L", "quantity": 15}
      ],
      "safetyLevel": "standard",
      "protectionType": ["head"],
      "averageRating": 4.5
    }
  ]
}
```

#### POST `/api/product/add`
**Mô tả:** Thêm sản phẩm mới (Admin only)
**Headers:** `Authorization: Bearer admin_token`
```javascript
// Request Body (multipart/form-data):
{
  "name": "Mũ bảo hộ ABC",
  "description": "Mũ bảo hộ chất lượng cao",
  "price": 200000,
  "category": "Head Protection",
  "subCategory": "Hard Hats",
  "sizes": ["M", "L", "XL"],
  "protectionType": ["head"],
  "safetyLevel": "premium",
  "certifications": [{"standard": "CE", "certNumber": "CE123"}],
  "stockBySize": [
    {"size": "M", "quantity": 20},
    {"size": "L", "quantity": 30}
  ],
  "files": [image1, image2, image3]
}

// Response:
{
  "success": true,
  "message": "Product Added",
  "product": { /* product object */ }
}
```

#### POST `/api/product/remove`
**Mô tả:** Xóa sản phẩm (Admin only)
```javascript
// Request:
{
  "id": "product_id"
}

// Response:
{
  "success": true,
  "message": "Product Removed"
}
```

#### POST `/api/product/single`
**Mô tả:** Lấy thông tin chi tiết một sản phẩm
```javascript
// Request:
{
  "productId": "product_id"
}

// Response:
{
  "success": true,
  "product": { /* full product object with all fields */ }
}
```

## 5. Yêu cầu kỹ thuật/Nền tảng liên quan

### Backend Requirements:
- **Node.js** v16+ với Express.js framework
- **MongoDB** database với Mongoose ODM
- **Cloudinary** account để lưu trữ hình ảnh
- **Multer** middleware cho file upload
- **JWT** authentication cho admin access

### Environment Variables cần thiết:
```bash
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
JWT_SECRET=your_jwt_secret
```

### Frontend Requirements:
- **React.js** hoặc framework tương tự
- **Axios** hoặc fetch API cho HTTP requests
- **File upload component** hỗ trợ multiple files
- **Image preview component** cho admin interface

### Dependencies:
```json
{
  "express": "^4.18.0",
  "mongoose": "^7.0.0",
  "cloudinary": "^1.40.0",
  "multer": "^1.4.5",
  "jsonwebtoken": "^9.0.0"
}
```

### Database Indexes:
- Index trên `sku` field (unique)
- Index trên `category` và `subCategory`
- Index trên `stock` cho query hiệu suất
- Index trên `protectionType` cho filter nhanh

## 6. Ví dụ thực tế/Use case

### Use Case 1: Thêm sản phẩm mũ bảo hộ
**Tình huống:** Cửa hàng nhập về lô mũ bảo hộ mới cần thêm vào hệ thống

**Các bước thực hiện:**
1. Admin login vào admin panel
2. Navigate to "Add Product" page
3. Điền thông tin:
   - Name: "Mũ bảo hộ 3M H-700 Series"
   - Description: "Mũ bảo hộ công nghiệp chống va đập, nhẹ và thoáng khí"
   - Price: 250,000 VND
   - Category: "Head Protection"
   - SubCategory: "Hard Hats"
   - Protection Type: ["head"]
   - Safety Level: "premium"
   - Certifications: [{"standard": "ANSI Z89.1", "certNumber": "ANSI-001"}]
   - Material: {"primary": "HDPE", "properties": ["impact-resistant", "lightweight"]}
   - Usage Environment: ["construction", "factory"]
4. Upload 3-4 hình ảnh sản phẩm
5. Cấu hình stock:
   - Size M: 15 cái
   - Size L: 20 cái  
   - Size XL: 10 cái
6. Click "Add Product"

**Kết quả:** Sản phẩm được tạo với SKU tự động "HEAD-HARDHATS-1234", hiển thị trong danh sách với stock status "in_stock"

### Use Case 2: Quản lý cảnh báo hết hàng
**Tình huống:** Sản phẩm găng tay bảo hộ sắp hết hàng

**Quy trình xử lý:**
1. Admin kiểm tra "Products List" 
2. Thấy sản phẩm "Găng tay chống cắt Level 5" hiển thị màu vàng (Low Stock)
3. Click xem chi tiết để kiểm tra:
   - Current stock: 8 cái
   - Reorder point: 10 cái
   - Min stock level: 5 cái
4. Admin quyết định đặt hàng thêm 50 cái từ nhà cung cấp
5. Khi hàng về, sử dụng inventory system để update stock

**Lợi ích:** Tránh tình trạng hết hàng, đảm bảo continuous supply cho khách hàng