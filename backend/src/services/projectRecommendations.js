const recommendations = [
  {
    id: 'accessible-course-explorer',
    title: 'Accessible course explorer',
    description: 'Build a responsive interface to browse and filter a small course catalog.',
    skills: ['React', 'Accessibility', 'CSS'],
    difficulty: 'Intermediate',
    estimatedHours: 6,
  },
  {
    id: 'learning-dashboard',
    title: 'Personal learning dashboard',
    description: 'Visualize learning activity with useful filters and responsive charts.',
    skills: ['React', 'Data visualization', 'API integration'],
    difficulty: 'Intermediate',
    estimatedHours: 8,
  },
  {
    id: 'portfolio-starter',
    title: 'Student portfolio starter',
    description: 'Create a polished portfolio with project details and a contact form.',
    skills: ['HTML', 'CSS', 'JavaScript'],
    difficulty: 'Beginner',
    estimatedHours: 5,
  },
]

export function getProjectRecommendations({ skill, difficulty } = {}) {
  return recommendations.filter((project) => {
    const matchesSkill = !skill || project.skills.some((item) => item.toLowerCase() === skill.toLowerCase())
    const matchesDifficulty = !difficulty || project.difficulty === difficulty
    return matchesSkill && matchesDifficulty
  })
}

export function findProjectRecommendation(id) {
  return recommendations.find((project) => project.id === id)
}
