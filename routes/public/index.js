var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');

const productsPath = path.join(__dirname, '../../data/products.json');

/* GET home page. */
router.get('/', function(req, res, next) {
  try {
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    res.render('index', { 
      title: 'Fruitly - Fresh Fruits Store',
      featuredProducts: products.slice(0, 3),
      content: null
    });
  } catch (error) {
    console.error('Error reading products:', error);
    res.render('index', { 
      title: 'Fruitly - Fresh Fruits Store',
      featuredProducts: [],
      content: null
    });
  }
});

module.exports = router;