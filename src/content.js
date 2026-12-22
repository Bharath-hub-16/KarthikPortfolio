export const projects = [
  {
    name: 'Exercise & Wellness Tracker',
    type: 'Full-stack + Analytics',
    id: 'wellness',
    intro: 'A dashboard that tracks activity and progress with real-time data from wearables.',
    details: 'I designed the backend and REST APIs to collect health metrics from wearable devices. I analyzed the activity data and built dashboards so users could follow their progress over time.',
    tools: ['Python', 'Flask', 'REST APIs', 'MySQL', 'MongoDB'],
  },
  {
    name: 'Fake Account Detection',
    type: 'Machine learning',
    id: 'detection',
    intro: 'A model that identifies fake social media accounts from profile and behavior patterns.',
    details: 'I cleaned the data, engineered features and compared classification models. Feature selection and tuning helped the model reach 90% accuracy. I deployed it through Flask for real-time predictions.',
    tools: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Flask'],
  },
  {
    name: 'E-Commerce Sales Dashboard',
    type: 'Analytics',
    id: 'sales',
    intro: 'A Power BI dashboard that connects sales and profit trends to customer retention.',
    details: 'I cleaned and explored e-commerce sales data in Python. I used cohort analysis to study purchasing behavior and retention, then built Power BI reports to help explain changes in sales and profit.',
    tools: ['Python', 'Pandas', 'NumPy', 'Power BI', 'Jupyter Notebook'],
  },
]

export const skills = {
  Programming: 'Python, C, C++',
  'Web development': 'HTML, CSS, Flask, REST APIs',
  Databases: 'SQL, MySQL, MongoDB',
  'Data analytics': 'Pandas, NumPy, Power BI, Tableau',
  'Machine learning': 'Scikit-learn, TensorFlow, Keras',
  'CS fundamentals': 'Data structures and algorithms, OOP, DBMS, operating systems, problem solving',
  Tools: 'Git, GitHub, Jupyter Notebook',
}

export function matches(project, filter, query) {
  const fields = [project.name, project.type, project.intro, project.details, ...project.tools]
  return (filter === 'all' || project.type.toLowerCase().includes(filter))
    && fields.join(' ').toLowerCase().includes(query.trim().toLowerCase())
}

export const comparisonLabel = value => `${value}% draft, ${100 - value}% live`
