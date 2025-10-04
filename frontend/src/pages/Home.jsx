import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import LatestCollection from '../components/LatestCollection'
import SaleProducts from '../components/SaleProducts'
import BestSeller from '../components/BestSeller'
import OurPolicy from '../components/OurPolicy'
import Hero from '../components/Hero'
import NewsletterSubscription from '../components/NewsletterSubscription'
import CategoryCarousel from '../components/CategoryCarousel'
import PartnersShowcase from '../components/PartnersShowcase'

const Home = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    console.log('Home component rendered');
  }, []);

  // Handle category click from carousel
  const handleCategoryClick = (categoryId) => {
    // Navigate to Collection page with category filter
    navigate(`/collection?category=${categoryId}`);
  };

  // Handle view all categories click
  const handleViewAllCategories = () => {
    // Navigate to Collection page without filter
    navigate('/collection');
  };

  return (
    <>
      <Helmet>
        <title>SafetyPro - Thiết Bị Bảo Hộ Lao Động Chuyên Nghiệp</title>
        <meta name="description" content="SafetyPro cung cấp thiết bị bảo hộ lao động chất lượng cao, đạt chuẩn quốc tế. Mũ bảo hộ, găng tay, giày bảo hộ, kính bảo hộ và nhiều sản phẩm an toàn khác cho công nghiệp." />
        <meta name="keywords" content="thiết bị bảo hộ, bảo hộ lao động, mũ bảo hộ, găng tay bảo hộ, giày bảo hộ, kính bảo hộ, an toàn lao động, SafetyPro" />
        <meta name="author" content="SafetyPro" />
        <meta property="og:title" content="SafetyPro - Thiết Bị Bảo Hộ Lao Động Chuyên Nghiệp" />
        <meta property="og:description" content="Cung cấp thiết bị bảo hộ lao động chất lượng cao, đạt chuẩn quốc tế ANSI, CE, OSHA." />
        <meta property="og:image" content="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&q=80" />
        <meta property="og:url" content="https://safetypro.vn" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="SafetyPro - Thiết Bị Bảo Hộ Lao Động" />
        <meta name="twitter:description" content="Thiết bị bảo hộ lao động chất lượng cao, an toàn cho người lao động." />
        <meta name="twitter:image" content="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&q=80" />
        <link rel="canonical" href="https://safetypro.vn" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "SafetyPro",
            "description": "Cung cấp thiết bị bảo hộ lao động chuyên nghiệp",
            "url": "https://safetypro.vn",
            "logo": "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&q=80",
            "contactPoint": {
              "@type": "ContactPoint",
              "telephone": "+84-xxx-xxx-xxx",
              "contactType": "customer service"
            }
          })}
        </script>
      </Helmet>
      <div className="home-container bg-gradient-to-br from-blue-50 via-white to-purple-50 min-h-screen">
        <div className="max-w-[1440px] mx-auto px-4 py-6">
        {/* Hero Section */}
        <Hero />

        {/* Product Categories Section */}
        <CategoryCarousel onCategoryClick={handleCategoryClick} onViewAllClick={handleViewAllCategories} />

        {/* Elegant Divider */}
        <div className="flex justify-center py-8">
          <div className="relative w-4/5">
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
            <div className="absolute inset-0 flex justify-center">
              <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-blue-400 rounded-full -mt-1 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Con Số <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">Ấn Tượng</span>
            </h2>
            <div className="w-24 h-1 mx-auto bg-gradient-to-r from-blue-500 to-orange-400 rounded mb-6"></div>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg md:text-xl mb-12">
              Chúng tôi tự hào với những thành tựu và sự tin tưởng từ khách hàng
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="bg-white rounded-xl p-8 text-center group hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="text-4xl md:text-5xl font-bold text-blue-600 mb-4 group-hover:scale-105 transition-transform duration-300">10K+</div>
                <p className="text-gray-700 font-medium text-base">Khách Hàng Hài Lòng</p>
              </div>
              <div className="bg-white rounded-xl p-8 text-center group hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div className="text-4xl md:text-5xl font-bold text-green-600 mb-4 group-hover:scale-105 transition-transform duration-300">500+</div>
                <p className="text-gray-700 font-medium text-base">Sản Phẩm Chất Lượng</p>
              </div>
              <div className="bg-white rounded-xl p-8 text-center group hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="text-4xl md:text-5xl font-bold text-purple-600 mb-4 group-hover:scale-105 transition-transform duration-300">50+</div>
                <p className="text-gray-700 font-medium text-base">Đối Tác Tin Cậy</p>
              </div>
              <div className="bg-white rounded-xl p-8 text-center group hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-4xl md:text-5xl font-bold text-orange-600 mb-4 group-hover:scale-105 transition-transform duration-300">24/7</div>
                <p className="text-gray-700 font-medium text-base">Hỗ Trợ Khách Hàng</p>
              </div>
            </div>
          </div>
        </section>

        {/* Latest Collection */}
        <section className="py-12">
          <div className="px-6 lg:px-8">
            <LatestCollection />
          </div>
        </section>

        {/* Elegant Divider */}
        <div className="flex justify-center py-8">
          <div className="relative w-4/5">
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
            <div className="absolute inset-0 flex justify-center">
              <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full -mt-1 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Sale Products */}
        <section className="py-12">
          <div className="px-6 lg:px-8">
            <SaleProducts />
          </div>
        </section>

        {/* Best Seller */}
        <section className="py-12">
          <div className="px-6 lg:px-8">
            <BestSeller />
          </div>
        </section>

        {/* Elegant Divider */}
        <div className="flex justify-center py-8">
          <div className="relative w-4/5">
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
            <div className="absolute inset-0 flex justify-center">
              <div className="w-2 h-2 bg-gradient-to-r from-orange-400 to-red-400 rounded-full -mt-1 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Partners Showcase */}
        <PartnersShowcase />

        {/* Our Policy */}
        <OurPolicy />

        {/* Elegant Divider */}
        <div className="flex justify-center py-8">
          <div className="relative w-4/5">
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
            <div className="absolute inset-0 flex justify-center">
              <div className="w-2 h-2 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full -mt-1 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Newsletter Subscription Section - Modern Glassmorphism */}
        <NewsletterSubscription variant="modern" />
      </div>
    </div>
    </>
  )
}

export default Home
