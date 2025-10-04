// Test file để debug payment verification flow
import axios from 'axios';

const backendUrl = 'http://localhost:4000';

// Simulate payment verification
const testPaymentVerification = async (token, orderId) => {
    try {
        console.log('=== TESTING PAYMENT VERIFICATION ===');
        console.log('Token:', token ? `${token.substring(0, 20)}...` : 'No token');
        console.log('OrderId:', orderId);
        
        const response = await axios.post(
            backendUrl + '/api/order/verify', 
            {
                orderId,
                paymentStatus: 'success'
            },
            { headers: { token } }
        );
        
        console.log('Response:', response.data);
        return response.data;
        
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
        return { success: false, error: error.response?.data || error.message };
    }
};

// Test function for debugging
const debugPaymentFlow = async () => {
    // You can call this function with actual token and orderId for testing
    // testPaymentVerification('your_token_here', 'your_order_id_here');
    console.log('Payment verification test utility loaded');
};

// Export for use in browser console or other test files
if (typeof window !== 'undefined') {
    window.testPaymentVerification = testPaymentVerification;
    window.debugPaymentFlow = debugPaymentFlow;
}

export { testPaymentVerification, debugPaymentFlow };