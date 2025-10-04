# Order Management System - Hệ thống Quản lý Đơn hàng

## 1. Giới thiệu chức năng

Chức năng Order Management là hệ thống quản lý toàn bộ quy trình đặt hàng và giao hàng của website thương mại điện tử thiết bị bảo hộ lao động. Hệ thống này cho phép theo dõi đơn hàng từ lúc khách hàng đặt hàng đến khi giao thành công, bao gồm quản lý kho, thanh toán, giao hàng và shipper.

**Đối tượng sử dụng:**
- Admin hệ thống (quản lý tất cả đơn hàng)
- Khách hàng (xem đơn hàng của mình)
- Shipper (nhận và xử lý giao hàng)
- Nhân viên kho (xử lý inventory)

## 2. Các tính năng chính

- **Đặt hàng COD** - Khách hàng đặt hàng thanh toán khi nhận
- **Đặt hàng Stripe** - Thanh toán online qua thẻ tín dụng
- **Quản lý tồn kho realtime** - Tự động trừ/cộng kho khi đặt/hủy đơn
- **Áp dụng mã giảm giá** - Tích hợp với coupon system
- **Theo dõi trạng thái đơn hàng** - Từ đặt hàng đến giao thành công
- **Gán shipper** - Assign đơn hàng cho nhân viên giao hàng
- **Tracking number** - Tạo mã theo dõi tự động
- **Hủy đơn hàng** - Hủy và hoàn lại kho
- **Lịch sử giao hàng** - Theo dõi attempts và rating
- **Realtime notifications** - Cập nhật trạng thái realtime qua Socket.IO
- **Order analytics** - Thống kê đơn hàng cho admin

## 3. Luồng sử dụng/Quy trình sử dụng

### Quy trình đặt hàng của khách hàng:

1. **Chọn sản phẩm và thêm vào giỏ hàng**
2. **Tiến hành checkout:**
   - Điền địa chỉ giao hàng
   - Chọn phương thức thanh toán (COD/Stripe)
   - Áp dụng mã giảm giá (nếu có)
3. **Xác nhận đơn hàng:**
   - Hệ thống kiểm tra tồn kho
   - Trừ kho cho từng sản phẩm theo size
   - Tạo đơn hàng với status "Order Placed"
   - Clear giỏ hàng
4. **Theo dõi đơn hàng:**
   - Xem trạng thái qua trang "My Orders"
   - Nhận tracking number khi được gán shipper

### Quy trình xử lý đơn hàng của Admin:

1. **Xem danh sách đơn hàng:**
   - Truy cập "Orders Management"
   - Sắp xếp theo ngày mới nhất
2. **Xử lý từng đơn hàng:**
   - **Packing**: Chuẩn bị hàng
   - **Shipped**: Giao cho shipper
   - **Out for delivery**: Đang giao hàng
   - **Delivered**: Đã giao thành công
3. **Gán shipper:**
   - Chọn shipper available
   - Tự động tạo tracking number
   - Set estimated delivery time
4. **Xử lý hủy đơn:**
   - Chọn lý do hủy
   - Hệ thống tự động hoàn lại kho

### Quy trình giao hàng của Shipper:

1. **Nhận đơn hàng được assign**
2. **Cập nhật trạng thái:**
   - "Picked up": Đã lấy hàng
   - "In transit": Đang vận chuyển
   - "Out for delivery": Đang giao
   - "Delivered": Giao thành công
3. **Xử lý giao hàng thất bại:**
   - Ghi lý do thất bại
   - Add delivery attempt
   - Reschedule delivery

## 4. Mô tả bảng dữ liệu/API liên quan

### Order Model Schema:
```javascript
{
  // Thông tin cơ bản
  userId: String,                  // ID khách hàng
  items: Array,                    // Danh sách sản phẩm
  amount: Number,                  // Tổng tiền sau giảm giá
  originalAmount: Number,          // Tiền gốc trước giảm giá
  finalAmount: Number,             // Tiền cuối cùng
  totalDiscountAmount: Number,     // Tổng giảm giá
  address: Object,                 // Địa chỉ giao hàng
  status: String,                  // Trạng thái đơn hàng
  paymentMethod: String,           // COD/Stripe
  payment: Boolean,                // Đã thanh toán chưa
  date: Number,                    // Ngày đặt hàng
  
  // Thông tin mã giảm giá
  appliedCoupon: {
    couponId: ObjectId,
    code: String,
    discountType: String,          // Percent/FixedAmount/FreeShipping
    discountAmount: Number
  },
  
  // Thông tin giao hàng
  shippingInfo: {
    shipperId: ObjectId,           // Shipper được gán
    assignedAt: Date,              // Thời gian gán
    pickedUpAt: Date,              // Thời gian lấy hàng
    deliveredAt: Date,             // Thời gian giao
    estimatedDeliveryTime: Date,   // Dự kiến giao
    deliveryStatus: String,        // pending/assigned/picked_up/delivered
    trackingNumber: String,        // Mã tracking
    shippingCost: Number,          // Phí ship
    shippingMethod: String,        // standard/express/same_day
    
    // Lịch sử giao hàng
    deliveryAttempts: [{
      attemptNumber: Number,
      attemptDate: Date,
      status: String,              // successful/failed/customer_not_available
      notes: String,
      failureReason: String
    }],
    
    // Đánh giá giao hàng
    deliveryRating: {
      rating: Number,              // 1-5 sao
      comment: String,
      ratedAt: Date
    }
  },
  
  // Trạng thái inventory
  inventoryStatus: String,         // pending/reserved/allocated/picked
  itemsStatus: Array,              // Chi tiết status từng item
  
  // Thông tin hủy đơn
  cancellation: {
    reason: String,
    cancelledBy: String,           // customer/admin/system/shipper
    cancelledAt: Date,
    refundAmount: Number,
    refundStatus: String
  }
}
```

