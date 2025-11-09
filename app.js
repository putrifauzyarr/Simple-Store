var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var methodOverride = require('method-override');

// Public Routes (HTML)
var indexRouter = require('./routes/public/index');
var usersRouter = require('./routes/public/users');
var productsRouter = require('./routes/public/products');
var cartRouter = require('./routes/public/cart'); // TAMBAHKAN INI

// API Routes (JSON)
var apiUsersRouter = require('./routes/api/users');
var apiProductsRouter = require('./routes/api/products');
var apiOrdersRouter = require('./routes/api/orders');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Public Routes (HTML)
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/products', productsRouter);
app.use('/cart', cartRouter); // TAMBAHKAN INI

// API Routes (JSON)
app.use('/api/users', apiUsersRouter);
app.use('/api/products', apiProductsRouter);
app.use('/api/orders', apiOrdersRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;