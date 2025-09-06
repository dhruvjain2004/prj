const jwt = require('jsonwebtoken');
const Coach = require('../models/Coach');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const coach = await Coach.findById(decoded.id).select('-password');
    
    if (!coach) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.coach = coach;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = auth;