### API Endpoints:

#### POST `/api/order/place`
**Mô tả:** Đặt hàng với bất kỳ phương thức thanh toán nào
**Headers:** `Authorization: Bearer user_token`
```javascript
// Request:
{
  "userId": "user_id",
  "items": [
    {
      "_id": "product_id",
      "name": "Mũ bảo hộ ABC",
      "price": 150000,
      "size": "L",
      "quantity": 2,
      "image": ["url"]
    }
  ],
  "amount": 300000,              // Final amount sau giảm giá
  "originalAmount": 350000,      // Amount trước giảm giá
  "address": {
    "firstName": "Nguyễn",
    "lastName": "Văn A",
    "email": "nva@email.com",
    "street": "123 Nguyễn Huệ",
    "city": "TP.HCM",
    "state": "TP.HCM",
    "zipcode": "700000",
    "country": "Vietnam",
    "phone": "0901234567"
  },
  "paymentMethod": "COD",
  "appliedCoupon": {
    "couponId": "coupon_id",
    "code": "SAVE50K",
    "discountType": "FixedAmount",
    "discountAmount": 50000
  }
}

// Response:
{
  "success": true,
  "message": "Đặt hàng thành công với phương thức COD",
  "orderId": "order_id"
}
```

#### POST `/api/order/stripe`
**Mô tả:** Đặt hàng với thanh toán Stripe
```javascript
// Request: (same as above but with Stripe processing)

// Response:
{
  "success": true,
  "url": "https://checkout.stripe.com/session_url",
  "orderId": "order_id"
}
```

#### POST `/api/order/list`
**Mô tả:** Lấy tất cả đơn hàng (Admin only)
**Headers:** `Authorization: Bearer admin_token`
```javascript
// Response:
{
  "success": true,
  "orders": [
    {
      "_id": "order_id",
      "userId": "user_id",
      "items": [...],
      "amount": 300000,
      "originalAmount": 350000,
      "totalDiscountAmount": 50000,
      "status": "Order Placed",
      "paymentMethod": "COD",
      "payment": false,
      "date": 1694764800000,
      "shippingInfo": {
        "deliveryStatus": "pending",
        "trackingNumber": null
      },
      "appliedCoupon": {
        "code": "SAVE50K",
        "discountAmount": 50000
      }
    }
  ]
}
```

#### POST `/api/order/userorders`
**Mô tả:** Lấy đơn hàng của user cụ thể
**Headers:** `Authorization: Bearer user_token`
```javascript
// Request:
{
  "userId": "user_id"
}

// Response: (same structure as above but filtered by userId)
```

#### POST `/api/order/status`
**Mô tả:** Cập nhật trạng thái đơn hàng (Admin only)
```javascript
// Request:
{
  "orderId": "order_id",
  "status": "Shipped"
}

// Response:
{
  "success": true,
  "message": "Cập nhật trạng thái thành công",
  "order": { /* updated order object */ }
}
```

#### POST `/api/order/cancel`
**Mô tả:** Hủy đơn hàng và hoàn lại kho (Admin only)
```javascript
// Request:
{
  "orderId": "order_id",
  "reason": "Hết hàng"
}

// Response:
{
  "success": true,
  "message": "Đơn hàng đã được hủy và hoàn lại kho thành công",
  "order": { /* cancelled order */ }
}
```

#### POST `/api/order/verify`
**Mô tả:** Xác nhận thanh toán
```javascript
// Request:
{
  "orderId": "order_id",
  "paymentStatus": "success"  // success/failed
}

// Response:
{
  "success": true,
  "message": "Payment verified",
  "order": { /* updated order */ }
}
```

