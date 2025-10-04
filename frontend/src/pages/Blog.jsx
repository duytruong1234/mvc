import React from 'react'
import Title from '../components/Title'
import NewsletterSubscription from '../components/NewsletterSubscription'

const Blog = () => {
  const blogPosts = [
    {
      id: 1,
      title: "Tầm quan trọng của thiết bị bảo hộ trong công nghiệp",
      excerpt: "Thiết bị bảo hộ đóng vai trò quan trọng trong việc đảm bảo an toàn cho người lao động trong các ngành công nghiệp nặng...",
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&h=400&fit=crop",
      category: "An toàn lao động",
      date: "15/09/2024",
      categoryColor: "text-blue-600"
    },
    {
      id: 2,
      title: "Cách chọn và sử dụng găng tay bảo hộ đúng cách",
      excerpt: "Găng tay bảo hộ là một trong những thiết bị bảo hộ quan trọng nhất trong nhiều ngành nghề. Việc chọn đúng loại găng tay...",
      image: "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=600&h=400&fit=crop",
      category: "Hướng dẫn",
      date: "12/09/2024",
      categoryColor: "text-green-600"
    },
    {
      id: 3,
      title: "Các tiêu chuẩn an toàn lao động quốc tế",
      excerpt: "Việc tuân thủ các tiêu chuẩn an toàn lao động quốc tế là yếu tố then chốt để đảm bảo an toàn cho người lao động...",
      image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop",
      category: "Tiêu chuẩn",
      date: "10/09/2024",
      categoryColor: "text-red-600"
    },
    {
      id: 4,
      title: "Các loại kính bảo hộ và ứng dụng của chúng",
      excerpt: "Kính bảo hộ có nhiều loại khác nhau, phù hợp với từng môi trường làm việc cụ thể. Việc chọn đúng loại kính bảo hộ...",
      image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop",
      category: "Kiến thức",
      date: "08/09/2024",
      categoryColor: "text-purple-600"
    },
    {
      id: 5,
      title: "Cách phòng ngừa tai nạn lao động trong xây dựng",
      excerpt: "Ngành xây dựng là một trong những ngành có nguy cơ tai nạn cao. Việc phòng ngừa tai nạn lao động cần được chú trọng...",
      image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=400&fit=crop",
      category: "An toàn",
      date: "05/09/2024",
      categoryColor: "text-indigo-600"
    },
    {
      id: 6,
      title: "Tầm quan trọng của việc đào tạo an toàn lao động",
      excerpt: "Đào tạo an toàn lao động định kỳ giúp nâng cao ý thức và kỹ năng của người lao động, giảm thiểu rủi ro tai nạn...",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&h=400&fit=crop",
      category: "Đào tạo",
      date: "03/09/2024",
      categoryColor: "text-orange-600"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        {/* Hero Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium mb-4">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Blog An Toàn Lao Động
            </div>

            {/* Main Heading */}
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-3 leading-tight">
              Kiến Thức{' '}
              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                An Toàn
              </span>
              <br />
              Vì Một Tương Lai{' '}
              <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                Bền Vững
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-lg md:text-xl text-blue-100 mb-6 max-w-3xl mx-auto leading-relaxed">
              Khám phá những kiến thức mới nhất về an toàn lao động, hướng dẫn sử dụng thiết bị bảo hộ
              và các giải pháp đảm bảo an toàn trong môi trường làm việc.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
              <button className="inline-flex items-center px-7 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Khám phá bài viết
              </button>

              <button className="inline-flex items-center px-7 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-blue-600 transition-all duration-300">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Xem video hướng dẫn
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">500+</div>
                <div className="text-blue-200 text-sm md:text-base">Bài viết chất lượng</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">50K+</div>
                <div className="text-blue-200 text-sm md:text-base">Người đọc hàng tháng</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">98%</div>
                <div className="text-blue-200 text-sm md:text-base">Độ hài lòng</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="w-full h-auto">
            <path fill="#ffffff" d="M0,32L48,37.3C96,43,192,53,288,58.7C384,64,480,64,576,58.7C672,53,768,43,864,48C960,53,1056,75,1152,80C1248,85,1344,75,1392,69.3L1440,64L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
          </svg>
        </div>
      </div>

      {/* Blog Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <Title text1={'BLOG'} text2={'AN TOÀN LAO ĐỘNG'} />
          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Cập nhật kiến thức về an toàn lao động, hướng dẫn sử dụng thiết bị bảo hộ
            và các tiêu chuẩn an toàn mới nhất trong ngành công nghiệp.
          </p>
        </div>

        {/* Blog Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {blogPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="h-48 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div className="p-6">
                <div className={`text-sm font-medium mb-2 ${post.categoryColor}`}>
                  {post.category}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">{post.date}</span>
                  <button className="text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors">
                    Đọc thêm →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Newsletter Subscription */}
        <NewsletterSubscription />
      </div>
    </div>
  )
}

export default Blog