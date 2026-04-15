import { Request, Response } from 'express';
import Product from '../models/Product';
import redis from '../config/redis';

const PRODUCT_OWNER_FIELDS = 'name email regNo roomNo block phone campus upiId showUpiId';
const INTERESTED_USER_FIELDS = 'name email phone regNo roomNo block campus';
const BID_USER_FIELDS = 'name email phone regNo roomNo block campus';

const normalizeStringArray = (value: unknown) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const normalizeBoolean = (value: unknown, fallback = false) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }

  return fallback;
};

const normalizeNumber = (value: unknown, fallback?: number) => {
  const parsed = Number(value);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return fallback;
};

const normalizeDate = (value: unknown) => {
  if (!value) {
    return undefined;
  }
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

const buildProductPayload = (body: Record<string, any>, replaceAll = false) => {
  const hasOwn = (key: string) => Object.prototype.hasOwnProperty.call(body, key);
  const hasSpecOwn = (key: string) =>
    body.specifications && Object.prototype.hasOwnProperty.call(body.specifications, key);
  const normalizedType = hasOwn('type') ? String(body.type).toLowerCase() : undefined;
  const productImages = hasOwn('images') || hasOwn('image')
    ? Array.isArray(body.images)
      ? normalizeStringArray(body.images)
      : normalizeStringArray(body.image || body.images)
    : undefined;
  const price = hasOwn('price') ? normalizeNumber(body.price) : undefined;
  const rentDuration = hasOwn('rentDuration') ? normalizeNumber(body.rentDuration) : undefined;
  const quantity = hasOwn('quantity') ? normalizeNumber(body.quantity, 1) : undefined;
  const conditionRating = hasOwn('conditionRating') ? normalizeNumber(body.conditionRating, 3) : undefined;
  const warrantyMonths = hasSpecOwn('warrantyMonths')
    ? normalizeNumber(body.specifications?.warrantyMonths)
    : undefined;

  const payload: Record<string, any> = {
    title: hasOwn('title') ? body.title?.trim() : undefined,
    description: hasOwn('description') ? body.description?.trim() : undefined,
    price,
    type: normalizedType,
    category: hasOwn('category') ? body.category?.trim() : replaceAll ? 'general' : undefined,
    condition: hasOwn('condition') ? body.condition : replaceAll ? 'good' : undefined,
    status: hasOwn('status') ? body.status : replaceAll ? 'available' : undefined,
    images: productImages,
    tags: hasOwn('tags') ? normalizeStringArray(body.tags) : undefined,
    pickupModes: hasOwn('pickupModes') ? normalizeStringArray(body.pickupModes) : undefined,
    quantity: quantity ?? (replaceAll ? 1 : undefined),
    conditionRating: conditionRating ?? (replaceAll ? 3 : undefined),
    featured: hasOwn('featured') ? normalizeBoolean(body.featured, false) : replaceAll ? false : undefined,
    isNegotiable: hasOwn('isNegotiable') ? normalizeBoolean(body.isNegotiable, false) : replaceAll ? false : undefined,
    acceptsReturns: hasOwn('acceptsReturns') ? normalizeBoolean(body.acceptsReturns, false) : replaceAll ? false : undefined,
    availableFrom: hasOwn('availableFrom') ? normalizeDate(body.availableFrom) : undefined,
    locationNote: hasOwn('locationNote') ? body.locationNote?.trim() : undefined,
    bidEndTime:
      normalizedType === 'bid' || (!normalizedType && hasOwn('bidEndTime'))
        ? normalizeDate(body.bidEndTime)
        : replaceAll
          ? undefined
          : undefined,
    currentBid: normalizedType === 'bid' ? price || 0 : replaceAll ? 0 : undefined,
    rentDuration:
      normalizedType === 'rent' || (!normalizedType && hasOwn('rentDuration'))
        ? rentDuration
        : replaceAll
          ? undefined
          : undefined,
    specifications:
      body.specifications || replaceAll
        ? {
            brand: hasSpecOwn('brand') ? body.specifications?.brand?.trim() : undefined,
            model: hasSpecOwn('model') ? body.specifications?.model?.trim() : undefined,
            color: hasSpecOwn('color') ? body.specifications?.color?.trim() : undefined,
            warrantyMonths,
          }
        : undefined,
  };

  const cleanedPayload = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );

  if (cleanedPayload.specifications) {
    const specifications = Object.fromEntries(
      Object.entries(cleanedPayload.specifications).filter(([, value]) => value !== undefined && value !== '')
    );

    if (Object.keys(specifications).length === 0) {
      delete cleanedPayload.specifications;
    } else {
      cleanedPayload.specifications = specifications;
    }
  }

  return cleanedPayload;
};

