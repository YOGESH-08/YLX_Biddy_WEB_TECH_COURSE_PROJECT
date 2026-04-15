import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  owner: mongoose.Types.ObjectId;
  title: string;
  description: string;
  price: number;
  type: 'buy' | 'rent' | 'bid';
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair';
  status: 'available' | 'sold' | 'rented';
  images: string[];
  tags: string[];
  pickupModes: string[];
  quantity: number;
  conditionRating: number;
  featured: boolean;
  isNegotiable: boolean;
  acceptsReturns: boolean;
  availableFrom?: Date;
  locationNote?: string;
  specifications?: {
    brand?: string;
    model?: string;
    color?: string;
    warrantyMonths?: number;
  };
  // Specific fields based on type
  bidEndTime?: Date;
  currentBid?: number;
  bidHistory: {
    user: mongoose.Types.ObjectId;
    amount: number;
    createdAt: Date;
  }[];
  rentDuration?: number; // in hours/days
  interestedUsers: {
    user: mongoose.Types.ObjectId;
    createdAt: Date;
  }[];
  selectedInterestedUser?: mongoose.Types.ObjectId;
  contentStatus: 'pending' | 'approved' | 'flagged' | 'rejected';
  flagReason?: string;
  createdAt: Date;
}

const ProductSchema: Schema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true }, // Base price or Rent price
  type: { type: String, enum: ['buy', 'rent', 'bid'], required: true },
  category: { type: String, default: 'general' },
  condition: { type: String, enum: ['new', 'like-new', 'good', 'fair'], default: 'good' },
  status: { type: String, enum: ['available', 'sold', 'rented'], default: 'available' },
  images: [{ type: String }],
  tags: [{ type: String }],
  pickupModes: [{ type: String, enum: ['meetup', 'delivery', 'hostel-pickup'] }],
  quantity: { type: Number, default: 1, min: 1 },
  conditionRating: { type: Number, default: 3, min: 1, max: 5 },
  featured: { type: Boolean, default: false },
  isNegotiable: { type: Boolean, default: false },
  acceptsReturns: { type: Boolean, default: false },
  availableFrom: { type: Date },
  locationNote: { type: String },
  specifications: {
    brand: { type: String },
    model: { type: String },
    color: { type: String },
    warrantyMonths: { type: Number, min: 0 },
  },
  
  // Bid specific
  bidEndTime: { type: Date },
  currentBid: { type: Number, default: 0 },
  bidHistory: [
    {
      user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      amount: { type: Number, required: true },
      createdAt: { type: Date, default: Date.now },
      _id: false,
    },
  ],
  
  // Rent specific
  rentDuration: { type: Number }, // Standard duration if applicable
  interestedUsers: [
    {
      user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      createdAt: { type: Date, default: Date.now },
      _id: false,
    },
  ],
  selectedInterestedUser: { type: Schema.Types.ObjectId, ref: 'User' },

  // Moderation
  contentStatus: { type: String, enum: ['pending', 'approved', 'flagged', 'rejected'], default: 'pending' },
  flagReason: { type: String },
}, {
  timestamps: true,
});

export default mongoose.model<IProduct>('Product', ProductSchema);
