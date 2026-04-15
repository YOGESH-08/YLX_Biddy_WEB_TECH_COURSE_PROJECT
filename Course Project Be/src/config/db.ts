import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI as string);
        console.log(`MongoDB Connected`);

        // Remove a stale unique index from an older auth schema if it still exists.
        const usersCollection = conn.connection.collection('users');
        const indexes = await usersCollection.indexes();
        const hasLegacyFirebaseIndex = indexes.some((index) => index.name === 'firebaseUID_1');

        if (hasLegacyFirebaseIndex) {
            await usersCollection.dropIndex('firebaseUID_1');
            console.log('Dropped legacy MongoDB index: firebaseUID_1');
        }
    } catch (error: any) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
