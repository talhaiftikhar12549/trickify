const admin = require('firebase-admin');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  const decoded = await admin.auth().verifyIdToken(token);
  const userDoc = await admin.firestore().collection('users').doc(decoded.uid).get();

  if (!userDoc.exists) {
    return res.status(401).json({ success: false, message: 'User not found' });
  }

  req.user = { id: decoded.uid, ...userDoc.data() };
  next();
});

module.exports = { protect };
