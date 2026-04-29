const admin = require('firebase-admin');

const countQuery = async (query) => {
  const snap = await query.count().get();
  return snap.data().count;
};

const getDashboardSummary = async () => {
  const db = admin.firestore();
  const now = new Date();

  const [total, completed, inProgress, todo, overdueTodo, overdueInProgress, activitySnap, employeesSnap] =
    await Promise.all([
      countQuery(db.collection('tasks')),
      countQuery(db.collection('tasks').where('status', '==', 'completed')),
      countQuery(db.collection('tasks').where('status', '==', 'in-progress')),
      countQuery(db.collection('tasks').where('status', '==', 'todo')),
      countQuery(db.collection('tasks').where('status', '==', 'todo').where('dueDate', '<', now)),
      countQuery(db.collection('tasks').where('status', '==', 'in-progress').where('dueDate', '<', now)),
      db.collection('activityLogs').orderBy('timestamp', 'desc').limit(10).get(),
      db.collection('users').where('role', '==', 'employee').get(),
    ]);

  const userCache = {};
  const recentActivity = await Promise.all(
    activitySnap.docs.map(async (doc) => {
      const log = { id: doc.id, ...doc.data() };
      if (log.userId && !userCache[log.userId]) {
        const userDoc = await db.collection('users').doc(log.userId).get();
        userCache[log.userId] = userDoc.exists
          ? { id: log.userId, name: userDoc.data().name, email: userDoc.data().email }
          : null;
      }
      return { ...log, userId: userCache[log.userId] || log.userId };
    })
  );

  const employees = employeesSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  const teamPerformance = await Promise.all(
    employees.map(async (emp) => {
      const [empTotal, empCompleted, empInProgress] = await Promise.all([
        countQuery(db.collection('tasks').where('assignedTo', '==', emp.id)),
        countQuery(db.collection('tasks').where('assignedTo', '==', emp.id).where('status', '==', 'completed')),
        countQuery(db.collection('tasks').where('assignedTo', '==', emp.id).where('status', '==', 'in-progress')),
      ]);

      return {
        id: emp.id,
        name: emp.name,
        email: emp.email,
        assigned: empTotal,
        completed: empCompleted,
        inProgress: empInProgress,
        completionRate: empTotal > 0 ? Math.round((empCompleted / empTotal) * 100) : 0,
      };
    })
  );

  teamPerformance.sort((a, b) => b.completionRate - a.completionRate);

  return {
    stats: { totalTasks: total, completed, inProgress, todo, overdue: overdueTodo + overdueInProgress },
    recentActivity,
    teamPerformance,
  };
};

const getAnalytics = async () => {
  const db = admin.firestore();

  const employeesSnap = await db.collection('users').where('role', '==', 'employee').get();
  const employees = employeesSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  const employeeStats = await Promise.all(
    employees.map(async (emp) => {
      const [total, completed, inProgress, todo] = await Promise.all([
        countQuery(db.collection('tasks').where('assignedTo', '==', emp.id)),
        countQuery(db.collection('tasks').where('assignedTo', '==', emp.id).where('status', '==', 'completed')),
        countQuery(db.collection('tasks').where('assignedTo', '==', emp.id).where('status', '==', 'in-progress')),
        countQuery(db.collection('tasks').where('assignedTo', '==', emp.id).where('status', '==', 'todo')),
      ]);

      return {
        employee: { id: emp.id, name: emp.name, email: emp.email, department: emp.department },
        total,
        completed,
        inProgress,
        todo,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    })
  );

  employeeStats.sort((a, b) => b.completionRate - a.completionRate);

  // Weekly trend — last 8 weeks
  const weeks = [];
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - i * 7);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const count = await countQuery(
      db.collection('tasks')
        .where('status', '==', 'completed')
        .where('completedAt', '>=', weekStart)
        .where('completedAt', '<', weekEnd)
    );

    weeks.push({ week: `Week ${8 - i}`, startDate: weekStart, completed: count });
  }

  const [totalTasks, completedTasks, inProgressTasks, todoTasks] = await Promise.all([
    countQuery(db.collection('tasks')),
    countQuery(db.collection('tasks').where('status', '==', 'completed')),
    countQuery(db.collection('tasks').where('status', '==', 'in-progress')),
    countQuery(db.collection('tasks').where('status', '==', 'todo')),
  ]);

  return {
    employeeStats,
    weeklyTrend: weeks,
    taskDistribution: { total: totalTasks, completed: completedTasks, inProgress: inProgressTasks, todo: todoTasks },
    totalEmployees: employees.length,
    avgCompletionRate:
      employeeStats.length > 0
        ? Math.round(employeeStats.reduce((sum, e) => sum + e.completionRate, 0) / employeeStats.length)
        : 0,
  };
};

module.exports = { getDashboardSummary, getAnalytics };
