import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';

const UserManagement = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    page: 1,
    search: ''
  });
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    role: 'customer',
    status: 'active'
  });

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      // Remove empty filters before sending request
      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => 
          value !== '' && value !== null && value !== undefined
        )
      );
      
      console.log('Original filters:', filters); // Debug log
      console.log('Sending cleanFilters:', cleanFilters); // Debug log
      
      const response = await axios.get(`${backendUrl}/api/user/admin/accounts`, {
        headers: { token },
        params: cleanFilters
      });

      console.log('Request URL:', response.config.url); // Debug log
      console.log('Request params:', response.config.params); // Debug log

      console.log('Response:', response.data); // Debug log

      if (response.data.success) {
        console.log('Users received:', response.data.accounts); // Debug log
        console.log('Total users:', response.data.accounts?.length || 0); // Debug log
        setUsers(response.data.accounts);
        setPagination(response.data.pagination);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Lỗi khi tải tài khoản:', error);
      toast.error('Không thể tải tài khoản');
    } finally {
      setLoading(false);
    }
  }, [filters, backendUrl, token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]); // fetchUsers depends on filters, so this will trigger when filters change

  // Handle search
  const handleSearch = (e) => {
    setFilters({ ...filters, search: e.target.value, page: 1 });
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage });
  };

  // Open user modal
  const openUserModal = (user = null) => {
    setSelectedUser(user);
    if (user) {
      setUserForm({
        name: user.name,
        email: user.email,
        password: '',
        phone: user.phone || '',
        address: user.address || '',
        role: user.role,
        status: user.status
      });
    } else {
      setUserForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        role: 'customer',
        status: 'active'
      });
    }
    setShowUserModal(true);
  };

  // Close user modal
  const closeUserModal = () => {
    setShowUserModal(false);
    setSelectedUser(null);
    setUserForm({
      name: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      role: 'customer',
      status: 'active'
    });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!userForm.name.trim()) {
      toast.error('Tên là bắt buộc');
      return;
    }
    
    if (!userForm.email.trim()) {
      toast.error('Email là bắt buộc');
      return;
    }
    
    if (!selectedUser && !userForm.password.trim()) {
      toast.error('Mật khẩu là bắt buộc cho tài khoản mới');
      return;
    }

    try {
      let response;
      
      if (selectedUser) {
        // Update account
        const updateData = {
          name: userForm.name.trim(),
          email: userForm.email.trim(),
          phone: userForm.phone.trim(),
          address: userForm.address.trim(),
          role: userForm.role,
          status: userForm.status
        };
        
        response = await axios.put(
          `${backendUrl}/api/user/admin/accounts/${selectedUser._id}`,
          updateData,
          { headers: { token } }
        );
      } else {
        // Create account
        const accountData = {
          name: userForm.name.trim(),
          email: userForm.email.trim(),
          password: userForm.password.trim(),
          phone: userForm.phone.trim(),
          address: userForm.address.trim(),
          role: userForm.role
        };
        
        response = await axios.post(
          `${backendUrl}/api/user/admin/accounts`,
          accountData,
          { headers: { token } }
        );
      }

      if (response.data.success) {
        toast.success(response.data.message);
        closeUserModal();
        fetchUsers();
      } else {
        toast.error(response.data.message || 'Thao tác thất bại');
      }
    } catch (error) {
      console.error('Lỗi khi lưu tài khoản:', error);
      const errorMessage = error.response?.data?.message || 'Không thể lưu tài khoản';
      toast.error(errorMessage);
    }
  };

  // Delete account
  const deleteUser = async (userId) => {
    if (!confirm('Bạn có chắc chắn muốn xóa tài khoản này?')) return;

    try {
      const response = await axios.delete(
        `${backendUrl}/api/user/admin/accounts/${userId}`,
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        fetchUsers();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Lỗi khi xóa tài khoản:', error);
      toast.error('Không thể xóa tài khoản');
    }
  };

  // Toggle account status
  const toggleUserStatus = async (userId, newStatus) => {
    try {
      const response = await axios.patch(
        `${backendUrl}/api/user/admin/accounts/${userId}/status`,
        { status: newStatus },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        fetchUsers();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Lỗi khi cập nhật trạng thái tài khoản:', error);
      toast.error('Không thể cập nhật trạng thái tài khoản');
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => openUserModal()}
          className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 flex items-center gap-2 text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
          Thêm Tài Khoản Mới
        </button>
      </div>

      {/* Filters */}
      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, email, số điện thoại..."
            value={filters.search}
            onChange={handleSearch}
            className="border border-gray-300 rounded px-3 py-2 pl-9 w-72 text-sm"
          />
          <svg className="w-4 h-4 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-sm">Đang tải...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tài Khoản
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Liên Hệ
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vai Trò
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng Thái
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày Tạo
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hành Động
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {user.accountType === 'admin' ? 'Quản Trị Viên Hệ Thống' : user.name}
                        </div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {user.accountType === 'admin' ? 'N/A' : (user.phone || 'N/A')}
                      </div>
                      <div className="text-xs text-gray-500">
                        {user.accountType === 'admin' ? 'Tài Khoản Hệ Thống' : (user.address || 'N/A')}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'admin' ? 'bg-red-100 text-red-800' :
                        user.role === 'shipper' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {user.role === 'admin' ? 'Quản Trị' : 
                         user.role === 'shipper' ? 'Shipper' : 
                         user.role === 'customer' ? 'Khách Hàng' : 
                         (user.role || 'Không Có Vai Trò')}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.accountType === 'admin' ? 'bg-red-100 text-red-800' :
                        user.accountType === 'shipper' ? (
                          user.status === 'rảnh' ? 'bg-green-100 text-green-800' :
                          user.status === 'đang giao' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        ) : (
                          user.status === 'active' ? 'bg-green-100 text-green-800' :
                          user.status === 'inactive' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        )
                      }`}>
                        {user.accountType === 'admin' ? 'Quản Trị Hệ Thống' :
                         user.accountType === 'shipper' ? (
                           user.status === 'rảnh' ? 'Sẵn Sàng' :
                           user.status === 'đang giao' ? 'Đang Bận' :
                           user.status
                         ) : (
                           user.status === 'active' ? 'Hoạt Động' :
                           user.status === 'inactive' ? 'Không Hoạt Động' :
                           user.status === 'blocked' ? 'Đã Khóa' :
                           user.status
                         )}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                      {user.accountType === 'admin' ? 'Tài Khoản Hệ Thống' : formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openUserModal(user)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          disabled={user.accountType === 'admin'}
                          title="Chỉnh Sửa"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => {
                            let newStatus;
                            if (user.accountType === 'shipper') {
                              // For shipper: rảnh -> đang giao -> blocked -> rảnh
                              newStatus = user.status === 'rảnh' ? 'đang giao' :
                                         user.status === 'đang giao' ? 'blocked' : 'rảnh';
                            } else {
                              // For user: active -> blocked -> inactive -> active
                              newStatus = user.status === 'active' ? 'blocked' :
                                         user.status === 'blocked' ? 'inactive' : 'active';
                            }
                            toggleUserStatus(user._id, newStatus);
                          }}
                          className={`${
                            user.accountType === 'shipper' ? (
                              user.status === 'rảnh' ? 'text-yellow-600 hover:text-yellow-900' :
                              user.status === 'đang giao' ? 'text-red-600 hover:text-red-900' :
                              'text-green-600 hover:text-green-900'
                            ) : (
                              user.status === 'active' ? 'text-red-600 hover:text-red-900' :
                              user.status === 'blocked' ? 'text-blue-600 hover:text-blue-900' :
                              'text-green-600 hover:text-green-900'
                            )
                          } p-1`}
                          disabled={user.role === 'admin' || user.accountType === 'admin'}
                          title={user.accountType === 'shipper' ? (
                            user.status === 'rảnh' ? 'Đặt Bận' :
                            user.status === 'đang giao' ? 'Khóa Tài Khoản' :
                            'Đặt Sẵn Sàng'
                          ) : (
                            user.status === 'active' ? 'Khóa Tài Khoản' :
                            user.status === 'blocked' ? 'Đặt Không Hoạt Động' :
                            'Kích Hoạt'
                          )}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                        {user.role !== 'admin' && user.accountType !== 'admin' && (
                          <button
                            onClick={() => deleteUser(user._id)}
                            className="text-red-600 hover:text-red-900 p-1"
                            title="Xóa"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-4 flex justify-between items-center">
          <div className="text-xs text-gray-700">
            Showing {((pagination.currentPage - 1) * 10) + 1} to {
              Math.min(pagination.currentPage * 10, pagination.totalAccounts)
            } of {pagination.totalAccounts} tài khoản
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrev}
              className={`px-3 py-1 rounded flex items-center gap-1 ${
                pagination.hasPrev 
                  ? 'bg-blue-500 text-white hover:bg-blue-600' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Trước Đó
            </button>
            <span className="px-3 py-1 bg-gray-100 rounded">
              Trang {pagination.currentPage} của {pagination.totalPages}
            </span>
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNext}
              className={`px-3 py-1 rounded flex items-center gap-1 ${
                pagination.hasNext 
                  ? 'bg-blue-500 text-white hover:bg-blue-600' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Tiếp Theo
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 w-full max-w-md">
            <h2 className="text-lg font-bold mb-3">
              {selectedUser ? 'Chỉnh Sửa Tài Khoản' : 'Thêm Tài Khoản Mới'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tên</label>
                  <input
                    type="text"
                    value={userForm.name}
                    onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>
                {!selectedUser && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Mật Khẩu</label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                      required={!selectedUser}
                      minLength="8"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Số Điện Thoại</label>
                  <input
                    type="text"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Địa Chỉ</label>
                  <textarea
                    value={userForm.address}
                    onChange={(e) => setUserForm({ ...userForm, address: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    rows="2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Vai Trò</label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="customer">Khách Hàng</option>
                    <option value="admin">Quản Trị</option>
                    <option value="shipper">Shipper</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Trạng Thái</label>
                  <select
                    value={userForm.status}
                    onChange={(e) => setUserForm({ ...userForm, status: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="active">Hoạt Động</option>
                    <option value="inactive">Không Hoạt Động</option>
                    <option value="blocked">Đã Khóa</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-4">
                <button
                  type="button"
                  onClick={closeUserModal}
                  className="px-3 py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {selectedUser ? 'Cập Nhật' : 'Tạo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;