const validateProductPayload = (payload: Record<string, any>, isPartial = false) => {
  if (!isPartial) {
    if (!payload.title || !payload.description || !payload.type || !payload.price) {
      return 'Title, description, price, and type are required';
    }
  }

  if (payload.type && !['buy', 'rent', 'bid'].includes(payload.type)) {
    return 'Invalid product type';
  }

  if (payload.status && !['available', 'sold', 'rented'].includes(payload.status)) {
    return 'Invalid product status';
  }

  if (payload.condition && !['new', 'like-new', 'good', 'fair'].includes(payload.condition)) {
    return 'Invalid condition value';
  }

  if (payload.price !== undefined && payload.price <= 0) {
    return 'Price must be greater than 0';
  }

  if (payload.quantity !== undefined && payload.quantity <= 0) {
    return 'Quantity must be at least 1';
  }

  if (payload.conditionRating !== undefined && (payload.conditionRating < 1 || payload.conditionRating > 5)) {
    return 'Condition rating must be between 1 and 5';
  }

  if (payload.type === 'bid' && !payload.bidEndTime) {
    return 'Bid listings require an end time';
  }

  if (payload.type === 'rent' && (!payload.rentDuration || payload.rentDuration <= 0)) {
    return 'Rent listings require a valid duration';
  }

  return null;
};

