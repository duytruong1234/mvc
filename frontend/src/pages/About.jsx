import React from 'react'
import Title from '../components/Title'
import NewsletterSubscription from '../components/NewsletterSubscription'
import aboutus from '../assets/aboutus.jpg'

const About = () => {
  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-blue-50 min-h-screen">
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Về Chúng Tôi
            </div>

            {/* Main Heading */}
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              Bảo Vệ{' '}
              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                Sức Khỏe
              </span>
              <br />
              Vì Một Việt Nam{' '}
              <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                An Toàn
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-lg md:text-xl text-blue-100 mb-6 max-w-3xl mx-auto leading-relaxed">
              Khám phá hành trình của chúng tôi trong việc cung cấp các giải pháp bảo hộ lao động chất lượng cao,
              góp phần xây dựng môi trường làm việc an toàn cho người lao động Việt Nam.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
              <button className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Tìm Hiểu Thêm
              </button>

              <button className="inline-flex items-center px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-blue-600 transition-all duration-300">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Liên Hệ Ngay
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">1000+</div>
                <div className="text-blue-200 text-sm md:text-base">Doanh Nghiệp</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">10+</div>
                <div className="text-blue-200 text-sm md:text-base">Năm Kinh Nghiệm</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">50+</div>
                <div className="text-blue-200 text-sm md:text-base">Thương Hiệu</div>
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Company Story Section */}
        <div className="mb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Image Section */}
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
              <div className="relative bg-white rounded-2xl p-8 shadow-2xl">
                <img
                  className="w-full h-96 object-cover rounded-xl shadow-lg"
                  src={aboutus}
                  alt="SafetyPro Team"
                  loading="lazy"
                />
                <div className="absolute -bottom-6 -right-6 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-full font-semibold shadow-lg">
                  10+ Năm Kinh Nghiệm
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
                  Câu Chuyện Của <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">SafetyPro</span>
                </h2>
                <div className="w-20 h-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-6"></div>
                <p className="text-lg text-gray-600 leading-relaxed">
                  SafetyPro ra đời từ sứ mệnh bảo vệ sức khỏe và an toàn cho người lao động Việt Nam. Với hơn 10 năm kinh nghiệm trong ngành bảo hộ lao động, chúng tôi cung cấp các giải pháp toàn diện về thiết bị bảo hộ chất lượng cao, đạt chuẩn quốc tế.
                </p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border border-blue-100">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Sứ Mệnh Của Chúng Tôi</h3>
                <p className="text-gray-600 leading-relaxed">
                  Sứ mệnh của chúng tôi là cung cấp các giải pháp bảo hộ lao động chất lượng cao, góp phần giảm thiểu tai nạn lao động và nâng cao ý thức an toàn cho người lao động Việt Nam.
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                  <div className="text-3xl font-bold text-blue-600 mb-2">1000+</div>
                  <p className="text-gray-600 font-medium">Doanh Nghiệp</p>
                </div>
                <div className="text-center bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                  <div className="text-3xl font-bold text-purple-600 mb-2">50+</div>
                  <p className="text-gray-600 font-medium">Thương Hiệu</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Why Choose Us Section */}
        <div className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Tại Sao <span className="bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent">Chọn Chúng Tôi</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-blue-500 mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Những giá trị cốt lõi khiến chúng tôi trở thành đối tác tin cậy của hàng nghìn doanh nghiệp
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-blue-600 opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">🏆</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Chứng Nhận Quốc Tế</h3>
                <p className="text-gray-600 leading-relaxed">
                  Tất cả sản phẩm đều đạt các tiêu chuẩn quốc tế như ANSI, CE, OSHA, đảm bảo chất lượng và độ tin cậy cao nhất.
                </p>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-100 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
            </div>

            {/* Card 2 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-green-600 opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">👥</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Tư Vấn Chuyên Nghiệp</h3>
                <p className="text-gray-600 leading-relaxed">
                  Đội ngũ kỹ thuật viên giàu kinh nghiệm sẽ tư vấn và hướng dẫn lựa chọn thiết bị bảo hộ phù hợp với từng ngành nghề.
                </p>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-green-100 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
            </div>

            {/* Card 3 */}
            <div className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-purple-600 opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">🛠️</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Hỗ Trợ 24/7</h3>
                <p className="text-gray-600 leading-relaxed">
                  Dịch vụ chăm sóc khách hàng chuyên nghiệp với đội ngũ hỗ trợ kỹ thuật sẵn sàng giải đáp mọi thắc mắc.
                </p>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-purple-100 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>
            </div>
          </div>
        </div>

        {/* Certifications Section */}
        <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-3xl p-8 lg:p-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Tiêu Chuẩn & <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">Chứng Nhận</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-red-500 mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Chúng tôi cam kết tuân thủ các tiêu chuẩn an toàn quốc tế cao nhất
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* CE Certification */}
            <div className="group text-center bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl font-bold text-white">CE</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Chứng Nhận CE</h4>
              <p className="text-sm text-gray-600">Tiêu chuẩn Châu Âu</p>
            </div>

            {/* ANSI Certification */}
            <div className="group text-center bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl font-bold text-white">ANSI</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Tiêu Chuẩn ANSI</h4>
              <p className="text-sm text-gray-600">Mỹ Quốc</p>
            </div>

            {/* OSHA Certification */}
            <div className="group text-center bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-lg font-bold text-white">OSHA</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Tuân Thủ OSHA</h4>
              <p className="text-sm text-gray-600">An Toàn Lao Động</p>
            </div>

            {/* ISO Certification */}
            <div className="group text-center bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-xl font-bold text-white">ISO</span>
              </div>
              <h4 className="font-bold text-gray-900 mb-2">ISO 9001</h4>
              <p className="text-sm text-gray-600">Quản Lý Chất Lượng</p>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter Subscription Section - Modern Glassmorphism */}
      <NewsletterSubscription variant="modern" />
    </div>
  )
}

export default About

