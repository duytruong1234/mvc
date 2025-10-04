// Test script để gọi API test-stock-check
const testStockCheck = async () => {
    try {
        console.log('🧪 Testing stock check API...');
        
        // Get products info first
        console.log('📦 Getting products info...');
        const productsRes = await fetch('http://localhost:4000/api/test-utils/products-info');
        const productsData = await productsRes.json();
        console.log('Products in database:', JSON.stringify(productsData, null, 2));

        // Test stock check
        console.log('\n🔍 Testing stock check...');
        const stockRes = await fetch('http://localhost:4000/api/test-utils/test-stock-check', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const stockData = await stockRes.json();
        console.log('Stock check result:', JSON.stringify(stockData, null, 2));

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
};

testStockCheck();
