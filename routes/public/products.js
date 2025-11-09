var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');

const productsPath = path.join(__dirname, '../../data/products.json');

// Helper function to read products
const readProducts = () => {
  try {
    return JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  } catch (error) {
    return [];
  }
};

/* GET all products page. */
router.get('/', function(req, res, next) {
  const products = readProducts();
  res.render('products', { 
    title: 'Our Products',
    products: products
  });
});

/* GET single product page. */
router.get('/:id', function(req, res, next) {
  const products = readProducts();
  const product = products.find(p => p.id === parseInt(req.params.id));
  
  if (!product) {
    return res.status(404).render('error', { 
      message: 'Product not found',
      error: { status: 404 }
    });
  }
  
  res.render('product-detail', { 
    title: product.name,
    product: product
  });
});

module.exports = router;