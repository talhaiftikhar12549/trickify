const admin = require('firebase-admin');

const getLogs = async (query) => {
  const { userId, action, startDate, endDate, page = 1, limit = 20 } = query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  let fsQuery = admin.firestore().collection('activityLogs');

  if (userId) fsQuery = fsQuery.where('userId', '==', userId);
  if (action) fsQuery = fsQuery.where('action', '==', action);
  if (startDate) fsQuery = fsQuery.where('timestamp', '>=', new Date(startDate));
  if (endDate) {
    const end = new Date(endDate);
    end.setUTCHours(23, 59, 59, 999);
    fsQuery = fsQuery.where('timestamp', '<=', end);
  }

  fsQuery = fsQuery.orderBy('timestamp', 'desc');

  const totalSnap = await fsQuery.count().get();
  const total = totalSnap.data().count;

  const snapshot = await fsQuery.offset((pageNum - 1) * limitNum).limit(limitNum).get();

  const userCache = {};
  const logs = await Promise.all(
    snapshot.docs.map(async (doc) => {
      const log = { id: doc.id, ...doc.data() };
      if (log.userId) {
        if (!userCache[log.userId]) {
          const userDoc = await admin.firestore().collection('users').doc(log.userId).get();
          userCache[log.userId] = userDoc.exists
            ? { id: log.userId, name: userDoc.data().name, email: userDoc.data().email }
            : null;
        }
        log.userId = userCache[log.userId] || log.userId;
      }
      return log;
    })
  );

  return {
    logs,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  };
};

const getLogsByUser = async (userId, query) => {
  return getLogs({ ...query, userId });
};

module.exports = { getLogs, getLogsByUser };
