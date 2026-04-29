const admin = require('firebase-admin');

const getUserData = async (userId) => {
  if (!userId) return null;
  const doc = await admin.firestore().collection('users').doc(userId).get();
  return doc.exists ? { id: userId, ...doc.data() } : null;
};

const logActivity = async (userId, action, entityType, entityId, details) => {
  await admin.firestore().collection('activityLogs').add({
    userId,
    action,
    entityType,
    entityId,
    details,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });
};

const populateTask = async (task) => {
  const [assignedToData, assignedByData] = await Promise.all([
    getUserData(task.assignedTo),
    getUserData(task.assignedBy),
  ]);
  return {
    ...task,
    assignedTo: assignedToData || task.assignedTo,
    assignedBy: assignedByData || task.assignedBy,
  };
};

const createTask = async (taskData, adminUser) => {
  const { title, description, status = 'todo', priority = 'medium', assignedTo, dueDate } = taskData;

  const docRef = await admin.firestore().collection('tasks').add({
    title,
    description: description || '',
    status,
    priority,
    assignedTo,
    assignedBy: adminUser.id,
    dueDate: dueDate ? new Date(dueDate) : null,
    completedAt: null,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await logActivity(adminUser.id, 'TASK_CREATED', 'task', docRef.id, { title, assignedTo, priority });

  const taskDoc = await docRef.get();
  return populateTask({ id: docRef.id, ...taskDoc.data() });
};

const getTasks = async (query, user) => {
  const { status, priority, assignedTo, page = 1, limit = 10 } = query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  let fsQuery = admin.firestore().collection('tasks');

  if (user.role === 'employee') {
    fsQuery = fsQuery.where('assignedTo', '==', user.id);
  } else if (assignedTo) {
    fsQuery = fsQuery.where('assignedTo', '==', assignedTo);
  }

  if (status) fsQuery = fsQuery.where('status', '==', status);
  if (priority) fsQuery = fsQuery.where('priority', '==', priority);

  fsQuery = fsQuery.orderBy('createdAt', 'desc');

  const totalSnap = await fsQuery.count().get();
  const total = totalSnap.data().count;

  const snapshot = await fsQuery.offset((pageNum - 1) * limitNum).limit(limitNum).get();
  const tasks = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  const populatedTasks = await Promise.all(tasks.map(populateTask));

  return {
    tasks: populatedTasks,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  };
};

const getTaskById = async (taskId) => {
  const taskDoc = await admin.firestore().collection('tasks').doc(taskId).get();
  if (!taskDoc.exists) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }
  return populateTask({ id: taskDoc.id, ...taskDoc.data() });
};

const updateTask = async (taskId, updateData, user) => {
  const taskDoc = await admin.firestore().collection('tasks').doc(taskId).get();
  if (!taskDoc.exists) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const task = { id: taskDoc.id, ...taskDoc.data() };

  if (user.role === 'employee') {
    if (task.assignedTo !== user.id) {
      const error = new Error('Not authorized to update this task');
      error.statusCode = 403;
      throw error;
    }
    if (Object.keys(updateData).some((key) => key !== 'status')) {
      const error = new Error('Employees can only update task status');
      error.statusCode = 403;
      throw error;
    }
  }

  const oldStatus = task.status;
  const updates = { ...updateData, updatedAt: admin.firestore.FieldValue.serverTimestamp() };

  if (updateData.status === 'completed' && oldStatus !== 'completed') {
    updates.completedAt = admin.firestore.FieldValue.serverTimestamp();
  } else if (updateData.status && updateData.status !== 'completed') {
    updates.completedAt = null;
  }

  await admin.firestore().collection('tasks').doc(taskId).update(updates);

  const action = updateData.status && updateData.status !== oldStatus ? 'STATUS_CHANGED' : 'TASK_UPDATED';
  await logActivity(user.id, action, 'task', taskId, {
    title: task.title,
    ...(action === 'STATUS_CHANGED' && { oldStatus, newStatus: updateData.status }),
    changes: updateData,
  });

  return getTaskById(taskId);
};

const deleteTask = async (taskId, user) => {
  const taskDoc = await admin.firestore().collection('tasks').doc(taskId).get();
  if (!taskDoc.exists) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const task = taskDoc.data();
  await logActivity(user.id, 'TASK_DELETED', 'task', taskId, { title: task.title });
  await admin.firestore().collection('tasks').doc(taskId).delete();

  return { message: 'Task deleted successfully' };
};

const getTasksByUser = async (userId, query) => {
  const { status, page = 1, limit = 20 } = query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  let fsQuery = admin.firestore().collection('tasks').where('assignedTo', '==', userId);
  if (status) fsQuery = fsQuery.where('status', '==', status);
  fsQuery = fsQuery.orderBy('createdAt', 'desc');

  const totalSnap = await fsQuery.count().get();
  const total = totalSnap.data().count;

  const snapshot = await fsQuery.offset((pageNum - 1) * limitNum).limit(limitNum).get();
  const tasks = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const populatedTasks = await Promise.all(tasks.map(populateTask));

  return {
    tasks: populatedTasks,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  };
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, getTasksByUser };
