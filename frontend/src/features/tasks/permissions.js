const sameId = (a, b) => Boolean(a && b) && String(a) === String(b);

export const canManageTask = (task, viewer, user) =>
  viewer.isAdmin || viewer.isOwner || (viewer.isMember && sameId(task.owner?.id, user.id));

export const canChangeStatus = (task, viewer, user) =>
  canManageTask(task, viewer, user) || sameId(task.assignedTo?.id, user.id);
