import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const InventoryManagement = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [outOfStockItems, setOutOfStockItems] = useState([]);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [restockData, setRestockData] = useState({
    size: '',
    quantity: '',
    note: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [summary, setSummary] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalValue: 0
  });

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

  // ===== FETCH DATA =====
  const fetchInventoryData = useCallback(async () => {
    try {
      setLoading(true);
      const [inventoryRes, summaryRes, lowStockRes, outOfStockRes] = await Promise.all([
        axios.get(`${backendUrl}/api/inventory`, { headers: { token } }),
        axios.get(`${backendUrl}/api/inventory/reports/summary`, { headers: { token } }),
        axios.get(`${backendUrl}/api/inventory/low-stock?threshold=5`, { headers: { token } }),
        axios.get(`${backendUrl}/api/inventory/out-of-stock`, { headers: { token } })
      ]);

      if (inventoryRes.data.success) {
        setProducts(inventoryRes.data.data || []);
      }
      
      if (summaryRes.data.success) {
        setSummary(summaryRes.data.data || {});
      }

      if (lowStockRes.data.success) {
        setLowStockItems(lowStockRes.data.data || []);
      }

      if (outOfStockRes.data.success) {
        setOutOfStockItems(outOfStockRes.data.data || []);
      }

    } catch (error) {
      console.error('Error fetching inventory data:', error);
      toast.error('Không thể tải dữ liệu kho');
    } finally {
      setLoading(false);
    }
  }, [token, backendUrl]);

  useEffect(() => {
    if (token) {
      fetchInventoryData();
    }
  }, [token, fetchInventoryData]);

  // ===== RESTOCK FUNCTIONS =====
  const handleRestockProduct = async () => {
    try {
      if (!selectedProduct || !restockData.size || !restockData.quantity) {
        toast.error('Vui lòng điền đầy đủ thông tin');
        return;
      }

      const quantity = parseInt(restockData.quantity);
      if (quantity <= 0) {
        toast.error('Số lượng phải lớn hơn 0');
        return;
      }

      const response = await axios.post(
        `${backendUrl}/api/inventory/restock`,
        {
          productId: selectedProduct._id,
          size: restockData.size,
          quantity: quantity,
          note: restockData.note || 'Nhập hàng từ admin'
        },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        setShowRestockModal(false);
        setRestockData({ size: '', quantity: '', note: '' });
        setSelectedProduct(null);
        fetchInventoryData(); // Refresh data
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error restocking product:', error);
      toast.error('Lỗi khi nhập hàng');
    }
  };

  const openRestockModal = (product) => {
    setSelectedProduct(product);
    setShowRestockModal(true);
    setRestockData({ size: '', quantity: '', note: '' });
  };

  // ===== FILTER AND SEARCH =====
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getStockStatus = (product) => {
    const totalStock = product.totalStock || product.stock || 0;
    if (totalStock === 0) return { text: 'Hết hàng', color: 'text-red-600', bg: 'bg-red-100' };
    if (totalStock <= 5) return { text: 'Sắp hết', color: 'text-orange-600', bg: 'bg-orange-100' };
    return { text: 'Còn hàng', color: 'text-green-600', bg: 'bg-green-100' };
  };

  // ===== RENDER COMPONENTS =====



  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 py-6">

      {/* Simple Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-4 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center mb-2">
            <svg className="h-8 w-8 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <div className="text-2xl font-bold text-blue-900">{summary.totalProducts || products.length}</div>
          </div>
          <div className="text-sm text-blue-700 font-medium">Sản phẩm</div>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200 p-4 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center mb-2">
            <svg className="h-8 w-8 text-orange-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-2xl font-bold text-orange-900">{lowStockItems.length}</div>
          </div>
          <div className="text-sm text-orange-700 font-medium">Sắp hết</div>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg border border-red-200 p-4 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center mb-2">
            <svg className="h-8 w-8 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
              <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <div className="text-2xl font-bold text-red-900">{outOfStockItems.length}</div>
          </div>
          <div className="text-sm text-red-700 font-medium">Hết hàng</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 p-4 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center mb-2">
            <svg className="h-8 w-8 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <div className="text-lg font-bold text-green-900">
              {summary.totalValue ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(summary.totalValue) : '0 VND'}
            </div>
          </div>
          <div className="text-sm text-green-700 font-medium">Tổng giá trị</div>
        </div>
      </div>

      {/* Simple Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Simple Products Table */}
      <div className="bg-white rounded-lg border">
        {filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tồn kho
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giá
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Danh mục
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.map(product => {
                  const stockStatus = getStockStatus(product);
                  const totalStock = product.totalStock || product.stock || 0;
                  
                  return (
                    <tr key={product._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-500">SKU: {product.sku}</div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${stockStatus.bg} ${stockStatus.color}`}>
                          {stockStatus.text}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="font-semibold">{totalStock}</div>
                        {product.stockBySize && product.stockBySize.length > 0 && (
                          <div className="text-xs text-gray-500 mt-1">
                            {product.stockBySize.map(sizeStock => (
                              <span key={sizeStock.size} className="mr-2">
                                {sizeStock.size}: {sizeStock.quantity}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.category}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => openRestockModal(product)}
                          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                        
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Không tìm thấy sản phẩm</h3>
            <p className="text-gray-600">Không có sản phẩm nào khớp với từ khóa tìm kiếm.</p>
          </div>
        )}
      </div>

      {/* Simple Restock Modal */}
      {showRestockModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md">

            {/* Simple Header */}
            <div className="bg-blue-600 text-white p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Nhập hàng</h2>
                <button
                  onClick={() => setShowRestockModal(false)}
                  className="text-white hover:bg-blue-700 p-1 rounded"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Simple Content */}
            <div className="p-6">
              {/* Product Info */}
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900">{selectedProduct.name}</h3>
                <p className="text-sm text-gray-600">SKU: {selectedProduct.sku}</p>
                <p className="text-sm text-gray-600">Tồn kho hiện tại: {selectedProduct.totalStock || selectedProduct.stock || 0}</p>
              </div>

              {/* Size Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Chọn Size</label>
                <div className="grid grid-cols-3 gap-2">
                  {selectedProduct.sizes?.map(size => (
                    <button
                      key={size}
                      onClick={() => setRestockData(prev => ({ ...prev, size }))}
                      className={`p-2 border rounded text-sm font-medium transition-colors ${
                        restockData.size === size
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Số lượng</label>
                <input
                  type="number"
                  min="1"
                  value={restockData.quantity}
                  onChange={(e) => setRestockData(prev => ({ ...prev, quantity: e.target.value }))}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0"
                />
              </div>

              {/* Simple Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowRestockModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleRestockProduct}
                  disabled={!restockData.size || !restockData.quantity}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Nhập hàng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default InventoryManagement;
