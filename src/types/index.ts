// Note/Question interface
export interface Question {
    id: string;
    title: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    priority: 'High' | 'Medium' | 'Low';
    tags: string[];
    source: string;
    sourceUrl: string;
    description: string;
    solution: string;
    solutionLanguage: string;
    notes: string;
    createdAt: string;
    lastReviewed: string | null;
    nextRevisionDate: string | null;
    reviewCount: number;
    needsRevision: boolean;
}

// Settings interface
export interface Settings {
    theme: 'light' | 'dark';
    defaultDifficulty: 'Easy' | 'Medium' | 'Hard';
    defaultLanguage: string;
}

// Stats interface for analytics
export interface Stats {
    totalQuestions: number;
    byDifficulty: {
        easy: number;
        medium: number;
        hard: number;
    };
    byTag: Record<string, number>;
    solvedByDate: Record<string, number>;
    streakDays: number;
    lastActiveDate: string | null;
}

// Filter options
export interface FilterOptions {
    difficulty: string[];
    tags: string[];
    needsRevision: boolean | null;
    searchQuery: string;
}

// Sort options
export type SortOption = 'newest' | 'oldest' | 'hardest' | 'mostReviewed' | 'alphabetical';

// PG-DAC Course Subjects and Topics
export const DEFAULT_TAGS = [
    // Core Programming
    'Java',
    'Advanced Java',
    'C++',
    '.NET / C#',
    'Python',

    // Web Technologies
    'HTML / CSS',
    'JavaScript',
    'React',
    'Angular',
    'Node.js',
    'Web Services',

    // Database
    'DBMS',
    'SQL',
    'MongoDB',
    'PL/SQL',

    // Software Engineering
    'SDLC',
    'Software Testing',
    'Design Patterns',
    'UML',

    // Systems
    'Operating Systems',
    'Data Structures',
    'Algorithms',
    'Computer Networks',

    // Other
    'Cloud Computing',
    'DevOps',
    'Spring Boot',
    'Hibernate',
    'Microservices',
];

// Motivational quotes
export const MOTIVATIONAL_QUOTES = [
    { text: "Every expert was once a beginner.", author: "Helen Hayes" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
    { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
    { text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Knowledge is power. Information is liberating.", author: "Kofi Annan" },
    { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
];

// Source options
export const SOURCE_OPTIONS = [
    'Class Notes',
    'CDAC Materials',
    'GeeksforGeeks',
    'W3Schools',
    'JavaTpoint',
    'TutorialsPoint',
    'YouTube',
    'Udemy',
    'LeetCode',
    'HackerRank',
    'StackOverflow',
    'Personal Notes',
    'Other',
];

// Language options for code
export const LANGUAGE_OPTIONS = [
    'javascript',
    'typescript',
    'python',
    'java',
    'cpp',
    'c',
    'go',
    'rust',
];
