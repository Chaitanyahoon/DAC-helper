import { Question, Settings, Stats } from '../types';

const STORAGE_KEYS = {
    QUESTIONS: 'iqn_questions',
    SETTINGS: 'iqn_settings',
    STATS: 'iqn_stats',
};

// Default settings
const defaultSettings: Settings = {
    theme: 'light',
    defaultDifficulty: 'Medium',
    defaultLanguage: 'javascript',
};

// Default stats
const defaultStats: Stats = {
    totalQuestions: 0,
    byDifficulty: { easy: 0, medium: 0, hard: 0 },
    byTag: {},
    solvedByDate: {},
    streakDays: 0,
    lastActiveDate: null,
};

// Questions CRUD
export const getQuestions = (): Question[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

export const saveQuestion = (question: Question): void => {
    const questions = getQuestions();
    questions.push(question);
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));
    updateStatsOnAdd(question);
};

export const updateQuestion = (updatedQuestion: Question): void => {
    const questions = getQuestions();
    const index = questions.findIndex(q => q.id === updatedQuestion.id);
    if (index !== -1) {
        questions[index] = updatedQuestion;
        localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));
    }
};

export const deleteQuestion = (id: string): void => {
    const questions = getQuestions();
    const question = questions.find(q => q.id === id);
    const filtered = questions.filter(q => q.id !== id);
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(filtered));
    if (question) {
        updateStatsOnDelete(question);
    }
};

export const getQuestionById = (id: string): Question | undefined => {
    const questions = getQuestions();
    return questions.find(q => q.id === id);
};

// Settings
export const getSettings = (): Settings => {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
    } catch {
        return defaultSettings;
    }
};

export const saveSettings = (settings: Settings): void => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

// Stats
export const getStats = (): Stats => {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.STATS);
        return data ? { ...defaultStats, ...JSON.parse(data) } : defaultStats;
    } catch {
        return defaultStats;
    }
};

export const updateStatsOnAdd = (question: Question): void => {
    const stats = getStats();
    stats.totalQuestions++;

    // Update difficulty counts
    const diffKey = question.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard';
    stats.byDifficulty[diffKey]++;

    // Update tag counts
    question.tags.forEach(tag => {
        stats.byTag[tag] = (stats.byTag[tag] || 0) + 1;
    });

    // Update solved by date
    const today = new Date().toISOString().split('T')[0];
    stats.solvedByDate[today] = (stats.solvedByDate[today] || 0) + 1;

    // Update streak
    updateStreak(stats, today);

    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
};

export const updateStatsOnDelete = (question: Question): void => {
    const stats = getStats();
    stats.totalQuestions = Math.max(0, stats.totalQuestions - 1);

    // Update difficulty counts
    const diffKey = question.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard';
    stats.byDifficulty[diffKey] = Math.max(0, stats.byDifficulty[diffKey] - 1);

    // Update tag counts
    question.tags.forEach(tag => {
        if (stats.byTag[tag]) {
            stats.byTag[tag] = Math.max(0, stats.byTag[tag] - 1);
            if (stats.byTag[tag] === 0) {
                delete stats.byTag[tag];
            }
        }
    });

    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
};

const updateStreak = (stats: Stats, today: string): void => {
    if (!stats.lastActiveDate) {
        stats.streakDays = 1;
        stats.lastActiveDate = today;
        return;
    }

    const lastDate = new Date(stats.lastActiveDate);
    const currentDate = new Date(today);
    const diffDays = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        // Same day, no change
    } else if (diffDays === 1) {
        // Consecutive day
        stats.streakDays++;
        stats.lastActiveDate = today;
    } else {
        // Streak broken
        stats.streakDays = 1;
        stats.lastActiveDate = today;
    }
};

export const recalculateStats = (): Stats => {
    const questions = getQuestions();
    const stats: Stats = {
        totalQuestions: questions.length,
        byDifficulty: { easy: 0, medium: 0, hard: 0 },
        byTag: {},
        solvedByDate: {},
        streakDays: 0,
        lastActiveDate: null,
    };

    questions.forEach(q => {
        const diffKey = q.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard';
        stats.byDifficulty[diffKey]++;

        q.tags.forEach(tag => {
            stats.byTag[tag] = (stats.byTag[tag] || 0) + 1;
        });

        const date = q.createdAt.split('T')[0];
        stats.solvedByDate[date] = (stats.solvedByDate[date] || 0) + 1;
    });

    // Calculate streak from dates
    const dates = Object.keys(stats.solvedByDate).sort();
    if (dates.length > 0) {
        stats.lastActiveDate = dates[dates.length - 1];
        stats.streakDays = 1;

        for (let i = dates.length - 1; i > 0; i--) {
            const current = new Date(dates[i]);
            const prev = new Date(dates[i - 1]);
            const diff = Math.floor((current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
            if (diff === 1) {
                stats.streakDays++;
            } else {
                break;
            }
        }
    }

    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    return stats;
};

// Export/Import
export const exportData = (): string => {
    const data = {
        questions: getQuestions(),
        settings: getSettings(),
        stats: getStats(),
        exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
};

export const importData = (jsonString: string): boolean => {
    try {
        const data = JSON.parse(jsonString);
        if (data.questions) {
            localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(data.questions));
        }
        if (data.settings) {
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
        }
        recalculateStats();
        return true;
    } catch {
        return false;
    }
};

export const resetAllData = (): void => {
    localStorage.removeItem(STORAGE_KEYS.QUESTIONS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.STATS);
};
