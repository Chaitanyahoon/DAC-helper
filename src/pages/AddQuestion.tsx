import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, BookOpen, Link as LinkIcon, AlertTriangle, Star } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useApp } from '../context/AppContext';
import { Card, Button, TagInput } from '../components/ui';
import { Question, SOURCE_OPTIONS } from '../types';

const PRIORITY_OPTIONS = [
    { value: 'High', label: '🔴 High', color: 'bg-red-100 text-red-700 border-red-300' },
    { value: 'Medium', label: '🟡 Medium', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    { value: 'Low', label: '🟢 Low', color: 'bg-green-100 text-green-700 border-green-300' },
];

const AddNote = () => {
    const navigate = useNavigate();
    const { addQuestion, settings } = useApp();

    const [formData, setFormData] = useState({
        title: '',
        priority: 'Medium' as 'High' | 'Medium' | 'Low',
        tags: [] as string[],
        source: SOURCE_OPTIONS[0],
        sourceUrl: '',
        description: '',
        notes: '',
        setReminder: false,
        reminderDays: 3,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (formData.tags.length === 0) newErrors.tags = 'Select at least one subject';
        if (!formData.description.trim() && !formData.notes.trim()) {
            newErrors.description = 'Add some content or notes';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validateForm()) return;

        const nextRevisionDate = formData.setReminder
            ? new Date(Date.now() + formData.reminderDays * 24 * 60 * 60 * 1000).toISOString()
            : null;

        const question: Question = {
            id: uuidv4(),
            title: formData.title,
            difficulty: 'Medium',
            priority: formData.priority,
            tags: formData.tags,
            source: formData.source,
            sourceUrl: formData.sourceUrl,
            description: formData.description,
            solution: '',
            solutionLanguage: settings.defaultLanguage,
            notes: formData.notes,
            createdAt: new Date().toISOString(),
            lastReviewed: null,
            nextRevisionDate,
            reviewCount: 0,
            needsRevision: false,
        };

        addQuestion(question);
        navigate('/library');
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 },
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
            className="max-w-3xl mx-auto space-y-6"
        >
            {/* Header */}
            <motion.div variants={itemVariants}>
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-3">
                    <BookOpen className="w-8 h-8 text-lavender-500" />
                    Add Study Note
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                    Capture important concepts and ideas
                </p>
            </motion.div>

            {/* Form */}
            <motion.div variants={itemVariants}>
                <Card className="space-y-6">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                            Title *
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="e.g., Java Collections Framework, SQL Joins..."
                            className={`input-field ${errors.title ? 'border-red-400' : ''}`}
                        />
                        {errors.title && (
                            <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                        )}
                    </div>

                    {/* Priority Selector */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-2">
                            <Star className="w-4 h-4" />
                            Priority
                        </label>
                        <div className="flex gap-2">
                            {PRIORITY_OPTIONS.map(opt => (
                                <button
                                    key={opt.value}
                                    onClick={() => setFormData({ ...formData, priority: opt.value as any })}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${formData.priority === opt.value
                                            ? opt.color
                                            : 'bg-slate-50 dark:bg-slate-700 text-slate-500 border-transparent'
                                        }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Subject Tags */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                            Subject(s) *
                        </label>
                        <TagInput
                            selectedTags={formData.tags}
                            onChange={(tags) => setFormData({ ...formData, tags })}
                        />
                        {errors.tags && (
                            <p className="text-red-500 text-sm mt-1">{errors.tags}</p>
                        )}
                    </div>

                    {/* Source */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                Source
                            </label>
                            <select
                                value={formData.source}
                                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                                className="input-field"
                            >
                                {SOURCE_OPTIONS.map(source => (
                                    <option key={source} value={source}>{source}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                <LinkIcon className="w-4 h-4 inline mr-1" />
                                Link (optional)
                            </label>
                            <input
                                type="url"
                                value={formData.sourceUrl}
                                onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                                placeholder="https://..."
                                className="input-field"
                            />
                        </div>
                    </div>

                    {/* Main Content */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                            Content / Concept
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Write the main concept, definition, or explanation here..."
                            rows={6}
                            className={`input-field resize-none ${errors.description ? 'border-red-400' : ''}`}
                        />
                        {errors.description && (
                            <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                        )}
                    </div>

                    {/* Personal Notes */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                            Personal Notes / Key Points
                        </label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Your personal observations, tips, or key points to remember..."
                            rows={4}
                            className="input-field resize-none"
                        />
                    </div>

                    {/* Revision Reminder */}
                    <div className="bg-pastel-peach/30 dark:bg-orange-900/20 rounded-2xl p-4">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={formData.setReminder}
                                onChange={(e) => setFormData({ ...formData, setReminder: e.target.checked })}
                                className="w-5 h-5 rounded-lg border-2 border-orange-300 text-orange-500 focus:ring-orange-400"
                            />
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-orange-500" />
                                <span className="font-medium text-slate-700 dark:text-slate-200">
                                    Set Revision Reminder
                                </span>
                            </div>
                        </label>
                        {formData.setReminder && (
                            <div className="mt-3 flex items-center gap-2">
                                <span className="text-sm text-slate-600 dark:text-slate-300">Remind me in</span>
                                <select
                                    value={formData.reminderDays}
                                    onChange={(e) => setFormData({ ...formData, reminderDays: parseInt(e.target.value) })}
                                    className="input-field w-24 py-1"
                                >
                                    <option value={1}>1 day</option>
                                    <option value={3}>3 days</option>
                                    <option value={7}>1 week</option>
                                    <option value={14}>2 weeks</option>
                                    <option value={30}>1 month</option>
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Submit */}
                    <div className="flex gap-3 justify-end pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
                        <Button variant="secondary" onClick={() => navigate('/library')}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} icon={<Save className="w-5 h-5" />}>
                            Save Note
                        </Button>
                    </div>
                </Card>
            </motion.div>
        </motion.div>
    );
};

export default AddNote;
