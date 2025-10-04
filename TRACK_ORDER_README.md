## 📍 HOÀN THÀNH: Track Order với OpenStreetMap

### ✅ Chuyển đổi thành công từ Google Maps sang OpenStreetMap

**Lý do chuyển đổi:**
- ❌ Google Maps: Cần API key, có quota limits, phí sử dụng
- ✅ OpenStreetMap: Hoàn toàn miễn phí, không cần API key, mã nguồn mở

**Công nghệ sử dụng:**
- 🗺️ **OpenStreetMap**: Dữ liệu bản đồ miễn phí 
- 🍃 **Leaflet.js**: Thư viện JavaScript cho bản đồ tương tác
- ⚛️ **React Leaflet**: React wrapper cho Leaflet
- 🌍 **Nominatim**: Dịch vụ geocoding miễn phí của OSM

---

* Cho phép khách hàng **theo dõi trạng thái đơn hàng** và **vị trí shipper trên bản đồ** sau khi đặt hàng.
* Nâng cao trải nghiệm người dùng và giảm tỷ lệ hỏi CSKH về trạng thái giao hàng.

## 2. Đối tượng sử dụng

* **Khách hàng** (truy cập trang lịch sử đơn hàng/my orders).
* **Shipper/Admin** (cập nhật trạng thái giao hàng).

## 3. Luồng hoạt động

### 3.1 Khách hàng bấm nút "Track Order"

* Giao diện frontend gọi API lấy thông tin tracking (`GET /api/orders/:orderId/track`).

* Backend trả về các thông tin:
  * Trạng thái hiện tại của đơn hàng.
  * Lịch sử trạng thái đơn (timeline).
  * Dự kiến giao hàng.
  * Vị trí shipper hiện tại (lat/lng, nếu có).
  * Thông tin shipper (tên, số điện thoại).

* Frontend hiển thị:
  * Timeline các trạng thái giao hàng.
  * **Bản đồ nhỏ** hiển thị vị trí shipper (Google Maps/OpenStreetMap, có marker).
  * Thông tin liên hệ shipper (nếu muốn show).

### 3.2 Shipper cập nhật trạng thái và vị trí

* Shipper vào app/web shipper xem danh sách đơn hàng.
* Khi nhận/giao hàng, bấm cập nhật trạng thái mới.
* Nếu app shipper, mỗi lần update sẽ gửi thêm vị trí GPS về server.
* Backend lưu trạng thái mới + vị trí mới vào hệ thống (lịch sử order/timeline).
* Thông tin này sẽ dùng cho phía khách hàng tracking.

## 4. API yêu cầu

### 4.1. Lấy trạng thái đơn hàng và vị trí shipper

```
GET /api/orders/:orderId/track
```

* Trả về:
  * status (trạng thái hiện tại)
  * timeline (lịch sử trạng thái)
  * shipper (tên, sđt, vị trí)
  * estimateDelivery (dự kiến giao)
  * note (nếu có)

### 4.2. Shipper cập nhật trạng thái và vị trí

```
POST /api/shipper/orders/:orderId/update-status
```

* Gửi lên:
  * status (trạng thái mới)
  * location (lat/lng, nếu có)

## 5. Dữ liệu trả về mẫu (JSON)

```json
{
  "orderId": "abc123",
  "status": "Đang giao hàng",
  "timeline": [
    { "status": "Đã xác nhận", "time": "2025-09-15T10:00:00Z" },
    { "status": "Đã lấy hàng", "time": "2025-09-15T11:00:00Z" },
    { "status": "Đang giao hàng", "time": "2025-09-15T11:30:00Z" }
  ],
  "shipper": {
    "name": "Nguyễn Văn A",
    "phone": "0909999999",
    "location": { "lat": 10.77205, "lng": 106.69583 },
    "lastUpdate": "2025-09-15T11:35:00Z"
  },
  "estimateDelivery": "2025-09-15T12:30:00Z",
  "note": ""
}
```

## 6. Hiển thị trên frontend

* **Timeline**: step các trạng thái, kèm thời gian.
* **Bản đồ**: hiển thị vị trí shipper (marker), vị trí giao hàng (nếu muốn).
* **Thông tin shipper**: tên, số điện thoại, (bấm gọi nhanh).
* **Dự kiến giao hàng**: thời gian dự kiến hoàn thành.

## 7. Xử lý lỗi/ngoại lệ

* Nếu không có vị trí shipper: ẩn bản đồ, chỉ hiện timeline.
* Nếu trạng thái đơn là "Hủy" hoặc "Thất bại": show rõ lý do, disable tracking.
* Nếu shipper không cập nhật: chỉ hiển thị trạng thái cũ nhất.

## 8. Mô tả luồng dữ liệu (Sequence diagram)

```mermaid
sequenceDiagram
    participant User as Khách hàng
    participant FE as Frontend
    participant BE as Backend
    participant Shipper
    User->>FE: Bấm "Track Order"
    FE->>BE: Gọi API lấy trạng thái + vị trí
    BE->>BE: Truy vấn DB (lấy trạng thái, vị trí shipper)
    Shipper->>BE: Cập nhật trạng thái, vị trí (qua app/web)
    BE->>FE: Trả về dữ liệu tracking (status, timeline, location)
    FE->>User: Hiển thị timeline + bản đồ
```

## 9. Ghi chú triển khai

* Sử dụng OpenStreetMap với Leaflet.js cho phần bản đồ - miễn phí và không cần API key.
* Nên bảo mật thông tin shipper (ẩn/số điện thoại, vị trí nếu đơn bị hủy hoặc xong).
* Dữ liệu GPS nên làm tròn vị trí khi gửi về, tránh rò rỉ chi tiết cá nhân.
* Sử dụng Nominatim geocoding service để chuyển đổi địa chỉ thành tọa độ.

