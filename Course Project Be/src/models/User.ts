import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  googleId?: string;
  name: string;
  email: string;
  password?: string;
  regNo?: string;
  roomNo?: string;
  block?: string;
  phone?: string;
  campus?: string;
  upiId?: string;
  showUpiId: boolean;
  likedProducts: mongoose.Types.ObjectId[];
  role: 'user' | 'admin';
  warnings: number;
  isBanned: boolean;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  googleId: { type: String, unique: true, sparse: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, select: false },
  regNo: { type: String },
  roomNo: { type: String },
  block: { type: String },
  phone: { type: String },
  campus: { type: String },
  upiId: { type: String },
  showUpiId: { type: Boolean, default: false },
  likedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  warnings: { type: Number, default: 0 },
  isBanned: { type: Boolean, default: false },
}, {
  timestamps: true,
});

export default mongoose.model<IUser>('User', UserSchema);
