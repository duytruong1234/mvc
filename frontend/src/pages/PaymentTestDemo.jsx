import React from 'react'
import { useNavigate } from 'react-router-dom'

const PaymentTestDemo = () => {
  const navigate = useNavigate()

  const handleTestPaymentSuccess = () => {
    // Test with order details
    const mockOrderDetails = {
      orderId: 'ORD' + Date.now().toString().slice(-8),
      amount: 1250000,
      paymentMethod: 'COD',
      _id: '507f1f77bcf86cd799439011'
    }

    navigate('/payment-success', {
      state: { orderDetails: mockOrderDetails }
    })
  }

  const handleTestPaymentSuccessWithParams = () => {
    // Test with URL parameters
    const orderId = 'ORD' + Date.now().toString().slice(-8)
    navigate(`/payment-success?orderId=${orderId}&success=true`)
  }

  const handleTestPaymentSuccessMinimal = () => {
    // Test minimal success page
    navigate('/payment-success')
  }

  const handleTestStripeSuccess = () => {
    // Test Stripe success
    const mockStripeDetails = {
      orderId: 'STRIPE_' + Date.now().toString().slice(-8),
      amount: 2500000,
      paymentMethod: 'Stripe',
      status: 'success'
    }

    navigate('/payment-success', {
      state: { orderDetails: mockStripeDetails }
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-center mb-8 text-gray-800">
          🧪 Test Payment Success Page
        </h1>
        
        <div className="space-y-4">
          <button
            onClick={handleTestPaymentSuccess}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Test COD Success (with details)
          </button>

          <button
            onClick={handleTestStripeSuccess}
            className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Test Stripe Success (with details)
          </button>

          <button
            onClick={handleTestPaymentSuccessWithParams}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors"
          >
            Test Success (URL params)
          </button>

          <button
            onClick={handleTestPaymentSuccessMinimal}
            className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Test Success (minimal)
          </button>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Click any button to test the payment success page</p>
        </div>
      </div>
    </div>
  )
}

export default PaymentTestDemo