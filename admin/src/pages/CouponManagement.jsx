import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../config/config';

const CouponManagement = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);
    const [stats, setStats] = useState(null);
    
    const [filters, setFilters] = useState({
        status: 'all',
        search: '',
        page: 1
    });

    const [formData, setFormData] = useState({
        code: '',
        discountType: 'Percent',
        discountValue: '',
        minOrderValue: '',
        maxDiscountAmount: '',
        startDate: '',
        endDate: '',
        usageLimit: '',
        userLimit: '1',
        description: ''
    });

    useEffect(() => {
        fetchCoupons();
        fetchStats();
    }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(backendUrl + '/api/coupon/admin/all', {
                headers: { token },
                params: filters
            });
            
            if (response.data.success) {
                setCoupons(response.data.coupons);
            }
        } catch (error) {
            console.error('Fetch coupons error:', error);
            toast.error('Lỗi khi tải danh sách mã giảm giá');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(backendUrl + '/api/coupon/admin/stats', {
                headers: { token }
            });
            
            if (response.data.success) {
                setStats(response.data.stats);
            }
        } catch (error) {
            console.error('Fetch stats error:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!formData.code.trim()) {
            toast.error('Vui lòng nhập mã giảm giá');
            return;
        }
        
        if (!formData.discountValue || formData.discountValue <= 0) {
            toast.error('Vui lòng nhập giá trị giảm hợp lệ');
            return;
        }
        
        if (formData.discountType === 'Percent' && formData.discountValue > 100) {
            toast.error('Giá trị giảm phần trăm không được vượt quá 100%');
            return;
        }
        
        if (!formData.startDate || !formData.endDate) {
            toast.error('Vui lòng chọn ngày bắt đầu và kết thúc');
            return;
        }
        
        if (new Date(formData.startDate) >= new Date(formData.endDate)) {
            toast.error('Ngày kết thúc phải sau ngày bắt đầu');
            return;
        }
        
        if (!formData.userLimit || formData.userLimit < 1) {
            toast.error('Giới hạn mỗi user phải lớn hơn 0');
            return;
        }
        
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
                return;
            }
            
            const url = editingCoupon 
                ? `${backendUrl}/api/coupon/admin/${editingCoupon._id}`
                : `${backendUrl}/api/coupon/create`;
            
            const method = editingCoupon ? 'put' : 'post';
            
            console.log('Submitting coupon:', formData);
            console.log('URL:', url);
            console.log('Token:', token ? 'Token exists' : 'No token');
            
            const response = await axios[method](url, formData, {
                headers: { token }
            });
            
            console.log('Response:', response.data);
            
            if (response.data.success) {
                toast.success(editingCoupon ? 'Cập nhật mã giảm giá thành công' : 'Tạo mã giảm giá thành công');
                setShowCreateModal(false);
                setEditingCoupon(null);
                resetForm();
                fetchCoupons();
                fetchStats();
            } else {
                toast.error(response.data.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Submit error:', error);
            if (error.response) {
                console.error('Error response:', error.response.data);
                toast.error(error.response.data.message || 'Lỗi từ server');
            } else if (error.request) {
                console.error('No response received:', error.request);
                toast.error('Không thể kết nối đến server');
            } else {
                toast.error('Có lỗi xảy ra khi gửi yêu cầu');
            }
        }
    };

    const handleEdit = (coupon) => {
        setEditingCoupon(coupon);
        setFormData({
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue.toString(),
            minOrderValue: coupon.minOrderValue.toString(),
            maxDiscountAmount: coupon.maxDiscountAmount ? coupon.maxDiscountAmount.toString() : '',
            startDate: new Date(coupon.startDate).toISOString().split('T')[0],
            endDate: new Date(coupon.endDate).toISOString().split('T')[0],
            usageLimit: coupon.usageLimit ? coupon.usageLimit.toString() : '',
            userLimit: coupon.userLimit.toString(),
            description: coupon.description || ''
        });
        setShowCreateModal(true);
    };

    const handleDelete = async (couponId) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa mã giảm giá này?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(`${backendUrl}/api/coupon/admin/${couponId}`, {
                headers: { token }
            });
            
            if (response.data.success) {
                toast.success('Xóa mã giảm giá thành công');
                fetchCoupons();
                fetchStats();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Có lỗi xảy ra khi xóa');
        }
    };

    const resetForm = () => {
        setFormData({
            code: '',
            discountType: 'Percent',
            discountValue: '',
            minOrderValue: '',
            maxDiscountAmount: '',
            startDate: '',
            endDate: '',
            usageLimit: '',
            userLimit: '1',
            description: ''
        });
    };

    const getStatusBadge = (coupon) => {
        const now = new Date();
        const startDate = new Date(coupon.startDate);
        const endDate = new Date(coupon.endDate);
        
        if (coupon.status === 'Disabled') {
            return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">Đã tắt</span>;
        }
        
        if (endDate < now) {
            return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Hết hạn</span>;
        }
        
        if (startDate > now) {
            return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">Chờ kích hoạt</span>;
        }
        
        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800">Hết lượt</span>;
        }
        
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Hoạt động</span>;
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-6">

                
                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg shadow border border-blue-200 hover:shadow-md transition-shadow duration-200">
                            <h3 className="text-sm font-medium text-blue-700">Tổng mã giảm giá</h3>
                            <p className="text-2xl font-bold text-blue-900">
                                {stats.byStatus.reduce((sum, s) => sum + s.count, 0)}
                            </p>
                        </div>
                        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg shadow border border-green-200 hover:shadow-md transition-shadow duration-200">
                            <h3 className="text-sm font-medium text-green-700">Đang hoạt động</h3>
                            <p className="text-2xl font-bold text-green-900">
                                {stats.byStatus.find(s => s._id === 'Active')?.count || 0}
                            </p>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-50 to-orange-100 p-4 rounded-lg shadow border border-yellow-200 hover:shadow-md transition-shadow duration-200">
                            <h3 className="text-sm font-medium text-yellow-700">Sắp hết hạn</h3>
                            <p className="text-2xl font-bold text-yellow-900">
                                {stats.expiringSoon}
                            </p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg shadow border border-purple-200 hover:shadow-md transition-shadow duration-200">
                            <h3 className="text-sm font-medium text-purple-700">Tổng lượt sử dụng</h3>
                            <p className="text-2xl font-bold text-purple-900">
                                {stats.byStatus.reduce((sum, s) => sum + s.totalUsed, 0)}
                            </p>
                        </div>
                    </div>
                )}

                {/* Filters and Actions */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex gap-4 flex-1">
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
                            className="border border-gray-300 rounded-lg px-3 py-2"
                        >
                            <option value="all">Tất cả trạng thái</option>
                            <option value="Active">Hoạt động</option>
                            <option value="Expired">Hết hạn</option>
                            <option value="Disabled">Đã tắt</option>
                        </select>
                        
                        <input
                            type="text"
                            placeholder="Tìm kiếm mã giảm giá..."
                            value={filters.search}
                            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
                            className="border border-gray-300 rounded-lg px-3 py-2 flex-1"
                        />
                    </div>
                    
                    <button
                        onClick={() => {
                            setShowCreateModal(true);
                            setEditingCoupon(null);
                            resetForm();
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                    >
                        <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v8m4-4H8" />
                        </svg>
                        Tạo mã giảm giá mới
                    </button>
                </div>
            </div>

            {/* Coupons Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Mã
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Loại giảm giá
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Giá trị
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Sử dụng
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thời hạn
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Trạng thái
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thao tác
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center">
                                            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                            <span className="ml-2">Đang tải...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : coupons.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                                        Không có mã giảm giá nào
                                    </td>
                                </tr>
                            ) : (
                                coupons.map((coupon) => (
                                    <tr key={coupon._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-medium text-gray-900">{coupon.code}</div>
                                            {coupon.description && (
                                                <div className="text-sm text-gray-500">{coupon.description}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {coupon.discountType === 'Percent' ? 'Phần trăm' : 
                                             coupon.discountType === 'FixedAmount' ? 'Số tiền cố định' : 
                                             'Miễn phí vận chuyển'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {coupon.discountType === 'Percent' ? 
                                                `${coupon.discountValue}%` : 
                                                coupon.discountType === 'FixedAmount' ?
                                                `${coupon.discountValue.toLocaleString()}đ` :
                                                'Miễn phí ship'
                                            }
                                            {coupon.minOrderValue > 0 && (
                                                <div className="text-xs text-gray-500">
                                                    Đơn tối thiểu: {coupon.minOrderValue.toLocaleString()}đ
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {coupon.usedCount} / {coupon.usageLimit || '∞'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            <div>{new Date(coupon.startDate).toLocaleDateString('vi-VN')}</div>
                                            <div className="text-gray-500">đến {new Date(coupon.endDate).toLocaleDateString('vi-VN')}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(coupon)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button
                                                onClick={() => handleEdit(coupon)}
                                                className="text-blue-600 hover:text-blue-900 mr-4"
                                            >
                                                Sửa
                                            </button>
                                            <button
                                                onClick={() => handleDelete(coupon._id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-screen overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">
                            {editingCoupon ? 'Sửa mã giảm giá' : 'Tạo mã giảm giá mới'}
                        </h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Mã giảm giá *
                                    </label>
                                    <input
                                        type="text"
                                        name="code"
                                        value={formData.code}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="VD: SAVE10"
                                        required
                                        style={{ textTransform: 'uppercase' }}
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Loại giảm giá *
                                    </label>
                                    <select
                                        name="discountType"
                                        value={formData.discountType}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        required
                                    >
                                        <option value="Percent">Phần trăm</option>
                                        <option value="FixedAmount">Số tiền cố định</option>
                                        <option value="FreeShipping">Miễn phí vận chuyển</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Giá trị giảm *
                                    </label>
                                    <input
                                        type="number"
                                        name="discountValue"
                                        value={formData.discountValue}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder={formData.discountType === 'Percent' ? '10' : '50000'}
                                        required
                                        min="0"
                                        max={formData.discountType === 'Percent' ? '100' : ''}
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Đơn hàng tối thiểu
                                    </label>
                                    <input
                                        type="number"
                                        name="minOrderValue"
                                        value={formData.minOrderValue}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="0"
                                        min="0"
                                    />
                                </div>
                                
                                {formData.discountType === 'Percent' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Giảm tối đa
                                        </label>
                                        <input
                                            type="number"
                                            name="maxDiscountAmount"
                                            value={formData.maxDiscountAmount}
                                            onChange={handleInputChange}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                            placeholder="100000"
                                            min="0"
                                        />
                                    </div>
                                )}
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Ngày bắt đầu *
                                    </label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={formData.startDate}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Ngày kết thúc *
                                    </label>
                                    <input
                                        type="date"
                                        name="endDate"
                                        value={formData.endDate}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Giới hạn tổng lượt sử dụng
                                    </label>
                                    <input
                                        type="number"
                                        name="usageLimit"
                                        value={formData.usageLimit}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        placeholder="Để trống = không giới hạn"
                                        min="1"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Giới hạn mỗi user *
                                    </label>
                                    <input
                                        type="number"
                                        name="userLimit"
                                        value={formData.userLimit}
                                        onChange={handleInputChange}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                        required
                                        min="1"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Mô tả
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                    rows="3"
                                    placeholder="Mô tả về mã giảm giá..."
                                />
                            </div>
                            
                            <div className="flex justify-end gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateModal(false);
                                        setEditingCoupon(null);
                                        resetForm();
                                    }}
                                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    {editingCoupon ? 'Cập nhật' : 'Tạo mã'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CouponManagement;
