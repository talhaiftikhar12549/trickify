const admin = require('firebase-admin');

const registerUser = async ({ name, email, password, role = 'employee', department }) => {
  const userRecord = await admin.auth().createUser({
    email,
    password,
    displayName: name,
  });

  const userData = {
    name,
    email,
    role,
    department: department || '',
    avatar: '',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  await admin.firestore().collection('users').doc(userRecord.uid).set(userData);

  await admin.firestore().collection('activityLogs').add({
    userId: userRecord.uid,
    action: 'USER_REGISTERED',
    entityType: 'user',
    entityId: userRecord.uid,
    details: { name, email, role },
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return {
    user: { id: userRecord.uid, name, email, role, department: department || '' },
  };
};

const getCurrentUser = async (userId) => {
  const userDoc = await admin.firestore().collection('users').doc(userId).get();
  if (!userDoc.exists) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return { id: userId, ...userDoc.data() };
};

module.exports = { registerUser, getCurrentUser };
