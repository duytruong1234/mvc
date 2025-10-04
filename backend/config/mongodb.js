import mongoose from "mongoose";

const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => {
            console.log("DB Connected");
        })

        mongoose.connection.on('error', (err) => {
            console.error("DB Connection Error:", err);
        })

        mongoose.connection.on('disconnected', () => {
            console.log("DB Disconnected");
        })

        await mongoose.connect(process.env.MONGODB_URI)
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}

export default connectDB;
