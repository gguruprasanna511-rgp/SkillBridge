export const careerCatalog = {
  'frontend developer': [
    { name: 'JavaScript', targetLevel: 'Advanced', importance: 'Core' },
    { name: 'React', targetLevel: 'Intermediate', importance: 'Core' },
    { name: 'Accessibility', targetLevel: 'Intermediate', importance: 'Important' },
    { name: 'API integration', targetLevel: 'Intermediate', importance: 'Important' },
  ],
  'data analyst': [
    { name: 'SQL', targetLevel: 'Intermediate', importance: 'Core' },
    { name: 'Data visualization', targetLevel: 'Intermediate', importance: 'Core' },
    { name: 'Statistics', targetLevel: 'Intermediate', importance: 'Important' },
    { name: 'Communication', targetLevel: 'Intermediate', importance: 'Important' },
  ],
  'product designer': [
    { name: 'User research', targetLevel: 'Intermediate', importance: 'Core' },
    { name: 'Prototyping', targetLevel: 'Intermediate', importance: 'Core' },
    { name: 'Design systems', targetLevel: 'Intermediate', importance: 'Important' },
    { name: 'Accessibility', targetLevel: 'Intermediate', importance: 'Important' },
  ],
}

export function proficiencyValue(level = 'Beginner') {
  return { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 }[level] || 0
}