## 10. Đề xuất UI (React/Tailwind)

* Component `OrderTracking`:
  * Props: `orderId`
  * Call API lấy thông tin tracking khi mount
  * Render: timeline (stepper), OSM map (OpenStreetMap/Leaflet), thông tin shipper, estimate time.
  * Loading/error handling đầy đủ.

* Component `OSMMap`:
  * Sử dụng Leaflet.js và OpenStreetMap tiles
  * Markers cho shipper và địa chỉ giao hàng
  * Auto-fit bounds khi có cả 2 vị trí
  * Geocoding với Nominatim cho địa chỉ giao hàng

## 11. Tóm tắt lại một dòng

> **Track Order** là tính năng giúp khách hàng xem được trạng thái hiện tại, lịch sử giao hàng, vị trí shipper trên bản đồ (nếu có), và thông tin liên hệ shipper – dữ liệu cập nhật trực tiếp từ hành động của shipper hoặc backend.

## Implementation Status

### Backend Implementation
- [x] Update Order Model với tracking fields
- [x] Create GET /api/orders/:orderId/track endpoint
- [x] Create POST /api/shipper/orders/:orderId/update-status endpoint

### Frontend Implementation  
- [x] Install Leaflet.js dependencies 
- [x] Create OrderTracking component
- [x] Create OSMMap component với OpenStreetMap
- [x] Add Track Order button to My Orders page
- [x] Integrate tracking UI with existing order management

### Testing & Deployment
- [ ] Test API endpoints
- [ ] Test frontend integration
- [ ] Test map functionality
- [ ] Deploy and validate

## Setup Instructions

### 1. Backend Setup

1. **Model Changes**: Order model đã được cập nhật với các field tracking
2. **API Endpoints**: Đã tạo 2 endpoints mới:
   - `GET /api/orders/:orderId/track` - Lấy thông tin tracking
   - `POST /api/shipper/orders/:orderId/update-status` - Cập nhật trạng thái từ shipper

### 2. Frontend Setup

1. **Dependencies**: Cài đặt Leaflet.js dependencies:
   ```bash
   npm install leaflet react-leaflet
   ```

2. **Components Created**:
   - `OrderTracking.jsx` - Component chính cho tracking
   - `OSMMap.jsx` - Component hiển thị bản đồ OpenStreetMap

3. **Integration**: Đã tích hợp vào trang Orders với modal tracking

4. **Không cần API key**: OpenStreetMap miễn phí và không yêu cầu đăng ký

### Testing Scripts

1. **Create Demo Order**: 
   ```bash
   cd backend
   node scripts/createDemoTrackingOrder.js
   ```

2. **Add Sample Data**: 
   ```bash
   cd backend
   node scripts/addSampleTrackingData.js
   ```

3. **Test APIs**:
   ```bash
   cd backend
   node scripts/testTrackingAPI.js [orderId]
   ```

## How to Use

### For Customers:
1. Vào trang "My Orders"
2. Click nút "Track Order" trên đơn hàng
3. Xem timeline và bản đồ tracking

### For Shippers:
1. Sử dụng API endpoint để cập nhật trạng thái:
   ```javascript
   POST /api/shipper/orders/:orderId/update-status
   {
     "status": "Đang giao hàng",
     "location": {
       "latitude": 10.77205,
       "longitude": 106.69583,
       "accuracy": 5
     },
     "notes": "Ghi chú về trạng thái"
   }
   ```

## OpenStreetMap Setup

1. **Không cần API key**: OpenStreetMap hoàn toàn miễn phí
2. **Leaflet.js**: Thư viện JavaScript mạnh mẽ cho bản đồ tương tác
3. **Nominatim Geocoding**: Dịch vụ geocoding miễn phí của OSM
4. **React Leaflet**: Wrapper React cho Leaflet.js

## Ưu điểm của OpenStreetMap so với Google Maps

1. **Miễn phí hoàn toàn**: Không có giới hạn quota hay phí sử dụng
2. **Mã nguồn mở**: Dữ liệu bản đồ do cộng đồng đóng góp
3. **Không cần API key**: Dễ dàng triển khai và bảo trì
4. **Tuỳ chỉnh cao**: Có thể thay đổi tile server, style map
5. **Bảo mật tốt hơn**: Không gửi dữ liệu về Google

## API Documentation

### GET /api/orders/:orderId/track

**Response:**
```json
{
  "success": true,
  "trackingData": {
    "orderId": "abc123",
    "status": "Đang giao hàng",
    "timeline": [...],
    "shipper": {...},
    "estimateDelivery": "2025-09-15T12:30:00Z"
  }
}
```

### POST /api/shipper/orders/:orderId/update-status

**Request:**
```json
{
  "status": "Đang giao hàng",
  "location": {
    "latitude": 10.77205,
    "longitude": 106.69583,
    "accuracy": 5
  },
  "notes": "Optional notes"
}
```

## Troubleshooting

1. **Bản đồ không hiển thị**: Kiểm tra import CSS của Leaflet: `import 'leaflet/dist/leaflet.css'`
2. **Marker không hiển thị**: Cấu hình lại default icons của Leaflet (đã fix trong code)
3. **Tracking data trống**: Chạy script addSampleTrackingData.js
4. **API không hoạt động**: Kiểm tra server đang chạy và database connection
5. **Geocoding không hoạt động**: Kiểm tra kết nối tới nominatim.openstreetmap.org