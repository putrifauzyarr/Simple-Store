var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');

const ordersPath = path.join(__dirname, '../../data/orders.json'); // Perbaiki path

// Helper function to read orders
const readOrders = () => {
  try {
    return JSON.parse(fs.readFileSync(ordersPath, 'utf8'));
  } catch (error) {
    console.error('Error reading orders:', error);
    return [];
  }
};

// Helper function to write orders
const writeOrders = (orders) => {
  fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2));
};

/* GET all orders (API). */
router.get('/', function(req, res, next) {
  try {
    const orders = readOrders();
    res.json({
      success: true,
      data: orders,
      count: orders.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reading orders data'
    });
  }
});

/* GET single order (API). */
router.get('/:id', function(req, res, next) {
  try {
    const orders = readOrders();
    const order = orders.find(o => o.id === parseInt(req.params.id));
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reading order data'
    });
  }
});

/* POST create new order (API). */
router.post('/', function(req, res, next) {
  try {
    const orders = readOrders();
    const newOrder = {
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      userId: req.body.userId,
      products: req.body.products,
      totalAmount: req.body.totalAmount,
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    orders.push(newOrder);
    writeOrders(orders);
    
    res.status(201).json({
      success: true,
      data: newOrder,
      message: 'Order created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating order'
    });
  }
});

module.exports = router;