const admin = require('firebase-admin');

const getUsers = async (query = {}) => {
  const { role, page = 1, limit = 10 } = query;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);

  let fsQuery = admin.firestore().collection('users').orderBy('name');
  if (role) {
    fsQuery = admin.firestore().collection('users').where('role', '==', role).orderBy('name');
  }

  const totalSnap = await fsQuery.count().get();
  const total = totalSnap.data().count;

  const snapshot = await fsQuery.offset((pageNum - 1) * limitNum).limit(limitNum).get();
  const users = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  return {
    data: users,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  };
};

const getUserById = async (userId) => {
  const userDoc = await admin.firestore().collection('users').doc(userId).get();
  if (!userDoc.exists) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return { id: userId, ...userDoc.data() };
};

const updateUser = async (userId, updateData) => {
  const userDoc = await admin.firestore().collection('users').doc(userId).get();
  if (!userDoc.exists) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const allowed = {};
  ['name', 'email', 'department', 'avatar', 'role'].forEach((key) => {
    if (updateData[key] !== undefined) allowed[key] = updateData[key];
  });
  allowed.updatedAt = admin.firestore.FieldValue.serverTimestamp();

  await admin.firestore().collection('users').doc(userId).update(allowed);

  const authUpdates = {};
  if (allowed.name) authUpdates.displayName = allowed.name;
  if (allowed.email) authUpdates.email = allowed.email;
  if (Object.keys(authUpdates).length > 0) {
    await admin.auth().updateUser(userId, authUpdates);
  }

  return getUserById(userId);
};

const deleteUser = async (userId) => {
  const userDoc = await admin.firestore().collection('users').doc(userId).get();
  if (!userDoc.exists) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  await Promise.all([
    admin.auth().deleteUser(userId),
    admin.firestore().collection('users').doc(userId).delete(),
  ]);

  return { message: 'User deleted successfully' };
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };
