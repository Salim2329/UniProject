import Project from "../models/Project.js";
import Task from "../models/Task.js";
import { getMemberProjectIds, isSameId } from "./project.controller.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const DUE_SOON_DAYS = 7;

export const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const allProjects = await Project.find();
    const memberProjectIds = await getMemberProjectIds(userId);

    const created = allProjects.filter((p) => isSameId(p.owner, userId));
    const joined = allProjects.filter(
      (p) => memberProjectIds.has(String(p._id)) && !isSameId(p.owner, userId)
    );
    const myProjects = [...created, ...joined];
    const myProjectIds = new Set(myProjects.map((p) => String(p._id)));

    // Tâches de mes projets, puis celles qui me sont assignées
    const allTasks = await Task.find();
    const projectTasks = allTasks.filter((t) => myProjectIds.has(String(t.projectId)));
    const assigned = projectTasks.filter((t) => isSameId(t.assignedTo, userId));

    // Les échéances sont des dates (minuit UTC) : "aujourd'hui" = début du jour UTC
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const limit = new Date(today.getTime() + DUE_SOON_DAYS * DAY_MS);

    const open = assigned.filter((t) => t.statut !== "terminee" && t.deadline);
    const overdueTasks = open
      .filter((t) => t.deadline < today)
      .sort((a, b) => a.deadline - b.deadline);
    const dueSoonTasks = open
      .filter((t) => t.deadline >= today && t.deadline <= limit)
      .sort((a, b) => a.deadline - b.deadline);

    const projectsProgress = myProjects.map((p) => {
      const tasks = projectTasks.filter((t) => String(t.projectId) === String(p._id));
      const doneTasks = tasks.filter((t) => t.statut === "terminee").length;
      return {
        projectId: p._id,
        titre: p.titre,
        totalTasks: tasks.length,
        doneTasks,
        progress: tasks.length === 0 ? 0 : Math.round((doneTasks / tasks.length) * 100),
      };
    });

    res.json({
      dashboard: {
        projectsCreated: created.length,
        projectsJoined: joined.length,
        tasks: {
          aFaire: assigned.filter((t) => t.statut === "a_faire").length,
          enCours: assigned.filter((t) => t.statut === "en_cours").length,
          terminees: assigned.filter((t) => t.statut === "terminee").length,
          dueSoon: dueSoonTasks.length,
          overdue: overdueTasks.length,
        },
        dueSoonTasks,
        overdueTasks,
        projectsProgress,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};