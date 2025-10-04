import userModel from "../models/userModel.js";

// add products to user cart
const addToCart = async (req, res) => {
    try {
        const { userId, itemId, size } = req.body;
        console.log('=== ADD TO CART BACKEND ===');
        console.log('userId:', userId);
        console.log('itemId:', itemId);
        console.log('size:', size);

        if (!userId) {
            console.log('No userId provided');
            return res.json({ success: false, message: "User ID not provided" });
        }

        const userData = await userModel.findById(userId);
        if (!userData) {
            console.log('User not found:', userId);
            return res.json({ success: false, message: "User not found" });
        }

        let cartData = userData.cartData || {};
        console.log('Current cart data:', cartData);

        if (cartData[itemId]) {
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1;
            } else {
                cartData[itemId][size] = 1;
            }
        } else {
            cartData[itemId] = {};
            cartData[itemId][size] = 1;
        }

        console.log('Updated cart data:', cartData);

        await userModel.findByIdAndUpdate(userId, { cartData });

        res.json({ success: true, message: "Added To Cart" });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// update user cart
const updateCart = async (req, res) => {
    try {
        const { userId, itemId, size, quantity } = req.body;

        const userData = await userModel.findById(userId);
        let cartData = await userData.cartData;

        cartData[itemId][size] = quantity;

        await userModel.findByIdAndUpdate(userId, { cartData });
        res.json({ success: true, message: "Cart Updated" });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// get user cart data
const getUserCart = async (req, res) => {
    try {
        const { userId } = req.body;
        console.log('Getting cart for userId:', userId);

        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({ success: false, message: "User not found" });
        }

        let cartData = await userData.cartData;
        console.log('Cart data found:', cartData);

        res.json({ success: true, cartData });

    } catch (error) {
        console.log('getUserCart error:', error);
        res.json({ success: false, message: error.message });
    }
}

// clear user cart
const clearCart = async (req, res) => {
    try {
        const { userId } = req.body;
        console.log('Clearing cart for userId:', userId);

        const userData = await userModel.findById(userId);
        if (!userData) {
            return res.json({ success: false, message: "User not found" });
        }

        // Clear cart data
        await userModel.findByIdAndUpdate(userId, { cartData: {} });
        console.log('Cart cleared successfully for userId:', userId);

        res.json({ success: true, message: "Cart cleared successfully" });

    } catch (error) {
        console.log('clearCart error:', error);
        res.json({ success: false, message: error.message });
    }
}

export { addToCart, updateCart, getUserCart, clearCart }