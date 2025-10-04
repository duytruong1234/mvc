import React, { useState, useEffect, useContext, useCallback } from 'react';
import OSMMap from './OSMMap';
import { ShopContext } from '../context/ShopContext';

const OrderTracking = ({ orderId, onClose }) => {
    const { backendUrl, token } = useContext(ShopContext);
    const [trackingData, setTrackingData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchTrackingData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`${backendUrl}/api/order/${orderId}/track`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'token': token
                }
            });

            const data = await response.json();

            if (data.success) {
                console.log('🔍 Frontend tracking data received:', data.trackingData);
                console.log('- Shipper data:', data.trackingData.shipper);
                console.log('- Timeline length:', data.trackingData.timeline?.length);
                setTrackingData(data.trackingData);
            } else {
                setError(data.message || 'Không thể lấy thông tin tracking');
            }
        } catch (err) {
            setError('Lỗi kết nối server');
            console.error('Error fetching tracking data:', err);
        } finally {
            setLoading(false);
        }
    }, [backendUrl, orderId, token]);

    useEffect(() => {
        if (orderId) {
            fetchTrackingData();
        }
    }, [orderId, fetchTrackingData]);

    const formatDateTime = (dateString) => {
        if (!dateString) return 'Chưa có thông tin';
        const date = new Date(dateString);
        return date.toLocaleString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusIcon = (status, isActive = false) => {
        const baseClasses = "w-6 h-6 rounded-full flex items-center justify-center";
        const activeClasses = isActive ? "bg-green-500 text-white" : "bg-gray-300 text-gray-600";
        
        return (
            <div className={`${baseClasses} ${activeClasses}`}>
                {isActive ? '✓' : '○'}
            </div>
        );
    };

    const getStatusColor = (status) => {
        const statusColors = {
            'Đã đặt hàng': 'text-blue-600',
            'Đã xác nhận': 'text-blue-600',
            'Đang chuẩn bị': 'text-yellow-600',
            'Đã giao cho shipper': 'text-orange-600',
            'Đã lấy hàng': 'text-orange-600',
            'Đang giao hàng': 'text-purple-600',
            'Đã giao hàng': 'text-green-600',
            'Đã hủy': 'text-red-600'
        };
        return statusColors[status] || 'text-gray-600';
    };

    const translateStatus = (status) => {
        const statusTranslations = {
            'Order Placed': 'Đã đặt hàng',
            'Packing': 'Đang chuẩn bị',
            'Shipped': 'Đã giao cho shipper',
            'Out for delivery': 'Đang giao hàng',
            'Delivered': 'Đã giao hàng',
            'Cancelled': 'Đã hủy',
            // Keep Vietnamese statuses as-is
            'Đã đặt hàng': 'Đã đặt hàng',
            'Đã xác nhận': 'Đã xác nhận',
            'Đang chuẩn bị': 'Đang chuẩn bị',
            'Đã giao cho shipper': 'Đã giao cho shipper',
            'Đã lấy hàng': 'Đã lấy hàng',
            'Đang giao hàng': 'Đang giao hàng',
            'Đã giao hàng': 'Đã giao hàng',
            'Đã hủy': 'Đã hủy'
        };
        return statusTranslations[status] || status;
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                    <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-3">Đang tải thông tin tracking...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                    <div className="text-center">
                        <div className="text-red-500 mb-4">❌</div>
                        <h3 className="text-lg font-semibold mb-2">Lỗi tải dữ liệu</h3>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={fetchTrackingData}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                                Thử lại
                            </button>
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Theo dõi đơn hàng #{orderId.slice(-8)}</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 text-2xl"
                    >
                        ×
                    </button>
                </div>

                <div className="p-6">
                    {/* Current Status */}
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                        <h3 className="font-semibold text-lg mb-2">Trạng thái hiện tại</h3>
                        <p className={`text-lg font-medium ${getStatusColor(translateStatus(trackingData.status))}`}>
                            {translateStatus(trackingData.status)}
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Timeline */}
                        <div>
                            <h3 className="font-semibold text-lg mb-4">Lịch sử đơn hàng</h3>
                            <div className="space-y-4">
                                {trackingData.timeline && trackingData.timeline.length > 0 ? (
                                    trackingData.timeline.map((item, index) => (
                                        <div key={index} className="flex items-start gap-3">
                                            {getStatusIcon(item.status, true)}
                                            <div className="flex-1">
                                                <p className="font-medium">{translateStatus(item.status)}</p>
                                                <p className="text-sm text-gray-600">
                                                    {formatDateTime(item.timestamp)}
                                                </p>
                                                {item.notes && (
                                                    <p className="text-sm text-gray-500 mt-1">{item.notes}</p>
                                                )}
                                                {item.location && item.location.address && (
                                                    <p className="text-sm text-blue-600 mt-1">
                                                        📍 {item.location.address}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <div className="mb-4">
                                            <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </div>
                                        <p className="font-medium mb-2">Chưa có thông tin theo dõi chi tiết</p>
                                        {translateStatus(trackingData.status) === 'Đã đặt hàng' && (
                                            <p className="text-sm">Đơn hàng vừa được đặt, đang chờ xử lý</p>
                                        )}
                                        {translateStatus(trackingData.status) === 'Đang chuẩn bị' && (
                                            <p className="text-sm">Đơn hàng đang được chuẩn bị, chưa gán shipper</p>
                                        )}
                                        {['Đã giao cho shipper', 'Đang giao hàng', 'Đã giao hàng'].includes(translateStatus(trackingData.status)) && (
                                            <div>
                                                <p className="text-sm mb-1">Đơn hàng đã được chuyển giao</p>
                                                {!trackingData.shipper && (
                                                    <p className="text-xs text-orange-600">⚠️ Chưa có thông tin shipper cụ thể</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Map & Shipper Info */}
                        <div>
                            {/* Shipper Info */}
                            {trackingData.shipper && (
                                <div className="mb-6">
                                    <h3 className="font-semibold text-lg mb-3">Thông tin shipper</h3>
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <p className="font-medium">{trackingData.shipper.name}</p>
                                        {trackingData.shipper.phone && (
                                            <p className="text-sm text-gray-600 mt-1">
                                                📞 {trackingData.shipper.phone}
                                            </p>
                                        )}
                                        {trackingData.shipper.address && (
                                            <p className="text-sm text-gray-600 mt-1">
                                                📍 {trackingData.shipper.address}
                                            </p>
                                        )}
                                        {trackingData.shipper.location && trackingData.shipper.location.lastUpdated && (
                                            <p className="text-xs text-gray-500 mt-2">
                                                Cập nhật vị trí: {formatDateTime(trackingData.shipper.location.lastUpdated)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* OpenStreetMap */}
                            <div className="mb-6">
                                <h3 className="font-semibold text-lg mb-3">Bản đồ tracking</h3>
                                {trackingData.shipper && trackingData.shipper.location && 
                                 trackingData.shipper.location.latitude && trackingData.shipper.location.longitude ? (
                                    <OSMMap 
                                        shipperLocation={trackingData.shipper.location}
                                        deliveryAddress={trackingData.deliveryAddress}
                                        height="300px"
                                    />
                                ) : (
                                    <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
                                        <div className="text-center text-gray-500">
                                            <div className="text-4xl mb-2">📍</div>
                                            <p>Chưa có thông tin vị trí shipper</p>
                                            <p className="text-sm mt-1">Vị trí sẽ hiển thị khi shipper bắt đầu giao hàng</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Delivery Info */}
                            <div>
                                <h3 className="font-semibold text-lg mb-3">Thông tin giao hàng</h3>
                                <div className="space-y-2 text-sm">
                                    {trackingData.estimateDelivery && (
                                        <p>
                                            <span className="font-medium">Dự kiến giao:</span> {formatDateTime(trackingData.estimateDelivery)}
                                        </p>
                                    )}
                                    {trackingData.trackingNumber && (
                                        <p>
                                            <span className="font-medium">Mã tracking:</span> {trackingData.trackingNumber}
                                        </p>
                                    )}
                                    {trackingData.deliveryAddress && (
                                        <p>
                                            <span className="font-medium">Địa chỉ giao:</span><br/>
                                            {trackingData.deliveryAddress.firstName} {trackingData.deliveryAddress.lastName}<br/>
                                            {trackingData.deliveryAddress.street}, {trackingData.deliveryAddress.city}<br/>
                                            {trackingData.deliveryAddress.state}, {trackingData.deliveryAddress.zipcode}<br/>
                                            {trackingData.deliveryAddress.phone}
                                        </p>
                                    )}
                                    {trackingData.note && (
                                        <p>
                                            <span className="font-medium">Ghi chú:</span> {trackingData.note}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 flex gap-3 justify-center">
                        <button
                            onClick={fetchTrackingData}
                            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        >
                            🔄 Làm mới
                        </button>
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors"
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderTracking;