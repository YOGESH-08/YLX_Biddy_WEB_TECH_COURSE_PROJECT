"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const User_1 = __importDefault(require("../models/User"));
const Product_1 = __importDefault(require("../models/Product"));
const db_1 = __importDefault(require("../config/db"));
dotenv_1.default.config();
const seedData = async () => {
    await (0, db_1.default)();
    try {
        // Clear existing data
        await User_1.default.deleteMany({});
        await Product_1.default.deleteMany({});
        console.log('Data Cleared');
        // Create a dummy user
        const user = await User_1.default.create({
            googleId: 'dummy_google_id_123',
            name: 'John Doe',
            email: 'john@example.com',
            regNo: '21BCE0001',
            roomNo: '101',
            block: 'A',
            phone: '9876543210',
            likedProducts: []
        });
        console.log('User Created:', user.name);
        // Create Products
        const products = [
            {
                owner: user._id,
                title: 'Engineering Mathematics Textbook',
                description: 'Hardly used, good condition.',
                price: 500,
                type: 'buy',
                status: 'available',
                images: ['https://placehold.co/600x400?text=Math+Book'],
            },
            {
                owner: user._id,
                title: 'Scientific Calculator fx-991EX',
                description: 'Essential for exams. Rent per day.',
                price: 50, // rent per day
                type: 'rent',
                status: 'available',
                rentDuration: 24, // hours
                images: ['https://placehold.co/600x400?text=Calculator'],
            },
            {
                owner: user._id,
                title: 'Rare Vintage Watch',
                description: 'Bidding starts at 1000. Ends in 24 hours.',
                price: 1000,
                type: 'bid',
                status: 'available',
                currentBid: 1000,
                bidEndTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
                images: ['https://placehold.co/600x400?text=Watch'],
            },
            {
                owner: user._id,
                title: 'Gaming Laptop',
                description: 'High specs. Urgent sell.',
                price: 45000,
                type: 'buy',
                status: 'available',
                images: ['https://placehold.co/600x400?text=Laptop'],
            },
            {
                owner: user._id,
                title: 'Bicycle (Blue)',
                description: 'Good for campus commute.',
                price: 3000,
                type: 'bid',
                status: 'available',
                currentBid: 3000,
                bidEndTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
                images: ['https://placehold.co/600x400?text=Bicycle'],
            },
            {
                owner: user._id,
                title: 'Lab Coat (M)',
                description: 'Used for one semester.',
                price: 200,
                type: 'rent',
                status: 'available',
                rentDuration: 48,
                images: ['https://placehold.co/600x400?text=Lab+Coat'],
            }
        ];
        await Product_1.default.insertMany(products);
        console.log('Products Seeded:', products.length);
        process.exit();
    }
    catch (err) {
        console.error('Error Seeding Data:', err);
        process.exit(1);
    }
};
seedData();
