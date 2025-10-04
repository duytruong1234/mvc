import React, { useState, useEffect, useContext, useCallback } from 'react'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'
import axios from 'axios'

const Profile = () => {
  const { backendUrl, token, getUserData } = useContext(ShopContext)
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    avatar: ''
  })
  const [originalData, setOriginalData] = useState({})
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Fetch user profile
  const fetchProfile = useCallback(async () => {
    try {
      const response = await axios.post(`${backendUrl}/api/user/profile`, {}, {
        headers: { token }
      })

      if (response.data.success) {
        const user = response.data.user
        setUserData({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || '',
          avatar: user.avatar || ''
        })
        setOriginalData({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || '',
          avatar: user.avatar || ''
        })
        if (user.avatar) {
          setAvatarPreview(`${backendUrl}/uploads/${user.avatar}`)
        }
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      toast.error('Lỗi khi tải thông tin profile')
    }
  }, [backendUrl, token])

  useEffect(() => {
    if (token) {
      fetchProfile()
    }
  }, [token, fetchProfile])

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setUserData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle avatar file change
  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Vui lòng chọn file ảnh')
        return
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Kích thước file không được vượt quá 5MB')
        return
      }

      setAvatarFile(file)

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setAvatarPreview(e.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Save profile changes
  const handleSaveProfile = async () => {
    try {
      setLoading(true)

      console.log('Saving profile with data:', userData);
      console.log('Avatar file:', avatarFile);
      console.log('Token:', token ? 'Present' : 'Missing');

      const formData = new FormData()
      formData.append('name', userData.name)
      formData.append('email', userData.email)
      formData.append('phone', userData.phone)
      formData.append('address', userData.address)

      if (avatarFile) {
        formData.append('avatar', avatarFile)
        console.log('Avatar file added to FormData');
      }

      console.log('Sending request to:', `${backendUrl}/api/user/profile`);
      const response = await axios.put(`${backendUrl}/api/user/profile`, formData, {
        headers: {
          token
          // Không set Content-Type để browser tự động set với boundary
        }
      })

      console.log('Profile update response:', response.data);

      if (response.data.success) {
        toast.success('Cập nhật profile thành công!')
        setIsEditing(false)
        setAvatarFile(null)

        // Update original data
        const updatedUser = response.data.user
        const newUserData = {
          name: updatedUser.name || '',
          email: updatedUser.email || '',
          phone: updatedUser.phone || '',
          address: updatedUser.address || '',
          avatar: updatedUser.avatar || ''
        };

        setUserData(newUserData);
        setOriginalData(newUserData);

        if (updatedUser.avatar) {
          setAvatarPreview(`${backendUrl}/uploads/${updatedUser.avatar}`)
        }

        // Update context if needed
        if (getUserData) {
          getUserData()
        }
      } else {
        console.error('Profile update failed:', response.data.message);
        toast.error(response.data.message || 'Cập nhật profile thất bại')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      console.error('Error response data:', error.response?.data)
      console.error('Error status:', error.response?.status)
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật profile')
    } finally {
      setLoading(false)
    }
  }

  // Cancel editing
  const handleCancelEdit = () => {
    setUserData(originalData)
    setAvatarFile(null)
    setAvatarPreview(originalData.avatar ? `${backendUrl}/uploads/${originalData.avatar}` : '')
    setIsEditing(false)
  }

  // Handle password change
  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Update password
  const handleUpdatePassword = async () => {
    try {
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error('Mật khẩu xác nhận không khớp')
        return
      }

      if (passwordData.newPassword.length < 8) {
        toast.error('Mật khẩu mới phải có ít nhất 8 ký tự')
        return
      }

      setLoading(true)

      const response = await axios.put(`${backendUrl}/api/user/password`, {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }, {
        headers: { token }
      })

      if (response.data.success) {
        toast.success('Đổi mật khẩu thành công!')
        setShowPasswordForm(false)
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Error updating password:', error)
      toast.error('Lỗi khi đổi mật khẩu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/60">

          {/* Modern Header */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-12 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-24 -translate-x-24"></div>
            </div>

            <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8 relative z-10">
              {/* Modern Avatar */}
              <div className="relative group">
                <div className="w-32 h-32 rounded-3xl overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300 border-4 border-white shadow-2xl ring-4 ring-white/20">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    </div>
                  )}
                </div>
                {isEditing && (
                  <label className="absolute bottom-2 right-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white rounded-2xl p-3 cursor-pointer shadow-xl transition-all duration-300 transform hover:scale-110 ring-4 ring-white/20">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="text-center md:text-left text-white">
                <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-tight">{userData.name || 'Người dùng'}</h1>
                <p className="text-blue-100 text-lg mb-4">{userData.email}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm">
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
                    <span className="text-blue-100">Thành viên từ 2024</span>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
                    <span className="text-blue-100">Đơn hàng: 12</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modern Content */}
          <div className="p-8">

            {/* Profile Form */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-slate-900">Thông tin cá nhân</h2>
                <div className="flex space-x-4">
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                      Chỉnh sửa
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={handleCancelEdit}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 border border-slate-200"
                      >
                        Hủy
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        disabled={loading}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-green-400 disabled:to-emerald-400 text-white px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center"
                      >
                        {loading && (
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                        )}
                        Lưu thay đổi
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Họ tên</label>
                  <input
                    type="text"
                    name="name"
                    value={userData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-50 disabled:text-slate-500 transition-all duration-300 text-slate-900 placeholder-slate-400"
                    placeholder="Nhập họ tên"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={userData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-50 disabled:text-slate-500 transition-all duration-300 text-slate-900 placeholder-slate-400"
                    placeholder="Nhập email"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Số điện thoại</label>
                  <input
                    type="tel"
                    name="phone"
                    value={userData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Nhập số điện thoại"
                    className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-50 disabled:text-slate-500 transition-all duration-300 text-slate-900 placeholder-slate-400"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Địa chỉ</label>
                  <textarea
                    name="address"
                    value={userData.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Nhập địa chỉ"
                    rows={4}
                    className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-50 disabled:text-slate-500 transition-all duration-300 text-slate-900 placeholder-slate-400 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Password Section */}
            <div className="border-t border-slate-200 pt-10">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">Đổi mật khẩu</h3>
                <button
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                  className="text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-300 flex items-center gap-2"
                >
                  <svg className={`w-5 h-5 transition-transform duration-300 ${showPasswordForm ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  {showPasswordForm ? 'Ẩn' : 'Đổi mật khẩu'}
                </button>
              </div>

              {showPasswordForm && (
                <div className="bg-gradient-to-r from-slate-50 to-blue-50 p-8 rounded-2xl border border-slate-200/60">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-3">Mật khẩu hiện tại</label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-900 placeholder-slate-400"
                        placeholder="Nhập mật khẩu hiện tại"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-3">Mật khẩu mới</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-900 placeholder-slate-400"
                        placeholder="Nhập mật khẩu mới"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-3">Xác nhận mật khẩu mới</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-900 placeholder-slate-400"
                        placeholder="Nhập lại mật khẩu mới"
                      />
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                    <button
                      onClick={handleUpdatePassword}
                      disabled={loading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-500 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center"
                    >
                      {loading && (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      )}
                      Cập nhật mật khẩu
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile