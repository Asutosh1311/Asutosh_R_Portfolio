/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Project, Experience, Certification } from './types';

export const SKILLS = [
  { name: 'Python', category: 'Programming & Core ML', rating: 90, color: 'from-blue-600 to-cyan-500' },
  { name: 'SQL', category: 'Database & Analytical SQL', rating: 85, color: 'from-purple-600 to-indigo-500' },
  { name: 'Machine Learning', category: 'Programming & Core ML', rating: 80, color: 'from-emerald-600 to-teal-500' },
  { name: 'Power BI', category: 'Visualizations & Reporting', rating: 85, color: 'from-yellow-500 to-amber-600' },
  { name: 'Data Analysis', category: 'Analytics Methodology', rating: 92, color: 'from-indigo-600 to-violet-500' },
  { name: 'Exploratory Data Analysis', category: 'Analytics Methodology', rating: 95, color: 'from-pink-600 to-rose-500' },
  { name: 'Data Visualization', category: 'Visualizations & Reporting', rating: 88, color: 'from-sky-500 to-indigo-500' },
  { name: 'Advanced Excel', category: 'Analytics Methodology', rating: 90, color: 'from-green-600 to-emerald-500' },
  { name: 'Statistics', category: 'Programming & Core ML', rating: 82, color: 'from-orange-500 to-amber-600' },
];

export const PROJECTS: Project[] = [
  {
    id: 'house-prices',
    title: 'House Price Prediction Model',
    description: 'Advanced predictive modeling to project housing market valuations using ensemble algorithms.',
    longDescription: 'Developed a comprehensive feature-engineered regression model utilizing XGBoost, Random Forests, and Ridge Regression. Focused heavily on addressing skewness, handle multi-collinearity, and leverage categorical target encodings.',
    technologies: ['Python', 'Scikit-Learn', 'Pandas', 'XGBoost', 'Seaborn'],
    keyLearnings: [
      'Engineered location-based density variables and square footage aggregates that boosted model R² score to 0.915.',
      'Implemented robust pipeline automation using target-transformer objects to gracefully handle highly skewed features.'
    ],
    githubUrl: 'https://github.com/Asutosh1311/Advanced-House-Price-Prediction',
    demoUrl: '#',
    category: 'Machine Learning'
  },
  {
    id: 'churn-analysis',
    title: 'Customer Churn & Retention Analytics',
    description: 'An interactive retention study mapping cohort risk factors and projecting customer churn patterns.',
    longDescription: 'Conducted analytical extraction of 30,500+ records to find drivers of churn. Developed a scoring framework for retention and implemented an interactive reporting suite showing high-risk clusters.',
    technologies: ['SQL', 'Python', 'Power BI', 'Pandas', 'Matplotlib'],
    keyLearnings: [
      'Isolated contract type and customer support tickets as the primary predictors of subscription drops.',
      'Designed self-updating executive analytics dashboards displaying monthly retention trends and churn mitigation alerts.'
    ],
    githubUrl: 'https://github.com/Asutosh1311/Customer-Churn-Analysis',
    demoUrl: '#',
    category: 'Data Analysis'
  },
  {
    id: 'retail-sales-eda',
    title: 'Retail Sales Store Traffic insights Data Analysis',
    description: 'Comprehensive analysis of omnichannel retail transaction streams to forecast seasonal demand peaks.',
    longDescription: 'Identified seasonal traffic variations, branch-level profit indexes, and promotional velocity multipliers. Applied time-series decomposition to provide automated stock-level optimization guides.',
    technologies: ['Python', 'SQL', 'Seaborn', 'Pandas', 'Statsmodels'],
    keyLearnings: [
      'Discovered structured product bundling combinations that consistently increased margins during holiday quarters.',
      'Applied seasonal decomposition techniques to capture sales rhythms and outline inventory forecast recommendations.'
    ],
    githubUrl: 'https://github.com/Asutosh1311/Retail-Sales-Store-Traffic-Insights',
    demoUrl: '#',
    category: 'Data Analysis'
  },
  {
    id: 'book-recommendation',
    title: 'Collaborative Sorting Book Recommender',
    description: 'A neighborhood-based recommendation system matching user book preferences using cosine metrics.',
    longDescription: 'Designed user-item rating matrices and filtered sparseness utilizing compressed matrix representations. Developed a predictive rating algorithm matching book patterns using spatial vectors.',
    technologies: ['Python', 'Scikit-Learn', 'Pandas', 'SciPy', 'Cosine-Similarity'],
    keyLearnings: [
      'Reduced sparse-matrix dimensions using Singular Value Decomposition (SVD), achieving high responsiveness.',
      'Built a hybrid recommendation layer blending content tags with item-item similarities for high precision.'
    ],
    githubUrl: 'https://github.com/Asutosh1311/Bookrec-System',
    demoUrl: '#',
    category: 'Machine Learning'
  },
  {
    id: 'car-price',
    title: 'Used Car Valuation Estimator',
    description: 'Algorithmic regression modeling designed to estimate pre-owned vehicle listing prices.',
    longDescription: 'Parsed auto-market listings, clean mileage outliers, and implement random-forest estimators. Optimized parameters via grid search and mapped predicted residuals.',
    technologies: ['Python', 'Scikit-Learn', 'Random Forest', 'Pandas', 'NumPy'],
    keyLearnings: [
      'Integrated vehicle depreciation curves based on compounding mileage indicators and make coefficients.',
      'Constructed modular residual analyses checking absolute error across various vehicle mileage brackets.'
    ],
    githubUrl: 'https://github.com/Asutosh1311/Regression-of-used-Car-Pricese-prediction',
    demoUrl: '#',
    category: 'Machine Learning'
  },
  {
    id: 'kaggle-challenges',
    title: 'Kaggle Machine Learning Pipelines',
    description: 'A portfolio of predictive solutions submitted to benchmark data science and regression tests.',
    longDescription: 'A repository featuring optimized setups for tabular data prediction, out-of-fold cross-validations, log-loss tuners, and hyperparameter validation frameworks.',
    technologies: ['Python', 'XGBoost', 'LightGBM', 'Optuna', 'Pandas'],
    keyLearnings: [
      'Mastered feature-selection mechanisms to minimize training noise and control tree model over-fitting.',
      'Designed validation loops that maintain clean alignments between internal scores and public tests.'
    ],
    githubUrl: 'https://github.com/example/kaggle-notebooks',
    demoUrl: '#',
    category: 'Machine Learning'
  },
  {
    id: 'Sales data analysis',
    title: 'Sales Data Analysis',
    description: ' A comprehensive analysis of sales data to identify trends, patterns, and insights for business growth.',
    longDescription: 'A repository featuring optimized setups for tabular data prediction, out-of-fold cross-validations, log-loss tuners, and hyperparameter validation frameworks.',
    technologies: ['Power BI'],
    keyLearnings: [
      'Mastered feature-selection mechanisms to minimize training noise and control tree model over-fitting.',
      'Designed validation loops that maintain clean alignments between internal scores and public tests.'
    ],
    githubUrl: 'https://github.com/example/kaggle-notebooks',
    demoUrl: '#',
    category: 'Data Analysis'
  }
];

