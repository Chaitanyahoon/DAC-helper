import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Question, Settings, Stats, FilterOptions, SortOption } from '../types';
import * as storage from '../services/storage';

interface AppContextType {
    // Questions
    questions: Question[];
    addQuestion: (question: Question) => void;
    updateQuestion: (question: Question) => void;
    deleteQuestion: (id: string) => void;
    getQuestion: (id: string) => Question | undefined;

    // Settings
    settings: Settings;
    updateSettings: (settings: Settings) => void;

    // Stats
    stats: Stats;
    refreshStats: () => void;

    // Filters
    filters: FilterOptions;
    setFilters: (filters: FilterOptions) => void;
    sortOption: SortOption;
    setSortOption: (option: SortOption) => void;

    // Filtered and sorted questions
    filteredQuestions: Question[];

    // Data management
    exportData: () => string;
    importData: (json: string) => boolean;
    resetData: () => void;
}

const defaultFilters: FilterOptions = {
    difficulty: [],
    tags: [],
    needsRevision: null,
    searchQuery: '',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [settings, setSettings] = useState<Settings>(storage.getSettings());
    const [stats, setStats] = useState<Stats>(storage.getStats());
    const [filters, setFilters] = useState<FilterOptions>(defaultFilters);
    const [sortOption, setSortOption] = useState<SortOption>('newest');

    // Initialize data on mount
    useEffect(() => {
        setQuestions(storage.getQuestions());
        setStats(storage.recalculateStats());
    }, []);

    // Apply theme
    useEffect(() => {
        if (settings.theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [settings.theme]);

    const addQuestion = (question: Question) => {
        storage.saveQuestion(question);
        setQuestions(storage.getQuestions());
        setStats(storage.recalculateStats());
    };

    const updateQuestionHandler = (question: Question) => {
        storage.updateQuestion(question);
        setQuestions(storage.getQuestions());
        setStats(storage.recalculateStats());
    };

    const deleteQuestionHandler = (id: string) => {
        storage.deleteQuestion(id);
        setQuestions(storage.getQuestions());
        setStats(storage.recalculateStats());
    };

    const getQuestion = (id: string) => {
        return questions.find(q => q.id === id);
    };

    const updateSettings = (newSettings: Settings) => {
        storage.saveSettings(newSettings);
        setSettings(newSettings);
    };

    const refreshStats = () => {
        setStats(storage.recalculateStats());
    };

    const exportDataHandler = () => {
        return storage.exportData();
    };

    const importDataHandler = (json: string) => {
        const success = storage.importData(json);
        if (success) {
            setQuestions(storage.getQuestions());
            setSettings(storage.getSettings());
            setStats(storage.recalculateStats());
        }
        return success;
    };

    const resetDataHandler = () => {
        storage.resetAllData();
        setQuestions([]);
        setSettings(storage.getSettings());
        setStats(storage.getStats());
    };

    // Compute filtered and sorted questions
    const filteredQuestions = React.useMemo(() => {
        let result = [...questions];

        // Apply search filter
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            result = result.filter(q =>
                q.title.toLowerCase().includes(query) ||
                q.description.toLowerCase().includes(query) ||
                q.tags.some(t => t.toLowerCase().includes(query))
            );
        }

        // Apply difficulty filter
        if (filters.difficulty.length > 0) {
            result = result.filter(q => filters.difficulty.includes(q.difficulty));
        }

        // Apply tags filter
        if (filters.tags.length > 0) {
            result = result.filter(q =>
                filters.tags.some(tag => q.tags.includes(tag))
            );
        }

        // Apply needs revision filter
        if (filters.needsRevision !== null) {
            result = result.filter(q => q.needsRevision === filters.needsRevision);
        }

        // Apply sorting
        switch (sortOption) {
            case 'newest':
                result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                break;
            case 'oldest':
                result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
                break;
            case 'hardest':
                const difficultyOrder = { Hard: 0, Medium: 1, Easy: 2 };
                result.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
                break;
            case 'mostReviewed':
                result.sort((a, b) => b.reviewCount - a.reviewCount);
                break;
            case 'alphabetical':
                result.sort((a, b) => a.title.localeCompare(b.title));
                break;
        }

        return result;
    }, [questions, filters, sortOption]);

    return (
        <AppContext.Provider
            value={{
                questions,
                addQuestion,
                updateQuestion: updateQuestionHandler,
                deleteQuestion: deleteQuestionHandler,
                getQuestion,
                settings,
                updateSettings,
                stats,
                refreshStats,
                filters,
                setFilters,
                sortOption,
                setSortOption,
                filteredQuestions,
                exportData: exportDataHandler,
                importData: importDataHandler,
                resetData: resetDataHandler,
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export const useApp = (): AppContextType => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
