import React from 'react';

const InvoiceTemplate = ({ order, customer, isPreview = false }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { 
      style: 'currency', 
      currency: 'VND' 
    }).format(amount);
  };

  const calculateSubtotal = () => {
    return order.items?.reduce((total, item) => total + (item.price * item.quantity), 0) || 0;
  };

  const shippingFee = 30000; // 30,000 VND shipping fee
  const tax = calculateSubtotal() * 0.1; // 10% VAT
  const total = calculateSubtotal() + shippingFee + tax;

  return (
    <div className={`bg-white ${isPreview ? 'p-6 shadow-lg rounded-lg' : 'p-8'} max-w-4xl mx-auto`}>
      {/* Header */}
      <div className="border-b-2 border-blue-600 pb-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-lg font-bold">G</span>
              </div>
              <span className="text-2xl font-bold text-gray-800">Safety</span>
            </div>
            <p className="text-gray-600">Thiết bị bảo hộ lao động chất lượng cao</p>
            <p className="text-sm text-gray-500">
              Địa chỉ: 123 Đường ABC, Quận 1, TP.HCM<br/>
              Điện thoại: (028) 1234 5678<br/>
              Email: info@gsafety.vn
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-blue-600 mb-2">HÓA ĐƠN</h1>
            <p className="text-gray-600">Mã đơn hàng: #{order._id?.slice(-8) || 'N/A'}</p>
            <p className="text-gray-600">Ngày: {formatDate(order.date || new Date())}</p>
          </div>
        </div>
      </div>

      {/* Customer Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Thông tin khách hàng</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium">{order.address?.firstName || customer?.name || 'Khách hàng'} {order.address?.lastName || ''}</p>
            <p className="text-gray-600">{order.address?.email || customer?.email || 'N/A'}</p>
            <p className="text-gray-600">{order.address?.phone || 'N/A'}</p>
            <p className="text-gray-600 mt-2">
              {order.address?.street || 'N/A'}<br/>
              {order.address?.city || 'N/A'}, {order.address?.state || 'N/A'}<br/>
              {order.address?.zipcode || 'N/A'}, {order.address?.country || 'Việt Nam'}
            </p>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Thông tin đơn hàng</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p><span className="font-medium">Trạng thái:</span> {order.status || 'Đang xử lý'}</p>
            <p><span className="font-medium">Phương thức thanh toán:</span> {order.paymentMethod || 'N/A'}</p>
            <p><span className="font-medium">Trạng thái thanh toán:</span> 
              <span className={`ml-1 px-2 py-1 rounded text-xs ${order.payment ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {order.payment ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Chi tiết sản phẩm</h3>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 px-4 py-3 text-left font-semibold">Sản phẩm</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-semibold">Kích thước</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-semibold">Số lượng</th>
                <th className="border border-gray-200 px-4 py-3 text-right font-semibold">Đơn giá</th>
                <th className="border border-gray-200 px-4 py-3 text-right font-semibold">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-4 py-3">{item.name || 'Sản phẩm'}</td>
                  <td className="border border-gray-200 px-4 py-3 text-center">{item.size || 'N/A'}</td>
                  <td className="border border-gray-200 px-4 py-3 text-center">{item.quantity || 0}</td>
                  <td className="border border-gray-200 px-4 py-3 text-right">{formatCurrency(item.price || 0)}</td>
                  <td className="border border-gray-200 px-4 py-3 text-right font-medium">
                    {formatCurrency((item.price || 0) * (item.quantity || 0))}
                  </td>
                </tr>
              )) || (
                <tr>
                  <td colSpan="5" className="border border-gray-200 px-4 py-3 text-center text-gray-500">
                    Không có sản phẩm nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-end">
        <div className="w-full md:w-1/2">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between mb-2">
              <span>Tạm tính:</span>
              <span>{formatCurrency(calculateSubtotal())}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Phí vận chuyển:</span>
              <span>{formatCurrency(shippingFee)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>VAT (10%):</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <hr className="my-2 border-gray-300"/>
            <div className="flex justify-between text-lg font-bold">
              <span>Tổng cộng:</span>
              <span className="text-blue-600">{formatCurrency(order.amount || total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="text-center text-gray-600 text-sm">
          <p className="mb-2">Cảm ơn quý khách đã tin tưởng và sử dụng sản phẩm của G Safety!</p>
          <p>Hotline hỗ trợ: <span className="font-medium">1900 1234</span> | Email: <span className="font-medium">support@gsafety.vn</span></p>
        </div>
      </div>

      {/* Print styles */}
      <style jsx>{`
        @media print {
          .no-print {
            display: none !important;
          }
          
          body {
            margin: 0;
            padding: 0;
          }
          
          .invoice-container {
            margin: 0;
            padding: 20px;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
};

export default InvoiceTemplate;