export const EXPERIENCES: Experience[] = [
  {
    id: 'interior-design',
    company: 'Cornerstone Designs Studio',
    role: 'Project & Operation Coordinator',
    period: 'May 2025 – Present',
    description: 'Applying process-driven analytical systems inside interior execution architecture. Analyzing design operational workflows, cost pipelines, and material tracking data for streamlined output.',
    highlights: [
      'Refining project-tracking data models to improve material logistics coordination and reduce budget estimates.',
      'Designing structured project management layouts that connect resource pools to active installation sites.'
    ]
  },
  {
    id: 'dakshah',
    company: 'Dakshah Analytics Academy',
    role: 'Data Analytics Intern',
    period: 'August 2024 – January 2025',
    description: 'Completed a five-month development intensive executing technical data modeling, automated ETL queries, and cohort client retention dashboards.',
    highlights: [
      'Constructed complex relational databases utilizing SQL to cleanse raw transaction listings, optimizing ingestion times.',
      'Designed responsive reporting grids with Power BI dashboard flows, enabling stakeholders to drill down into product performances.'
    ]
  }
];

export const CERTIFICATIONS: Certification[] = [
  {
    id: 'google-ml',
    title: 'Google Machine Learning Specialization',
    issuer: 'Coursera (Google Cloud)',
    year: '2023'
  },
  {
    id: 'andrew-ng-ml',
    title: 'Machine Learning Specialization by Andrew Ng',
    issuer: 'Stanford University & DeepLearning.AI (Coursera)',
    year: '2022'
  }
];
