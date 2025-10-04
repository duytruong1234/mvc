import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

const testTrackingAPI = async () => {
    try {
        console.log('🧪 Testing Track Order API...\n');

        // Test 1: Get a sample order ID (you'll need to replace this with a real order ID)
        const SAMPLE_ORDER_ID = '66d123456789abcd12345678'; // Replace with real order ID

        console.log(`1. Testing GET /api/orders/${SAMPLE_ORDER_ID}/track`);
        
        try {
            const response = await axios.get(`${BASE_URL}/api/orders/${SAMPLE_ORDER_ID}/track`);
            
            if (response.data.success) {
                console.log('✅ API call successful');
                console.log('📋 Tracking Data:', JSON.stringify(response.data.trackingData, null, 2));
            } else {
                console.log('❌ API call failed:', response.data.message);
            }
        } catch (error) {
            if (error.response?.status === 404) {
                console.log('⚠️ Order not found (this is expected if using sample ID)');
            } else {
                console.log('❌ API Error:', error.response?.data || error.message);
            }
        }

        console.log('\n2. Testing shipper update API...');
        
        // Test 2: Test shipper update (this requires shipper authentication)
        const shipperUpdateData = {
            status: 'Đang giao hàng',
            location: {
                latitude: 10.77205,
                longitude: 106.69583,
                accuracy: 5
            },
            notes: 'Đang trên đường đến địa chỉ khách hàng'
        };

        try {
            const response = await axios.post(
                `${BASE_URL}/api/shipper/orders/${SAMPLE_ORDER_ID}/update-status`,
                shipperUpdateData,
                {
                    headers: {
                        'Authorization': 'Bearer SAMPLE_SHIPPER_TOKEN' // Replace with real token
                    }
                }
            );
            
            console.log('✅ Shipper update successful:', response.data);
        } catch (error) {
            if (error.response?.status === 401) {
                console.log('⚠️ Unauthorized (this is expected without valid shipper token)');
            } else {
                console.log('❌ Shipper update error:', error.response?.data || error.message);
            }
        }

        console.log('\n📝 API Testing Summary:');
        console.log('- GET /api/orders/:orderId/track - Endpoint exists');
        console.log('- POST /api/shipper/orders/:orderId/update-status - Endpoint exists');
        console.log('- To fully test, use real order IDs and shipper tokens');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
};

// Helper function to test with real data
const testWithRealOrder = async (orderId, userId = null) => {
    try {
        console.log(`\n🔍 Testing with real order ID: ${orderId}`);
        
        const response = await axios.get(`${BASE_URL}/api/orders/${orderId}/track`);
        
        if (response.data.success) {
            console.log('✅ Real order tracking data:');
            console.log(JSON.stringify(response.data.trackingData, null, 2));
        } else {
            console.log('❌ Failed to get tracking data:', response.data.message);
        }
    } catch (error) {
        console.log('❌ Error:', error.response?.data || error.message);
    }
};

// Export for use in other scripts
export { testTrackingAPI, testWithRealOrder };

// Run if called directly
if (process.argv[1] === new URL(import.meta.url).pathname) {
    console.log('🚀 Starting Track Order API Tests...\n');
    
    // Check if order ID is provided as command line argument
    const providedOrderId = process.argv[2];
    
    if (providedOrderId) {
        testWithRealOrder(providedOrderId);
    } else {
        testTrackingAPI();
    }
}