import React, { useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

export default function SimpleDashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    revenueChart: [],
    orderStatusChart: [],
    paymentMethodChart: [],
    topProducts: [],
    recentOrders: [],
    lowStockProducts: [],
    notifications: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const [
        orderStatsResponse,
        userStatsResponse,
        productStatsResponse,
        recentOrdersResponse,
        lowStockResponse,
        outOfStockResponse
      ] = await Promise.all([
        fetch(`${API}/api/order/stats`, {
          headers: { 'Content-Type': 'application/json', 'token': token }
        }),
        fetch(`${API}/api/user/total-users`, {
          headers: { 'Content-Type': 'application/json', 'token': token }
        }),
        fetch(`${API}/api/product/list`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json', 'token': token }
        }),
        fetch(`${API}/api/order/list`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'token': token },
          body: JSON.stringify({})
        }),
        fetch(`${API}/api/inventory/low-stock?threshold=20`, {
          headers: { 'Content-Type': 'application/json', 'token': token }
        }),
        fetch(`${API}/api/inventory/out-of-stock`, {
          headers: { 'Content-Type': 'application/json', 'token': token }
        })
      ]);

      const orderData = orderStatsResponse.ok ? await orderStatsResponse.json() : {};
      const userData = userStatsResponse.ok ? await userStatsResponse.json() : {};
      const productData = productStatsResponse.ok ? await productStatsResponse.json() : {};
      const ordersListData = recentOrdersResponse.ok ? await recentOrdersResponse.json() : {};
      const lowStockData = lowStockResponse.ok ? await lowStockResponse.json() : {};
      const outOfStockData = outOfStockResponse.ok ? await outOfStockResponse.json() : {};

      const processedStats = processRealData(orderData, userData, productData, ordersListData, lowStockData, outOfStockData);
      setStats(processedStats);

      setError(null);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Lỗi kết nối đến server');
      setStats({});
    } finally {
      setLoading(false);
    }
  }, []);

  const processRealData = (orderData, userData, productData, ordersListData, lowStockData, outOfStockData) => {
    const totalRevenue = orderData.totalRevenue || 0;
    const totalOrders = orderData.totalOrders || 0;
    const totalProducts = productData.products ? productData.products.length : 0;
    const totalCustomers = userData.totalUsers || 0;

    const revenueChart = orderData.last7Days || [];

    const orderStatusData = orderData.byStatus || [];
    const orderStatusChart = orderStatusData.map(status => ({
      status: getStatusInVietnamese(status._id),
      count: status.count,
      color: getStatusColor(status._id)
    }));

    const topProducts = [];
    const paymentMethodChart = generatePaymentMethodChart(orderData.byPaymentMethod || []);
    const recentOrders = processRecentOrders(ordersListData.orders || []);
    const lowStockProducts = processLowStockProducts(lowStockData.data || [], outOfStockData.data || []);

    const notifications = generateNotificationsFromData({
      lowStockCount: (lowStockData.data?.length || 0) + (outOfStockData.data?.length || 0),
      pendingOrdersCount: orderStatusData.find(s => s._id === 'pending')?.count || 0,
      totalRevenue: totalRevenue
    });

    return {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      revenueChart,
      orderStatusChart,
      paymentMethodChart,
      topProducts,
      recentOrders,
      lowStockProducts,
      notifications
    };
  };

  const getStatusInVietnamese = (status) => {
    const statusMap = {
      'pending': 'Chờ xác nhận',
      'processing': 'Đang xử lý',
      'shipped': 'Đang giao',
      'delivered': 'Đã giao',
      'cancelled': 'Đã hủy',
      'Order Placed': 'Đã đặt hàng'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      'pending': '#ff6b6b',
      'processing': '#ffa726',
      'shipped': '#42a5f5',
      'delivered': '#66bb6a',
      'cancelled': '#ab47bc',
      'Order Placed': '#26c6da'
    };
    return colorMap[status] || '#78909c';
  };

  const getPaymentMethodName = (method) => {
    const methodMap = {
      'COD': 'Thanh toán khi nhận hàng',
      'Momo': 'Ví Momo',
      'VNPay': 'VNPay',
      'Stripe': 'Stripe',
      'ZaloPay': 'ZaloPay',
      'BankTransfer': 'Chuyển khoản ngân hàng'
    };
    return methodMap[method] || method;
  };

  const getPaymentMethodColor = (method) => {
    const colorMap = {
      'COD': '#22c55e', // Green
      'Momo': '#f59e0b', // Amber
      'VNPay': '#3b82f6', // Blue
      'Stripe': '#8b5cf6', // Purple
      'ZaloPay': '#06b6d4', // Cyan
      'BankTransfer': '#ef4444' // Red
    };
    return colorMap[method] || '#6b7280'; // Grey fallback
  };

  const generatePaymentMethodChart = (paymentMethodData) => {
    if (paymentMethodData && paymentMethodData.length > 0) {
      return paymentMethodData.map(method => ({
        method: getPaymentMethodName(method._id),
        revenue: method.totalRevenue || 0,
        count: method.count || 0,
        color: getPaymentMethodColor(method._id)
      }));
    }
    return [];
  };

  const processRecentOrders = (orders) => {
    return orders.slice(0, 10).map(order => ({
      id: `#${order._id?.slice(-6) || 'ORD-' + Math.random().toString(36).substr(2, 6)}`,
      customer: order.address?.firstName + ' ' + order.address?.lastName || 'Khách hàng',
      total: order.amount || 0,
      status: getStatusInVietnamese(order.status || 'pending'),
      products: order.items ? order.items.map(p => ({
        name: p.name || 'Sản phẩm',
        image: p.image || '/placeholder-product.png'
      })) : [],
      time: formatTimeAgo(order.date || new Date())
    }));
  };

  const processLowStockProducts = (lowStockItems, outOfStockItems) => {
    const processedItems = [];

    // Xử lý sản phẩm sắp hết hàng
    lowStockItems.forEach(product => {
      processedItems.push({
        name: product.name || 'Sản phẩm',
        stock: product.currentStock || 0,
        threshold: product.threshold || 20,
        status: 'Cảnh báo',
        size: product.size || null, // Thêm thông tin size
        type: product.type || 'total' // 'total' hoặc 'size'
      });
    });

    // Xử lý sản phẩm hết hàng
    outOfStockItems.forEach(product => {
      processedItems.push({
        name: product.name || 'Sản phẩm',
        stock: 0,
        threshold: product.threshold || 20,
        status: 'Nguy hiểm',
        size: product.size || null, // Thêm thông tin size
        type: product.type || 'total' // 'total' hoặc 'size'
      });
    });

    // Giới hạn tối đa 10 sản phẩm để hiển thị
    return processedItems.slice(0, 10);
  };

  const generateNotificationsFromData = ({ lowStockCount, pendingOrdersCount, totalRevenue }) => {
    const notifications = [];
    let notifId = 1;

    if (pendingOrdersCount > 0) {
      notifications.push({
        id: notifId++,
        type: 'order',
        message: `Có ${pendingOrdersCount} đơn hàng mới cần xử lý`,
        time: '5 phút trước',
        urgent: true
      });
    }

    if (lowStockCount > 0) {
      notifications.push({
        id: notifId++,
        type: 'stock',
        message: `${lowStockCount} sản phẩm sắp hết hàng hoặc đã hết hàng cần nhập thêm`,
        time: '1 giờ trước',
        urgent: true
      });
    }

    if (totalRevenue > 10000000) {
      notifications.push({
        id: notifId++,
        type: 'achievement',
        message: `Doanh thu đã vượt 10 triệu VND!`,
        time: '2 giờ trước',
        urgent: false
      });
    }

    return notifications;
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return 'Vừa xong';
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} giờ trước`;
    return date.toLocaleDateString('vi-VN');
  };

  // Khởi tạo
  useEffect(() => {
    fetchDashboardData();

    // Auto refresh mỗi 30 giây
    const interval = setInterval(fetchDashboardData, 30000);

    // Socket.io để nhận cập nhật real-time
    const socket = io(API, { withCredentials: true });
    socketRef.current = socket;

    socket.emit('auth', { role: 'admin' });

    socket.on('stats:update', (newData) => {
      setStats(prevStats => ({ ...prevStats, ...newData }));
    });

    return () => {
      clearInterval(interval);
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <div style={{ 
        padding: '24px', 
        backgroundColor: '#f9fafb', 
        minHeight: '100vh' 
      }}>
        <div style={{ textAlign: 'center', paddingTop: '100px' }}>
          <div style={{ 
            fontSize: '18px', 
            color: '#6b7280',
            marginBottom: '16px'
          }}>
            Đang tải dashboard...
          </div>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f4f6',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-red-500">⚠️</span>
              <span className="text-red-700">{error}</span>
            </div>
          </div>
        )}

        {/* Overview Cards */}
        <OverviewCards stats={stats} />

        {/* Advanced Charts Section */}
        <AdvancedChartsSection stats={stats} />

        {/* Data Tables */}
        <DataTables stats={stats} />

        {/* Quick Notifications */}
        <QuickNotifications stats={stats} />
      </div>
    </div>
  );
}

// 1. Component Số liệu tổng quan
const OverviewCards = ({ stats }) => {
  const cards = [
    {
      title: 'Tổng Doanh Thu',
      value: `${new Intl.NumberFormat('vi-VN').format(stats.totalRevenue || 0)} ₫`,
      icon: '💰',
      bgColor: 'bg-gradient-to-br from-green-50 to-green-100',
      borderColor: 'border-green-200',
      iconColor: 'text-green-600',
      titleColor: 'text-green-700'
    },
    {
      title: 'Số Đơn Hàng',
      value: new Intl.NumberFormat('vi-VN').format(stats.totalOrders),
      icon: '📦',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-700'
    },
    {
      title: 'Số Sản Phẩm',
      value: new Intl.NumberFormat('vi-VN').format(stats.totalProducts),
      icon: '🏷️',
      bgColor: 'bg-gradient-to-br from-orange-50 to-orange-100',
      borderColor: 'border-orange-200',
      iconColor: 'text-orange-600',
      titleColor: 'text-orange-700'
    },
    {
      title: 'Số Khách Hàng',
      value: new Intl.NumberFormat('vi-VN').format(stats.totalCustomers),
      icon: '👥',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100',
      borderColor: 'border-purple-200',
      iconColor: 'text-purple-600',
      titleColor: 'text-purple-700'
    }
  ];

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <div
            key={index}
            className={`${card.bgColor} rounded-xl shadow-sm ${card.borderColor} border p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className={`text-sm font-medium ${card.titleColor} mb-1`}>{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`text-3xl ${card.iconColor} ml-4`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
const AdvancedChartsSection = ({ stats }) => {
  return (
    <div className="mb-8">
      {/* Biểu đồ Doanh Thu Theo Thời Gian - chiếm một hàng riêng */}
      <div className="mb-6">
        <ChartCard title="Doanh Thu Theo Thời Gian">
          <RevenueAreaChart data={stats.revenueChart} />
        </ChartCard>
      </div>

      {/* Hai biểu đồ còn lại ở hàng dưới */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2. Biểu đồ Tỉ Lệ Trạng Thái Đơn Hàng */}
        <ChartCard title="Tỉ Lệ Trạng Thái Đơn Hàng">
          <OrderStatusPieChart data={stats.orderStatusChart} />
        </ChartCard>

        {/* 3. Biểu đồ Doanh Thu Theo Phương Thức Thanh Toán */}
        <ChartCard title="Doanh Thu Theo Phương Thức Thanh Toán">
          <PaymentMethodChart data={stats.paymentMethodChart} />
        </ChartCard>
      </div>
    </div>
  );
};

// 3. Component Bảng dữ liệu
const DataTables = ({ stats }) => {
  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bảng đơn hàng mới nhất */}
        <TableCard title="Đơn Hàng Mới Nhất">
          <RecentOrdersTable data={stats.recentOrders} />
        </TableCard>

        {/* Bảng sản phẩm sắp hết hàng */}
        <TableCard title="Sản Phẩm Sắp Hết Hàng">
          <LowStockTable data={stats.lowStockProducts} />
        </TableCard>
      </div>
    </div>
  );
};

