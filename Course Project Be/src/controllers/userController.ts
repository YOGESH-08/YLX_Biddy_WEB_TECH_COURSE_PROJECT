import { Request, Response } from 'express';
import User from '../models/User';

export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req.user as any)._id).populate('likedProducts');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Update User Profile
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, regNo, roomNo, block, phone, campus, upiId, showUpiId } = req.body;
    const user = await User.findByIdAndUpdate(
      (req.user as any)._id,
      { name, regNo, roomNo, block, phone, campus, upiId, showUpiId },
      { new: true, runValidators: true }
    );
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Toggle Like Product
export const toggleLikeProduct = async (req: Request, res: Response) => {
  const { productId } = req.body;
  const userId = (req.user as any)._id;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!productId) return res.status(400).json({ message: 'Product ID is required' });

    const index = user.likedProducts.findIndex((id) => id.toString() === productId);

    if (index === -1) {
      user.likedProducts.push(productId);
      await user.save();
      return res.json({ message: 'Product liked', liked: true, likedProducts: user.likedProducts });
    }

    user.likedProducts.splice(index, 1);
    await user.save();
    return res.json({ message: 'Product unliked', liked: false, likedProducts: user.likedProducts });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