#### GET `/api/order/stats`
**Mô tả:** Thống kê đơn hàng (Admin only)
```javascript
// Response:
{
  "success": true,
  "stats": {
    "totalOrders": 150,
    "pendingOrders": 12,
    "deliveredOrders": 120,
    "totalRevenue": 50000000,
    "todayOrders": 8,
    "weeklyGrowth": 15.5
  }
}
```

## 5. Yêu cầu kỹ thuật/Nền tảng liên quan

### Backend Requirements:
- **Node.js** v16+ với Express.js framework
- **MongoDB** database với Mongoose ODM
- **Socket.IO** cho realtime notifications
- **Stripe** account và API keys
- **JWT** authentication

### Environment Variables:
```bash
STRIPE_SECRET_KEY=sk_test_...
JWT_SECRET=your_jwt_secret
MONGODB_URI=mongodb://localhost:27017/ecommerce
```

### Dependencies:
```json
{
  "express": "^4.18.0",
  "mongoose": "^7.0.0",
  "stripe": "^13.0.0",
  "socket.io": "^4.7.0",
  "jsonwebtoken": "^9.0.0",
  "dotenv": "^16.0.0"
}
```

### Frontend Requirements:
- **React.js** hoặc framework tương tự
- **Socket.IO Client** cho realtime updates
- **Stripe.js** cho payment processing
- **Date manipulation library** (moment.js, dayjs)

### Database Indexes:
- Index trên `userId` cho query user orders
- Index trên `status` cho filtering
- Index trên `date` cho sorting chronological
- Index trên `shippingInfo.shipperId` cho shipper orders
- Index trên `trackingNumber` cho tracking lookup

### Realtime Events (Socket.IO):
```javascript
// Admin events
'order:new' - Đơn hàng mới
'order:update' - Cập nhật trạng thái
'order:cancelled' - Đơn hàng bị hủy
'order:paid' - Thanh toán thành công
'stock:updated' - Cập nhật tồn kho

// Stats events
'stats:updated' - Cập nhật thống kê realtime
```

## 6. Ví dụ thực tế/Use case

### Use Case 1: Khách hàng đặt mua găng tay bảo hộ
**Tình huống:** Khách hàng cần mua 5 đôi găng tay chống cắt Level 5 size L

**Quy trình thực hiện:**
1. **Khách hàng:**
   - Browse sản phẩm "Găng tay chống cắt Level 5"
   - Chọn size L, quantity 5, add to cart
   - Checkout, điền địa chỉ: "456 Lê Lợi, Q1, TP.HCM"
   - Áp dụng mã "NEWCUSTOMER" giảm 10%
   - Chọn thanh toán COD
   - Confirm order

2. **Hệ thống xử lý:**
   - Kiểm tra tồn kho găng tay size L: Available 20 đôi
   - Trừ kho: 20 → 15 đôi
   - Validate mã NEWCUSTOMER: Hợp lệ, giảm 10%
   - Tính tiền: 5 × 180,000 = 900,000 VND
   - Giảm giá: 90,000 VND → Final: 810,000 VND
   - Tạo order với status "Order Placed"
   - Clear cart khách hàng
   - Send realtime notification cho admin

3. **Admin xử lý:**
   - Nhận notification đơn hàng mới
   - Update status: "Order Placed" → "Packing"
   - Assign shipper "Nguyễn Văn B"
   - Generate tracking: "TN169476480012345"
   - Update status: "Packing" → "Shipped"

4. **Shipper giao hàng:**
   - Nhận đơn, update "Picked up"
   - Đi giao, update "Out for delivery"  
   - Giao thành công, update "Delivered"
   - Khách hàng rate 5 sao: "Giao nhanh, đóng gói cẩn thận"

**Kết quả:** Đơn hàng hoàn thành, khách hàng hài lòng, tồn kho được cập nhật chính xác

### Use Case 2: Xử lý hủy đơn hàng do hết hàng
**Tình huống:** Đơn hàng mua 10 mũ bảo hộ size XL nhưng chỉ còn 8 cái trong kho

**Quy trình xử lý:**
1. **Phát hiện vấn đề:**
   - Admin kiểm tra đơn hàng trong "Orders Management"
   - Thấy đơn đặt 10 mũ XL nhưng inventory chỉ còn 8

2. **Quyết định hủy:**
   - Admin click "Cancel Order"
   - Chọn reason: "Insufficient stock"
   - Confirm cancellation

3. **Hệ thống xử lý hủy:**
   - Update order status: "Cancelled"
   - Restore stock: 8 → 18 cái (hoàn lại 10 cái đã trừ)
   - Set cancellation info với timestamp
   - Send notification cho khách hàng
   - Update realtime stats

4. **Theo dõi sau hủy:**
   - Admin contact khách hàng explain tình huống
   - Suggest alternative: Mũ size L hoặc chờ restock
   - Customer service ghi chú follow up

**Lợi ích:** Tránh overselling, maintain data integrity, customer service proactive