const getOwnedProduct = async (productId: string, userId: string) => {
  const product = await Product.findById(productId);
  if (!product) {
    return { error: { status: 404, message: 'Product not found' } };
  }

  if (product.owner.toString() !== userId) {
    return { error: { status: 403, message: 'You can only modify your own listings' } };
  }

  return { product };
};

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.find({ status: 'available' })
      .populate('owner', PRODUCT_OWNER_FIELDS)
      .populate('interestedUsers.user', INTERESTED_USER_FIELDS)
      .populate('selectedInterestedUser', INTERESTED_USER_FIELDS)
      .populate('bidHistory.user', BID_USER_FIELDS)
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('owner', PRODUCT_OWNER_FIELDS)
      .populate('interestedUsers.user', INTERESTED_USER_FIELDS)
      .populate('bidHistory.user', BID_USER_FIELDS);
      // selectedInterestedUser is the approved buyer/renter for contact/payment reveal
    await product?.populate('selectedInterestedUser', INTERESTED_USER_FIELDS);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json(product);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const payload = buildProductPayload(req.body, true);
    const validationError = validateProductPayload(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const product = new Product({
      owner: (req.user as any)._id,
      contentStatus: 'approved',
      ...payload,
    });
    await product.save();
    await product.populate('owner', PRODUCT_OWNER_FIELDS);
    const populatedProduct = await product.populate('interestedUsers.user', INTERESTED_USER_FIELDS);
    await populatedProduct.populate('selectedInterestedUser', INTERESTED_USER_FIELDS);
    await populatedProduct.populate('bidHistory.user', BID_USER_FIELDS);
    res.status(201).json(populatedProduct);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const replaceProduct = async (req: Request, res: Response) => {
  const userId = (req.user as any)._id.toString();
  const productId = String(req.params.id);

  try {
    const owned = await getOwnedProduct(productId, userId);
    if (owned.error) {
      return res.status(owned.error.status).json({ message: owned.error.message });
    }

    const payload = buildProductPayload(req.body, true);
    const validationError = validateProductPayload(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    Object.assign(owned.product!, payload);
    await owned.product!.save();
    await owned.product!.populate('owner', PRODUCT_OWNER_FIELDS);
    const populatedProduct = await owned.product!.populate('interestedUsers.user', INTERESTED_USER_FIELDS);
    await populatedProduct.populate('selectedInterestedUser', INTERESTED_USER_FIELDS);
    await populatedProduct.populate('bidHistory.user', BID_USER_FIELDS);
    return res.json(populatedProduct);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const patchProduct = async (req: Request, res: Response) => {
  const userId = (req.user as any)._id.toString();
  const productId = String(req.params.id);

  try {
    const owned = await getOwnedProduct(productId, userId);
    if (owned.error) {
      return res.status(owned.error.status).json({ message: owned.error.message });
    }

    const payload = buildProductPayload(req.body);
    const validationError = validateProductPayload(payload, true);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    Object.assign(owned.product!, payload);
    await owned.product!.save();
    await owned.product!.populate('owner', PRODUCT_OWNER_FIELDS);
    const populatedProduct = await owned.product!.populate('interestedUsers.user', INTERESTED_USER_FIELDS);
    await populatedProduct.populate('selectedInterestedUser', INTERESTED_USER_FIELDS);
    await populatedProduct.populate('bidHistory.user', BID_USER_FIELDS);
    return res.json(populatedProduct);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  const userId = (req.user as any)._id.toString();
  const productId = String(req.params.id);

  try {
    const owned = await getOwnedProduct(productId, userId);
    if (owned.error) {
      return res.status(owned.error.status).json({ message: owned.error.message });
    }

    await owned.product!.deleteOne();
    return res.json({ message: 'Product deleted successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const buyProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req.user as any)._id.toString();

  try {
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (!['buy', 'rent'].includes(product.type)) return res.status(400).json({ message: 'Not an interest-based product' });
    if (product.owner.toString() === userId) return res.status(400).json({ message: 'You cannot request your own listing' });

    const existingIndex = product.interestedUsers.findIndex((entry) => entry.user.toString() === userId);
    if (existingIndex !== -1) {
      return res.json({ message: 'Interest already confirmed', position: existingIndex + 1 });
    }

    const queueLength = product.interestedUsers.length;
    if (queueLength >= 5) {
      return res.status(429).json({ message: 'Queue full. Please wait.' });
    }

    product.interestedUsers.push({
      user: (req.user as any)._id,
      createdAt: new Date(),
    });
    await product.save();

    res.json({ message: 'Added to purchase queue', position: queueLength + 1 });

  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const selectInterestedUser = async (req: Request, res: Response) => {
  const userId = (req.user as any)._id.toString();
  const productId = String(req.params.id);
  const selectedUserId = String(req.body.userId || '');

  try {
    const owned = await getOwnedProduct(productId, userId);
    if (owned.error) {
      return res.status(owned.error.status).json({ message: owned.error.message });
    }

    const product = owned.product!;
    if (!['buy', 'rent'].includes(product.type)) {
      return res.status(400).json({ message: 'Customer lock is only available for buy or rent listings' });
    }

    if (!selectedUserId) {
      return res.status(400).json({ message: 'Interested user id is required' });
    }

    const isInterestedUser = product.interestedUsers.some((entry) => entry.user.toString() === selectedUserId);
    if (!isInterestedUser) {
      return res.status(400).json({ message: 'This user has not confirmed interest for this listing' });
    }

    product.selectedInterestedUser = selectedUserId as any;
    await product.save();
    await product.populate('owner', PRODUCT_OWNER_FIELDS);
    await product.populate('interestedUsers.user', INTERESTED_USER_FIELDS);
    const populatedProduct = await product.populate('selectedInterestedUser', INTERESTED_USER_FIELDS);
    return res.json({ message: 'Interested user locked successfully', product: populatedProduct });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const placeBid = async (req: Request, res: Response) => {
  const { id } = req.params;
  const amount = Number(req.body.amount);
  const userId = (req.user as any)._id.toString();

  try {
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.type !== 'bid') return res.status(400).json({ message: 'Not a bidding product' });
    if (product.owner.toString() === userId) return res.status(400).json({ message: 'You cannot bid on your own listing' });
    if (!Number.isFinite(amount)) return res.status(400).json({ message: 'Bid amount is invalid' });
    if (product.bidEndTime && new Date(product.bidEndTime).getTime() <= Date.now()) {
      return res.status(400).json({ message: 'This auction has ended' });
    }

    if (amount <= product.currentBid!) {
      return res.status(400).json({ message: 'Bid must be higher than current bid' });
    }

    product.currentBid = amount;
    product.bidHistory.unshift({
      user: (req.user as any)._id,
      amount,
      createdAt: new Date(),
    });
    await product.save();

    const bidEntry = JSON.stringify({ userId, amount, timestamp: new Date() });
    await redis.lpush(`product:bids:${id}`, bidEntry);

    res.json({ message: 'Bid placed successfully', currentBid: amount });

  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
