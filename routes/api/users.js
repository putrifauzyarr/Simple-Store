var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');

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

/* GET all users (API). */
router.get('/', function(req, res, next) {
  try {
    const users = readUsers();
    // Remove passwords from response
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    
    res.json({
      success: true,
      data: usersWithoutPasswords,
      count: usersWithoutPasswords.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reading users data'
    });
  }
});

/* GET single user (API). */
router.get('/:id', function(req, res, next) {
  try {
    const users = readUsers();
    const user = users.find(u => u.id === parseInt(req.params.id));
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    
    res.json({
      success: true,
      data: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reading user data'
    });
  }
});

/* POST create new user (API). */
router.post('/', function(req, res, next) {
  try {
    const users = readUsers();
    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      username: req.body.username,
      email: req.body.email,
      password: req.body.password,
      role: req.body.role || 'customer',
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    users.push(newUser);
    writeUsers(users);
    
    // Remove password from response
    const { password, ...userWithoutPassword } = newUser;
    
    res.status(201).json({
      success: true,
      data: userWithoutPassword,
      message: 'User created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating user'
    });
  }
});

module.exports = router;