import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Filter,
    Plus,
    Clock,
    ExternalLink,
    FolderOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card, Button, Badge } from '../components/ui';
import { DEFAULT_TAGS } from '../types';

const Library = () => {
    const navigate = useNavigate();
    const { filteredQuestions, filters, setFilters } = useApp();
    const [showFilters, setShowFilters] = useState(false);

    const handleSearch = (query: string) => {
        setFilters({ ...filters, searchQuery: query });
    };

    const toggleTagFilter = (tag: string) => {
        const newTags = filters.tags.includes(tag)
            ? filters.tags.filter(t => t !== tag)
            : [...filters.tags, tag];
        setFilters({ ...filters, tags: newTags });
    };

    const clearFilters = () => {
        setFilters({
            difficulty: [],
            tags: [],
            needsRevision: null,
            searchQuery: '',
        });
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const hasActiveFilters = filters.tags.length > 0;

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.05 },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-6"
        >
            {/* Header */}
            <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-3">
                        <FolderOpen className="w-8 h-8 text-lavender-500" />
                        My Notes
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        {filteredQuestions.length} note{filteredQuestions.length !== 1 ? 's' : ''} in your notebook
                    </p>
                </div>
                <Button onClick={() => navigate('/add')} icon={<Plus className="w-5 h-5" />}>
                    Add Note
                </Button>
            </motion.div>

            {/* Search & Filters */}
            <motion.div variants={itemVariants}>
                <Card className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                value={filters.searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Search notes..."
                                className="input-field pl-12"
                            />
                        </div>

                        {/* Filter Toggle */}
                        <Button
                            variant={showFilters ? 'primary' : 'secondary'}
                            onClick={() => setShowFilters(!showFilters)}
                            icon={<Filter className="w-4 h-4" />}
                        >
                            Subjects
                            {hasActiveFilters && (
                                <span className="ml-1 w-2 h-2 bg-lavender-500 rounded-full" />
                            )}
                        </Button>
                    </div>

                    {/* Subject Filters */}
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="pt-4 mt-4 border-t border-slate-200/50 dark:border-slate-700/50">
                                    <div className="flex flex-wrap gap-2">
                                        {DEFAULT_TAGS.map(tag => (
                                            <button
                                                key={tag}
                                                onClick={() => toggleTagFilter(tag)}
                                                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${filters.tags.includes(tag)
                                                        ? 'bg-lavender-500 text-white'
                                                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-lavender-100'
                                                    }`}
                                            >
                                                {tag}
                                            </button>
                                        ))}
                                    </div>
                                    {hasActiveFilters && (
                                        <button
                                            onClick={clearFilters}
                                            className="mt-3 text-sm text-lavender-600 hover:text-lavender-700 font-medium"
                                        >
                                            Clear filters
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Card>
            </motion.div>

            {/* Notes List */}
            {filteredQuestions.length === 0 ? (
                <motion.div variants={itemVariants}>
                    <Card className="text-center py-16">
                        <div className="w-16 h-16 bg-pastel-lavender/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="w-8 h-8 text-lavender-500" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">
                            No notes found
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-6">
                            {hasActiveFilters || filters.searchQuery
                                ? 'Try adjusting your filters or search'
                                : 'Start adding notes to build your notebook'}
                        </p>
                        <Button onClick={() => navigate('/add')} icon={<Plus className="w-5 h-5" />}>
                            Add Your First Note
                        </Button>
                    </Card>
                </motion.div>
            ) : (
                <motion.div variants={containerVariants} className="space-y-3">
                    {filteredQuestions.map((note, index) => (
                        <motion.div
                            key={note.id}
                            variants={itemVariants}
                            transition={{ delay: index * 0.02 }}
                        >
                            <Card
                                hover
                                onClick={() => navigate(`/note/${note.id}`)}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-slate-800 dark:text-white mb-2">
                                            {note.title}
                                        </h3>

                                        {/* Tags */}
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {note.tags.map(tag => (
                                                <Badge key={tag} variant="tag">
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>

                                        {/* Preview */}
                                        {note.description && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                                                {note.description}
                                            </p>
                                        )}

                                        {/* Footer */}
                                        <div className="flex items-center gap-4 text-sm text-slate-400">
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {formatDate(note.createdAt)}
                                            </span>
                                            {note.source && note.source !== 'Other' && (
                                                <span className="flex items-center gap-1">
                                                    <ExternalLink className="w-4 h-4" />
                                                    {note.source}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>
            )}
        </motion.div>
    );
};

export default Library;
