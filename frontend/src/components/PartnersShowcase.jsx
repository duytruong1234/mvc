import React from 'react'
import h from '../assets/h.jpg'
import q from '../assets/q.jpg' 
import c from '../assets/c.jpg'
const PartnersShowcase = () => {
  const partners = [
    {
      id: 1,
      name: 'Công ty TNHH Samsung Electronics Việt Nam',
      logo: '📱',
      type: 'partner'
    },
    {
      id: 2,
      name: 'Công ty Cổ phần Sài Gòn Co.op (Co.opmart)',
      logo: '🏪',
      type: 'partner'
    },
    {
      id: 3,
      name: 'Công ty Cổ phần Sữa Việt Nam (Vinamilk)',
      logo: '🥛',
      type: 'partner'
    },
    {
      id: 4,
      name: 'Công ty TNHH Nestlé Việt Nam',
      logo: '🍫',
      type: 'partner'
    },
    {
      id: 5,
      name: 'Công ty TNHH May mặc Việt Tiến',
      logo: '👕',
      type: 'partner'
    },
    {
      id: 6,
      name: 'Tổng Công ty CP May Nhà Bè (NBC)',
      logo: '🧵',
      type: 'partner'
    }
  ]

  const testimonials = [
    {
      id: 1,
      name: 'Nguyễn Văn Minh',
      position: 'Trưởng phòng An toàn',
      company: 'Công ty TNHH Samsung Electronics Việt Nam',
      avatar: h,
      content: 'Sản phẩm chất lượng cao, dịch vụ chuyên nghiệp. Rất hài lòng với thiết bị bảo hộ từ SafetyPro.',
      rating: 5
    },
    {
      id: 2,
      name: 'Trần Thị Linh',
      position: 'Quản lý Nhân sự',
      company: 'Công ty Cổ phần Sài Gòn Co.op (Co.opmart)',
      avatar: q,
      content: 'Đội ngũ tư vấn tận tình, sản phẩm đa dạng. Luôn tin tưởng sử dụng dịch vụ của công ty.',
      rating: 5
    },
    {
      id: 3,
      name: 'Lê Văn Hoàng',
      position: 'Giám đốc Kỹ thuật',
      company: 'Công ty Cổ phần Sữa Việt Nam (Vinamilk)',
      avatar: c,
      content: 'Thiết bị bảo hộ đạt chuẩn quốc tế, giá cả hợp lý. Đối tác tin cậy cho doanh nghiệp.',
      rating: 5
    }
  ]

  return (
    <div className="py-12">
      <div className="px-4">
        {/* Partners Section */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                Đối Tác Tin Cậy
              </span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-orange-400 mx-auto mb-4 rounded-full"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Chúng tôi tự hào được tin tưởng bởi các tập đoàn và doanh nghiệp hàng đầu Việt Nam
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="bg-white p-4 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 border border-gray-100 group"
              >
                <div className="text-center">
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                    {partner.logo}
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm leading-tight">
                    {partner.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials Section */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                Khách Hàng Nói Gì
              </span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-orange-400 mx-auto mb-4 rounded-full"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Lời chứng thực từ những khách hàng đã tin tưởng sử dụng sản phẩm của chúng tôi
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.id}
                className="bg-white p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border border-gray-100 group"
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden border-2 border-blue-100 group-hover:scale-110 transition-transform duration-300">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  {/* Rating Stars */}
                  <div className="flex justify-center mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    ))}
                  </div>

                  <blockquote className="text-gray-700 mb-4 leading-relaxed italic text-sm">
                    "{testimonial.content}"
                  </blockquote>

                  <div className="border-t pt-4">
                    <h4 className="font-semibold text-gray-900 text-sm">
                      {testimonial.name}
                    </h4>
                    <p className="text-gray-600 text-xs">
                      {testimonial.position}
                    </p>
                    <p className="text-blue-600 font-medium text-xs mt-1">
                      {testimonial.company}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default PartnersShowcase