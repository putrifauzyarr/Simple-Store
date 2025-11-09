var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');

const productsPath = path.join(__dirname, '../../data/products.json');
const ordersPath = path.join(__dirname, '../../data/orders.json');

// Helper functions
const readProducts = () => {
  try {
    return JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  } catch (error) {
    return [];
  }
};

const readOrders = () => {
  try {
    return JSON.parse(fs.readFileSync(ordersPath, 'utf8'));
  } catch (error) {
    return [];
  }
};

const writeOrders = (orders) => {
  fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2));
};

// In-memory cart (untuk demo)
let cart = [];

/* GET cart page */
router.get('/', function(req, res, next) {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  res.render('cart', {
    title: 'Shopping Cart',
    cart: cart,
    total: total
  });
});

/* POST add to cart */
router.post('/add/:productId', function(req, res, next) {
  try {
    const products = readProducts();
    const product = products.find(p => p.id === parseInt(req.params.productId));
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if product already in cart
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1
      });
    }

    res.json({ success: true, message: 'Product added to cart', cartCount: cart.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding to cart' });
  }
});

/* POST update cart quantity */
router.post('/update/:productId', function(req, res, next) {
  try {
    const quantity = parseInt(req.body.quantity);
    const cartItem = cart.find(item => item.id === parseInt(req.params.productId));
    
    if (cartItem && quantity > 0) {
      cartItem.quantity = quantity;
    } else if (cartItem && quantity === 0) {
      cart = cart.filter(item => item.id !== parseInt(req.params.productId));
    }
    
    res.redirect('/cart');
  } catch (error) {
    res.status(500).send('Error updating cart');
  }
});

/* POST remove from cart */
router.post('/remove/:productId', function(req, res, next) {
  try {
    cart = cart.filter(item => item.id !== parseInt(req.params.productId));
    res.redirect('/cart');
  } catch (error) {
    res.status(500).send('Error removing from cart');
  }
});

/* POST checkout */
router.post('/checkout', function(req, res, next) {
  try {
    if (cart.length === 0) {
      return res.redirect('/cart');
    }

    const orders = readOrders();
    const newOrder = {
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      userId: 1, // Default user for demo
      products: cart.map(item => ({
        productId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      totalAmount: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0]
    };

    orders.push(newOrder);
    writeOrders(orders);
    
    // Clear cart
    cart = [];
    
    res.render('order-success', {
      title: 'Order Successful',
      order: newOrder
    });
  } catch (error) {
    res.status(500).send('Error during checkout');
  }
});

module.exports = router;