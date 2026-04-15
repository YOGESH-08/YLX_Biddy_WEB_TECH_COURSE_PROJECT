"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const ProductSchema = new mongoose_1.Schema({
    owner: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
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
            user: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
            amount: { type: Number, required: true },
            createdAt: { type: Date, default: Date.now },
            _id: false,
        },
    ],
    // Rent specific
    rentDuration: { type: Number }, // Standard duration if applicable
    interestedUsers: [
        {
            user: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
            createdAt: { type: Date, default: Date.now },
            _id: false,
        },
    ],
    selectedInterestedUser: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User' },
    // Moderation
    contentStatus: { type: String, enum: ['pending', 'approved', 'flagged', 'rejected'], default: 'pending' },
    flagReason: { type: String },
}, {
    timestamps: true,
});
exports.default = mongoose_1.default.model('Product', ProductSchema);
