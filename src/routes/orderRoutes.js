const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.json(orders);
});

router.post('/', requireAuth, async (req, res) => {
  const { items = [], shippingAddress } = req.body;

  if (!items.length || !shippingAddress) {
    return res.status(400).json({ message: 'Cart items and shipping address are required.' });
  }

  const productIds = items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  try {
    const orderItems = [];
    let total = 0;

    for (const item of items) {
      const product = productMap.get(String(item.productId));
      const quantity = Number(item.quantity);

      if (!product || !Number.isInteger(quantity) || quantity < 1) {
        throw new Error('One or more cart items are invalid.');
      }

      if (product.stock < quantity) {
        throw new Error(`${product.name} has only ${product.stock} item(s) in stock.`);
      }

      product.stock -= quantity;
      await product.save();

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity
      });
      total += product.price * quantity;
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      total,
      shippingAddress
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  ).populate('user', 'name email');

  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  res.json(order);
});

module.exports = router;
