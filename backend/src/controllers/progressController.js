import Achievement from '../models/Achievement.js'
import Project from '../models/Project.js'
import Roadmap from '../models/Roadmap.js'
import Skill from '../models/Skill.js'
import Student from '../models/Student.js'
import AppError from '../utils/AppError.js'

export async function getProgress(req, res) {
  const studentId = req.auth.studentId
  const student = await Student.findById(studentId).select('skills')
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')

  const [storedSkills, roadmaps, projectCounts, achievements] = await Promise.all([
    Skill.find({ user: studentId }).select('name'),
    Roadmap.find({ student: studentId, archived: false }).select('items'),
    Project.aggregate([
      { $match: { student: student._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Achievement.find({ student: studentId }).sort({ earnedAt: -1 }).limit(10),
  ])

  const roadmapItems = roadmaps.flatMap((roadmap) => roadmap.items)
  const completedRoadmapItems = roadmapItems.filter((item) => item.status === 'completed').length
  res.json({
    data: {
      skillsCount: new Set([...student.skills.map((skill) => skill.name.toLowerCase()), ...storedSkills.map((skill) => skill.name.toLowerCase())]).size,
      roadmapsCount: roadmaps.length,
      roadmapItemsCount: roadmapItems.length,
      completedRoadmapItems,
      roadmapCompletionPercent: roadmapItems.length ? Math.round((completedRoadmapItems / roadmapItems.length) * 100) : 0,
      projectsByStatus: Object.fromEntries(projectCounts.map(({ _id, count }) => [_id, count])),
      achievements,
    },
  })
}

export async function listAchievements(req, res) {
  const achievements = await Achievement.find({ student: req.auth.studentId }).sort({ earnedAt: -1 })
  res.json({ data: achievements })
}