// 4. Component Thông báo nhanh
const QuickNotifications = ({ stats }) => {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Thông Báo</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden max-h-96">
        <div className="overflow-y-auto">
          {stats.notifications && stats.notifications.length > 0 ? (
            stats.notifications.slice(0, 5).map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border-b border-gray-100 last:border-b-0 ${
                  notification.urgent ? 'bg-yellow-50' : 'bg-white hover:bg-gray-50'
                } transition-colors`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-lg">
                    {notification.type === 'order' ? '📦' :
                     notification.type === 'stock' ? '⚠️' :
                     notification.type === 'delivery' ? '🚚' : '📢'}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500">
                      {notification.time}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              <div className="text-2xl mb-2">📭</div>
              <p className="text-sm">Không có thông báo nào</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper Components
const ChartCard = ({ title, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
    <div className="h-80 flex items-center justify-center">
      {children}
    </div>
  </div>
);

const TableCard = ({ title, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    </div>
    <div className="p-0">
      {children}
    </div>
  </div>
);

// Chart Components (Simple implementations)
const RevenueAreaChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{ 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        color: '#6b7280' 
      }}>
        Không có dữ liệu
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip formatter={(value) => [new Intl.NumberFormat('vi-VN').format(value) + ' VND', 'Doanh thu']} />
        <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

const OrderStatusPieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{ 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        color: '#6b7280' 
      }}>
        Không có dữ liệu
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);
  
  // Calculate the segments of the pie chart
  const segments = [];
  let currentAngle = 0;
  
  data.forEach(item => {
    const percentage = (item.count / total);
    const angle = percentage * 360;
    segments.push({
      ...item,
      percentage: (percentage * 100).toFixed(1),
      startAngle: currentAngle,
      endAngle: currentAngle + angle
    });
    currentAngle += angle;
  });

  const chartSize = 240; // The size of the pie chart
  const centerX = chartSize / 2;
  const centerY = chartSize / 2;
  const radius = chartSize / 2;

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      gap: '30px'
    }}>
      {/* Pie Chart */}
      <div style={{
        position: 'relative',
        width: `${chartSize}px`,
        height: `${chartSize}px`,
      }}>
        <svg width={chartSize} height={chartSize} viewBox={`0 0 ${chartSize} ${chartSize}`}>
          {segments.map((segment, index) => {
            // Convert angles to radians for the SVG arc
            const startAngle = (segment.startAngle * Math.PI) / 180;
            const endAngle = (segment.endAngle * Math.PI) / 180;
            
            // Calculate the SVG arc path
            const x1 = centerX + radius * Math.cos(startAngle);
            const y1 = centerY + radius * Math.sin(startAngle);
            const x2 = centerX + radius * Math.cos(endAngle);
            const y2 = centerY + radius * Math.sin(endAngle);
            
            // Determine if the arc should be drawn as a large arc (> 180 degrees)
            const largeArcFlag = segment.endAngle - segment.startAngle > 180 ? 1 : 0;
            
            // Create the SVG path for the pie segment
            const pathData = `
              M ${centerX},${centerY}
              L ${x1},${y1}
              A ${radius},${radius} 0 ${largeArcFlag},1 ${x2},${y2}
              Z
            `;
            
            return (
              <path
                key={index}
                d={pathData}
                fill={segment.color}
                stroke="white"
                strokeWidth="1"
                onMouseEnter={(e) => {
                  e.target.style.opacity = 0.8;
                }}
                onMouseLeave={(e) => {
                  e.target.style.opacity = 1;
                }}
              />
            );
          })}
        </svg>
      </div>
      
      {/* Legend */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        gap: '14px',
        marginLeft: '20px'
      }}>
        {segments.map((item, index) => {
          return (
            <div key={index} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px'
            }}>
              <div style={{
                width: '20px',
                height: '20px',
                backgroundColor: item.color,
                borderRadius: '4px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }} />
              <div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                  {item.status}
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>
                  {item.count} ({item.percentage}%)
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TopProductsBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280'
      }}>
        Không có dữ liệu sản phẩm bán chạy
      </div>
    );
  }

  // Filter out invalid data and ensure sold is a number
  const validData = data.filter(product => 
    product && 
    typeof product.name === 'string' && 
    typeof product.sold === 'number' && 
    !isNaN(product.sold) &&
    product.sold > 0
  );

  if (validData.length === 0) {
    return (
      <div style={{ 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        color: '#6b7280' 
      }}>
        Không có dữ liệu hợp lệ
      </div>
    );
  }

  const maxSold = Math.max(...validData.map(d => d.sold));

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      gap: '12px',
      padding: '10px',
      overflowY: 'auto'
    }}>
      {validData.slice(0, 5).map((product, index) => {
        const width = maxSold > 0 ? (product.sold / maxSold) * 100 : 0;
        return (
          <div key={index} style={{ 
            display: 'flex', 
            alignItems: 'center',
            gap: '16px',
            padding: '16px',
            backgroundColor: index % 2 === 0 ? '#f9fafb' : 'white',
            borderRadius: '10px',
            border: '1px solid #f3f4f6',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            {/* Product Image */}
            <div style={{
              width: '50px',
              height: '50px',
              borderRadius: '8px',
              overflow: 'hidden',
              backgroundColor: '#e5e7eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {product.image ? (
                <img 
                  src={product.image} 
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div style={{
                display: product.image ? 'none' : 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#6b7280',
                fontSize: '20px'
              }}>
                📦
              </div>
            </div>

            {/* Product Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '4px'
              }}>
                <div style={{ 
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#1f2937',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {product.name || 'Sản phẩm không tên'}
                </div>
                {product.isBestSeller && (
                  <span style={{
                    backgroundColor: '#fbbf24',
                    color: '#92400e',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    BEST SELLER
                  </span>
                )}
              </div>
              <div style={{
                fontSize: '14px',
                color: '#6b7280',
                fontWeight: '500'
              }}>
                {new Intl.NumberFormat('vi-VN').format(product.price || 0)} VND
              </div>
            </div>

            {/* Sales Bar */}
            <div style={{ 
              flex: 1,
              height: '32px',
              backgroundColor: '#f3f4f6',
              borderRadius: '16px',
              overflow: 'hidden',
              position: 'relative',
              minWidth: '120px'
            }}>
              <div style={{
                width: `${width}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #3b82f6, #1d4ed8)',
                borderRadius: '16px',
                transition: 'width 0.8s ease'
              }} />
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '12px',
                transform: 'translateY(-50%)',
                fontSize: '14px',
                color: 'white',
                fontWeight: '700',
                textShadow: '0 1px 2px rgba(0,0,0,0.5)'
              }}>
                {product.sold}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Payment Method Chart Component
const PaymentMethodChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{ 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        color: '#6b7280' 
      }}>
        Không có dữ liệu phương thức thanh toán
      </div>
    );
  }

  // Filter out invalid data
  const validData = data.filter(method => 
    method && 
    typeof method.method === 'string' && 
    typeof method.revenue === 'number' && 
    method.revenue > 0
  );

  if (validData.length === 0) {
    return (
      <div style={{ 
        height: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        color: '#6b7280' 
      }}>
        Không có dữ liệu hợp lệ
      </div>
    );
  }

  // Prepare data for bar chart
  const chartData = validData.map(method => ({
    method: method.method.length > 15 ? method.method.substring(0, 15) + '...' : method.method,
    fullMethod: method.method,
    revenue: method.revenue,
    count: method.count,
    color: method.color
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="method" 
          angle={-45} 
          textAnchor="end" 
          height={80}
          fontSize={12}
        />
        <YAxis 
          tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
          fontSize={12}
        />
        <Tooltip 
          formatter={(value) => [
            new Intl.NumberFormat('vi-VN').format(value) + ' VND', 
            'Doanh thu'
          ]}
          labelFormatter={(label) => {
            const item = chartData.find(d => d.method === label);
            return item ? item.fullMethod : label;
          }}
        />
        <Bar 
          dataKey="revenue" 
          fill="#3b82f6"
          radius={[4, 4, 0, 0]}
        >
          {chartData.map((entry, index) => (
            <Bar key={`cell-${index}`} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

// Table Components
const RecentOrdersTable = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{
        padding: '60px 40px',
        textAlign: 'center',
        color: '#6b7280',
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        borderRadius: '12px',
        margin: '20px',
        minHeight: '700px',
        maxHeight: '700px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>
          <div style={{
            fontSize: '48px',
            marginBottom: '16px',
            opacity: 0.6
          }}>
            📦
          </div>
          <div style={{
            fontSize: '18px',
            fontWeight: '600',
            marginBottom: '8px',
            color: '#374151'
          }}>
            Không có đơn hàng mới! 🎉
          </div>
          <div style={{
            fontSize: '14px',
            color: '#9ca3af'
          }}>
            Chưa có đơn hàng nào được đặt gần đây
          </div>
        </div>
      </div>
    );
  }
  const getStatusBadge = (status) => {
    let color = '#e0f7e9', text = '#22c55e';
    if (status.includes('Chờ') || status.includes('Pending')) { color = '#fff7e6'; text = '#f59e0b'; }
    if (status.includes('hủy') || status.includes('Cancel')) { color = '#ffeaea'; text = '#ef4444'; }
    if (status.includes('Đang')) { color = '#e6f0ff'; text = '#3b82f6'; }
    return { color, text };
  };
  return (
    <div style={{
      padding: '15px',
      background: 'linear-gradient(135deg, #fefefe 0%, #f8fafc 100%)',
      minHeight: '500px',
      maxHeight: '500px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        paddingRight: '4px'
      }}>
        <div style={{ overflowX: 'auto', borderRadius: 12, boxShadow: '0 2px 8px rgba(56,112,255,0.04)', background: '#fff' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 500 }}>
            <thead>
              <tr style={{ background: '#f9fafb', color: '#22223b', fontWeight: 600, fontSize: 13 }}>
                <th style={{ padding: '12px 10px', textAlign: 'left', borderTopLeftRadius: 12 }}>Khách hàng</th>
                <th style={{ padding: '12px 10px', textAlign: 'left' }}>Sản phẩm</th>
                <th style={{ padding: '12px 10px', textAlign: 'left' }}>Tổng tiền</th>
                <th style={{ padding: '12px 10px', textAlign: 'left', borderTopRightRadius: 12 }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {data.map((order, idx) => {
                const badge = getStatusBadge(order.status);
                return (
                  <tr key={order.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background 0.2s', background: idx%2===0?'#fff':'#fcfcfd' }}>
                    {/* Product cell */}
                    <td style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: 10, minWidth: 140 }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#22223b', fontSize: 13 }}>{order.customer}</div>
                        <div style={{ fontSize: 11, color: '#7c7c7c' }}>{order.id}</div>
                      </div>
                    </td>
                    {/* Sản phẩm đã mua */}
                    <td style={{ padding: '10px', color: '#374151', fontWeight: 500 }}>
                      {order.products && order.products.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          {order.products.slice(0, 2).map((product, idx) => (
                            <span key={idx} style={{ fontSize: '12px' }}>
                              {product.name}
                            </span>
                          ))}
                          {order.products.length > 2 && (
                            <span style={{ fontSize: '11px', color: '#6b7280' }}>
                              +{order.products.length - 2} sản phẩm khác
                            </span>
                          )}
                        </div>
                      ) : 'Không có sản phẩm'}
                    </td>
                    {/* Price */}
                    <td style={{ padding: '10px', color: '#22223b', fontWeight: 600, fontSize: '13px' }}>{new Intl.NumberFormat('vi-VN').format(order.total || 0)} VND</td>
                    {/* Status */}
                    <td style={{ padding: '10px' }}>
                      <span style={{
                        background: badge.color,
                        color: badge.text,
                        fontWeight: 600,
                        fontSize: 12,
                        borderRadius: 6,
                        padding: '4px 12px',
                        display: 'inline-block',
                      }}>{order.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const LowStockTable = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{
        padding: '40px 20px',
        textAlign: 'center',
        color: '#6b7280',
        minHeight: '500px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>📦</div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#374151' }}>
            Tất cả sản phẩm đều đủ hàng!
          </div>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    if (status === 'Nguy hiểm') {
      return { color: '#ef4444', bgColor: '#fef2f2' };
    }
    return { color: '#f59e0b', bgColor: '#fffbeb' };
  };

  return (
    <div style={{
      padding: '15px',
      background: 'linear-gradient(135deg, #fefefe 0%, #f8fafc 100%)',
      minHeight: '500px',
      maxHeight: '500px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        paddingRight: '4px'
      }}>
        <div style={{ overflowX: 'auto', borderRadius: 12, boxShadow: '0 2px 8px rgba(56,112,255,0.04)', background: '#fff' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 500 }}>
            <thead>
              <tr style={{ background: '#f9fafb', color: '#22223b', fontWeight: 600, fontSize: 13 }}>
                <th style={{ padding: '12px 10px', textAlign: 'left', borderTopLeftRadius: 12 }}>Sản phẩm</th>
                <th style={{ padding: '12px 10px', textAlign: 'left' }}>Tồn kho</th>
                <th style={{ padding: '12px 10px', textAlign: 'left', borderTopRightRadius: 12 }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {data.map((product, idx) => {
                const badge = getStatusBadge(product.status);
                return (
                  <tr key={idx} style={{ borderBottom: '1px solid #f3f4f6', background: idx%2===0?'#fff':'#fcfcfd' }}>
                    <td style={{ padding: '10px', color: '#374151', fontWeight: 500 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#22223b' }}>
                        {product.name}
                      </div>
                      {product.size && (
                        <div style={{ fontSize: '11px', color: '#7c7c7c' }}>
                          Size: {product.size}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '10px', color: '#22223b', fontWeight: 600, fontSize: '13px' }}>
                      <div>{product.stock} / {product.threshold}</div>
                    </td>
                    <td style={{ padding: '10px' }}>
                      <span style={{
                        background: badge.bgColor,
                        color: badge.color,
                        fontWeight: 600,
                        fontSize: 12,
                        borderRadius: 6,
                        padding: '4px 12px',
                        display: 'inline-block',
                      }}>{product.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};