"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const connectDB = async () => {
    try {
        const conn = await mongoose_1.default.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected`);
        // Remove a stale unique index from an older auth schema if it still exists.
        const usersCollection = conn.connection.collection('users');
        const indexes = await usersCollection.indexes();
        const hasLegacyFirebaseIndex = indexes.some((index) => index.name === 'firebaseUID_1');
        if (hasLegacyFirebaseIndex) {
            await usersCollection.dropIndex('firebaseUID_1');
            console.log('Dropped legacy MongoDB index: firebaseUID_1');
        }
    }
    catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};
exports.default = connectDB;
