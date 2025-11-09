var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');

const productsPath = path.join(__dirname, '../../data/products.json'); // Perbaiki path

// Helper function to read products
const readProducts = () => {
  try {
    return JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  } catch (error) {
    console.error('Error reading products:', error);
    return [];
  }
};

// Helper function to write products
const writeProducts = (products) => {
  fs.writeFileSync(productsPath, JSON.stringify(products, null, 2));
};

/* GET all products (API). */
router.get('/', function(req, res, next) {
  try {
    const products = readProducts();
    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reading products data'
    });
  }
});

/* GET single product (API). */
router.get('/:id', function(req, res, next) {
  try {
    const products = readProducts();
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reading product data'
    });
  }
});

/* POST create new product (API). */
router.post('/', function(req, res, next) {
  try {
    const products = readProducts();
    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      stock: req.body.stock,
      category: req.body.category,
      image: req.body.image || '/images/default.jpg',
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    products.push(newProduct);
    writeProducts(products);
    
    res.status(201).json({
      success: true,
      data: newProduct,
      message: 'Product created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating product'
    });
  }
});

module.exports = router;