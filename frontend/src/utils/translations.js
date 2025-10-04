export const translations = {
  vi: {
    // Navigation
    nav: {
      home: 'TRANG CHỦ',
      products: 'THIẾT BỊ BẢO HỘ',
      about: 'VỀ CHÚNG TÔI',
      blog: 'BLOG',
      contact: 'LIÊN HỆ',
      cart: 'GIỎ HÀNG',
      profile: 'HỒ SƠ',
      orders: 'ĐƠN HÀNG',
      wishlist: 'YÊU THÍCH',
      reviews: 'ĐÁNH GIÁ',
      logout: 'ĐĂNG XUẤT',
      login: 'ĐĂNG NHẬP',
      register: 'ĐĂNG KÝ'
    },
    
    // Common
    common: {
      search: 'Tìm kiếm sản phẩm...',
      filter: 'Lọc',
      sort: 'Sắp xếp',
      price: 'Giá',
      quantity: 'Số lượng',
      addToCart: 'Thêm vào giỏ',
      addToWishlist: 'Thêm vào yêu thích',
      removeFromWishlist: 'Xóa khỏi yêu thích',
      outOfStock: 'Hết hàng',
      inStock: 'Còn hàng',
      lowStock: 'Sắp hết',
      sale: 'Giảm giá',
      new: 'Mới',
      featured: 'Nổi bật',
      loading: 'Đang tải...',
      error: 'Có lỗi xảy ra',
      success: 'Thành công',
      confirm: 'Xác nhận',
      cancel: 'Hủy',
      save: 'Lưu',
      edit: 'Chỉnh sửa',
      delete: 'Xóa',
      view: 'Xem',
      back: 'Quay lại',
      next: 'Tiếp theo',
      previous: 'Trước',
      submit: 'Gửi',
      clear: 'Xóa',
      apply: 'Áp dụng',
      reset: 'Đặt lại'
    },

    // Product
    product: {
      title: 'Sản phẩm',
      category: 'Danh mục',
      subCategory: 'Danh mục con',
      size: 'Kích thước',
      color: 'Màu sắc',
      description: 'Mô tả',
      features: 'Tính năng',
      specifications: 'Thông số kỹ thuật',
      reviews: 'Đánh giá',
      relatedProducts: 'Sản phẩm liên quan',
      selectSize: 'Chọn kích thước',
      selectColor: 'Chọn màu sắc',
      productDetails: 'Chi tiết sản phẩm',
      deliveryInfo: 'Thông tin giao hàng',
      returnPolicy: 'Chính sách đổi trả'
    },

    // Cart
    cart: {
      title: 'Giỏ hàng',
      empty: 'Giỏ hàng trống',
      total: 'Tổng cộng',
      subtotal: 'Tạm tính',
      shipping: 'Phí vận chuyển',
      tax: 'Thuế',
      discount: 'Giảm giá',
      checkout: 'Thanh toán',
      continueShopping: 'Tiếp tục mua sắm',
      updateCart: 'Cập nhật giỏ hàng',
      removeItem: 'Xóa sản phẩm',
      quantityUpdated: 'Đã cập nhật số lượng',
      itemRemoved: 'Đã xóa sản phẩm',
      couponCode: 'Mã giảm giá',
      applyCoupon: 'Áp dụng mã',
      invalidCoupon: 'Mã giảm giá không hợp lệ',
      couponApplied: 'Đã áp dụng mã giảm giá'
    },

    // Auth
    auth: {
      login: 'Đăng nhập',
      register: 'Đăng ký',
      forgotPassword: 'Quên mật khẩu',
      resetPassword: 'Đặt lại mật khẩu',
      email: 'Email',
      password: 'Mật khẩu',
      confirmPassword: 'Xác nhận mật khẩu',
      firstName: 'Họ',
      lastName: 'Tên',
      fullName: 'Họ và tên',
      phone: 'Số điện thoại',
      address: 'Địa chỉ',
      loginSuccess: 'Đăng nhập thành công',
      registerSuccess: 'Đăng ký thành công',
      logoutSuccess: 'Đăng xuất thành công',
      invalidCredentials: 'Thông tin đăng nhập không chính xác',
      emailRequired: 'Email là bắt buộc',
      passwordRequired: 'Mật khẩu là bắt buộc',
      passwordMismatch: 'Mật khẩu không khớp',
      accountExists: 'Tài khoản đã tồn tại',
      accountNotFound: 'Tài khoản không tồn tại'
    },

    // Order
    order: {
      title: 'Đơn hàng',
      orderHistory: 'Lịch sử đơn hàng',
      orderDetails: 'Chi tiết đơn hàng',
      orderNumber: 'Số đơn hàng',
      orderDate: 'Ngày đặt hàng',
      orderStatus: 'Trạng thái',
      orderTotal: 'Tổng tiền',
      shippingAddress: 'Địa chỉ giao hàng',
      billingAddress: 'Địa chỉ thanh toán',
      paymentMethod: 'Phương thức thanh toán',
      trackOrder: 'Theo dõi đơn hàng',
      cancelOrder: 'Hủy đơn hàng',
      reorder: 'Đặt lại',
      track: 'Theo dõi',
      review: 'Đánh giá',
      
      // Order status
      status: {
        pending: 'Chờ xử lý',
        confirmed: 'Đã xác nhận',
        processing: 'Đang xử lý',
        shipped: 'Đã gửi',
        delivered: 'Đã giao',
        cancelled: 'Đã hủy',
        returned: 'Đã trả lại'
      }
    },

    // Payment
    payment: {
      paymentMethod: 'Phương thức thanh toán',
      creditCard: 'Thẻ tín dụng',
      debitCard: 'Thẻ ghi nợ',
      paypal: 'PayPal',
      applePay: 'Apple Pay',
      googlePay: 'Google Pay',
      cashOnDelivery: 'Thanh toán khi nhận hàng',
      bankTransfer: 'Chuyển khoản ngân hàng',
      momo: 'Ví MoMo',
      vnpay: 'VNPay',
      freeShipping: 'Miễn phí vận chuyển',
      paymentSuccess: 'Thanh toán thành công',
      paymentFailed: 'Thanh toán thất bại',
      paymentPending: 'Thanh toán đang xử lý'
    },

    // Profile
    profile: {
      title: 'Hồ sơ cá nhân',
      personalInfo: 'Thông tin cá nhân',
      accountSettings: 'Cài đặt tài khoản',
      changePassword: 'Đổi mật khẩu',
      currentPassword: 'Mật khẩu hiện tại',
      newPassword: 'Mật khẩu mới',
      avatar: 'Ảnh đại diện',
      updateProfile: 'Cập nhật hồ sơ',
      profileUpdated: 'Đã cập nhật hồ sơ',
      passwordChanged: 'Đã đổi mật khẩu'
    },

    // Footer
    footer: {
      company: 'CÔNG TY',
      aboutUs: 'Về chúng tôi',
      careers: 'Tuyển dụng',
      news: 'Tin tức',
      investor: 'Nhà đầu tư',
      support: 'HỖ TRỢ',
      helpCenter: 'Trung tâm trợ giúp',
      safetyInfo: 'Thông tin an toàn',
      deliveryInfo: 'Thông tin giao hàng',
      returns: 'Đổi trả',
      sizeGuide: 'Hướng dẫn chọn size',
      newsletter: 'ĐĂNG KÝ NHẬN TIN',
      enterEmail: 'Nhập email của bạn',
      subscribe: 'Đăng ký',
      followUs: 'THEO DÕI CHÚNG TÔI',
      copyright: '© 2024 SafetyPro. Tất cả quyền được bảo lưu.'
    },

    // Messages
    messages: {
      welcomeBack: 'Chào mừng bạn trở lại!',
      thankYou: 'Cảm ơn bạn!',
      orderConfirmed: 'Đơn hàng đã được xác nhận',
      orderShipped: 'Đơn hàng đã được gửi',
      orderDelivered: 'Đơn hàng đã được giao',
      reviewSubmitted: 'Đánh giá đã được gửi',
      newsletterSubscribed: 'Đã đăng ký nhận tin thành công',
      contactFormSubmitted: 'Đã gửi liên hệ thành công',
      addedToCart: 'Đã thêm vào giỏ hàng',
      addedToWishlist: 'Đã thêm vào danh sách yêu thích',
      removedFromWishlist: 'Đã xóa khỏi danh sách yêu thích',
      orderPlaced: 'Khi bạn đặt hàng, nó sẽ xuất hiện ở đây.'
    }
  },

  en: {
    // Navigation
    nav: {
      home: 'HOME',
      products: 'SAFETY EQUIPMENT',
      about: 'ABOUT US',
      blog: 'BLOG',
      contact: 'CONTACT',
      cart: 'CART',
      profile: 'PROFILE',
      orders: 'ORDERS',
      wishlist: 'WISHLIST',
      reviews: 'REVIEWS',
      logout: 'LOGOUT',
      login: 'LOGIN',
      register: 'REGISTER'
    },
    
    // Common
    common: {
      search: 'Search products...',
      filter: 'Filter',
      sort: 'Sort',
      price: 'Price',
      quantity: 'Quantity',
      addToCart: 'Add to Cart',
      addToWishlist: 'Add to Wishlist',
      removeFromWishlist: 'Remove from Wishlist',
      outOfStock: 'Out of Stock',
      inStock: 'In Stock',
      lowStock: 'Low Stock',
      sale: 'Sale',
      new: 'New',
      featured: 'Featured',
      loading: 'Loading...',
      error: 'An error occurred',
      success: 'Success',
      confirm: 'Confirm',
      cancel: 'Cancel',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      view: 'View',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      submit: 'Submit',
      clear: 'Clear',
      apply: 'Apply',
      reset: 'Reset'
    },

    // Product
    product: {
      title: 'Product',
      category: 'Category',
      subCategory: 'Subcategory',
      size: 'Size',
      color: 'Color',
      description: 'Description',
      features: 'Features',
      specifications: 'Specifications',
      reviews: 'Reviews',
      relatedProducts: 'Related Products',
      selectSize: 'Select Size',
      selectColor: 'Select Color',
      productDetails: 'Product Details',
      deliveryInfo: 'Delivery Information',
      returnPolicy: 'Return Policy'
    },

    // Cart
    cart: {
      title: 'Shopping Cart',
      empty: 'Your cart is empty',
      total: 'Total',
      subtotal: 'Subtotal',
      shipping: 'Shipping',
      tax: 'Tax',
      discount: 'Discount',
      checkout: 'Checkout',
      continueShopping: 'Continue Shopping',
      updateCart: 'Update Cart',
      removeItem: 'Remove Item',
      quantityUpdated: 'Quantity updated',
      itemRemoved: 'Item removed',
      couponCode: 'Coupon Code',
      applyCoupon: 'Apply Coupon',
      invalidCoupon: 'Invalid coupon code',
      couponApplied: 'Coupon applied successfully'
    },

    // Auth
    auth: {
      login: 'Login',
      register: 'Register',
      forgotPassword: 'Forgot Password',
      resetPassword: 'Reset Password',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      firstName: 'First Name',
      lastName: 'Last Name',
      fullName: 'Full Name',
      phone: 'Phone Number',
      address: 'Address',
      loginSuccess: 'Login successful',
      registerSuccess: 'Registration successful',
      logoutSuccess: 'Logout successful',
      invalidCredentials: 'Invalid login credentials',
      emailRequired: 'Email is required',
      passwordRequired: 'Password is required',
      passwordMismatch: 'Passwords do not match',
      accountExists: 'Account already exists',
      accountNotFound: 'Account not found'
    },

    // Order
    order: {
      title: 'Orders',
      orderHistory: 'Order History',
      orderDetails: 'Order Details',
      orderNumber: 'Order Number',
      orderDate: 'Order Date',
      orderStatus: 'Status',
      orderTotal: 'Total',
      shippingAddress: 'Shipping Address',
      billingAddress: 'Billing Address',
      paymentMethod: 'Payment Method',
      trackOrder: 'Track Order',
      cancelOrder: 'Cancel Order',
      reorder: 'Reorder',
      track: 'Track',
      review: 'Review',
      
      // Order status
      status: {
        pending: 'Pending',
        confirmed: 'Confirmed',
        processing: 'Processing',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
        returned: 'Returned'
      }
    },

    // Payment
    payment: {
      paymentMethod: 'Payment Method',
      creditCard: 'Credit Card',
      debitCard: 'Debit Card',
      paypal: 'PayPal',
      applePay: 'Apple Pay',
      googlePay: 'Google Pay',
      cashOnDelivery: 'Cash on Delivery',
      bankTransfer: 'Bank Transfer',
      momo: 'MoMo Wallet',
      vnpay: 'VNPay',
      freeShipping: 'Free Shipping',
      paymentSuccess: 'Payment successful',
      paymentFailed: 'Payment failed',
      paymentPending: 'Payment pending'
    },

    // Profile
    profile: {
      title: 'Profile',
      personalInfo: 'Personal Information',
      accountSettings: 'Account Settings',
      changePassword: 'Change Password',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      avatar: 'Avatar',
      updateProfile: 'Update Profile',
      profileUpdated: 'Profile updated',
      passwordChanged: 'Password changed'
    },

    // Footer
    footer: {
      company: 'COMPANY',
      aboutUs: 'About Us',
      careers: 'Careers',
      news: 'News',
      investor: 'Investor Relations',
      support: 'SUPPORT',
      helpCenter: 'Help Center',
      safetyInfo: 'Safety Information',
      deliveryInfo: 'Delivery Information',
      returns: 'Returns',
      sizeGuide: 'Size Guide',
      newsletter: 'NEWSLETTER',
      enterEmail: 'Enter your email',
      subscribe: 'Subscribe',
      followUs: 'FOLLOW US',
      copyright: '© 2024 SafetyPro. All rights reserved.'
    },

    // Messages
    messages: {
      welcomeBack: 'Welcome back!',
      thankYou: 'Thank you!',
      orderConfirmed: 'Order confirmed',
      orderShipped: 'Order shipped',
      orderDelivered: 'Order delivered',
      reviewSubmitted: 'Review submitted',
      newsletterSubscribed: 'Successfully subscribed to newsletter',
      contactFormSubmitted: 'Contact form submitted successfully',
      addedToCart: 'Added to cart',
      addedToWishlist: 'Added to wishlist',
      removedFromWishlist: 'Removed from wishlist',
      orderPlaced: 'When you place an order, it will appear here.'
    }
  }
};