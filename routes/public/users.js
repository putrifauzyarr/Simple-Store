var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');
var createError = require('http-errors'); 

const usersPath = path.join(__dirname, '../../data/users.json'); // Perbaiki path

// Helper function to read users
const readUsers = () => {
  try {
    return JSON.parse(fs.readFileSync(usersPath, 'utf8'));
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
};

// Helper function to write users
const writeUsers = (users) => {
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
};

/* GET users listing in JSON. */
router.get('/', function(req, res, next) {
  const users = readUsers();
  res.json(users);
});

/* GET users listing in HTML. */
router.get('/html', function(req, res, next) {
  const users = readUsers();
  res.render('users', { 
    title: 'Users',
    users: users
  });
});

/* GET register form. */
router.get('/register', function(req, res, next) {
  res.render('register', { title: 'Register' });
});

/* POST register new user. */
router.post('/', function(req, res, next) {
  const users = readUsers();
  const newUser = {
    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    role: 'customer',
    createdAt: new Date().toISOString().split('T')[0]
  };
  
  users.push(newUser);
  writeUsers(users);
  
  res.redirect('/users/html');
});

/* GET update user form. */
router.get('/update/:id', function(req, res, next) {
  const users = readUsers();
  const user = users.find(u => u.id === parseInt(req.params.id));
  
  if (!user) {
    return next(createError(404, 'User not found'));
  }
  
  res.render('update', { 
    title: 'Update User',
    user: user
  });
});

/* PUT update user. */
router.put('/:id', function(req, res, next) {
  const users = readUsers();
  const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
  
  if (userIndex === -1) {
    return res.status(404).json({ 
      status: 'error', 
      message: 'User not found' 
    });
  }
  
  users[userIndex] = {
    ...users[userIndex],
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    updatedAt: new Date().toISOString().split('T')[0]
  };
  
  writeUsers(users);
  
  res.json({ 
    status: 'success', 
    message: 'User updated successfully',
    user: users[userIndex] // Return updated user data
  });
});

/* DELETE user. */
router.delete('/:id', function(req, res, next) {
  const users = readUsers();
  const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
  
  if (userIndex === -1) {
    return res.status(404).json({ 
      status: 'error', 
      message: 'User not found' 
    });
  }
  
  users.splice(userIndex, 1);
  writeUsers(users);
  
  res.json({ 
    status: 'success', 
    message: 'User deleted successfully' 
  });
});

module.exports = router;