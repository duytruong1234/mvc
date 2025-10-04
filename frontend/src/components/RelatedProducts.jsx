import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title'
import ProductItem from './ProductItem'

const RelatedProducts = ({category, subCategory, excludeProductId}) => {

    const {products} = useContext(ShopContext)
    const [related, setRelated] = useState([])

    useEffect(() => {
        if (products.length > 0) {
            let productsCopy = products.slice();

            // Filter by category and subCategory
            productsCopy = productsCopy.filter((item) => category === item.category)
            productsCopy = productsCopy.filter((item) => subCategory === item.subCategory)
            
            // Exclude the current product if excludeProductId is provided
            if (excludeProductId) {
                productsCopy = productsCopy.filter((item) => item._id !== excludeProductId)
            }

            setRelated(productsCopy.slice(0,5))
        }
    }, [products, category, subCategory, excludeProductId])

  return (
    <div className='my-24'>
        <div className='text-center text-3xl py-2'>
            <Title text1={'RELATED'} text2={'PRODUCTS'} />
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 gap-y-6'>
            {related.map((item, index) => (
                <ProductItem 
                    key={index} 
                    id={item._id} 
                    name={item.name} 
                    price={item.price} 
                    image={item.image}
                    stock={item.stock || item.totalStock}
                    stockBySize={item.stockBySize}
                    averageRating={item.averageRating || 0}
                    totalReviews={item.totalReviews || 0}
                    onSale={item.onSale}
                    salePrice={item.salePrice}
                    discountPercentage={item.discountPercentage}
                    isFlashSale={item.isFlashSale}
                    protectionType={item.protectionType}
                    safetyLevel={item.safetyLevel}
                    certifications={item.certifications}
                />
            ))}
        </div>
    </div>
  )
}

export default RelatedProducts
