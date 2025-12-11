import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    ExternalLink,
    Trash2,
    Edit2,
    Clock,
    AlertTriangle,
    Save,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card, Button, Badge, TagInput } from '../components/ui';
import { SOURCE_OPTIONS } from '../types';

const NoteDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { questions, updateQuestion, deleteQuestion } = useApp();

    const note = questions.find(q => q.id === id);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({
        title: note?.title || '',
        tags: note?.tags || [],
        source: note?.source || '',
        sourceUrl: note?.sourceUrl || '',
        description: note?.description || '',
        notes: note?.notes || '',
    });

    if (!note) {
        return (
            <div className="text-center py-16">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                    Note not found
                </h2>
                <Button onClick={() => navigate('/library')}>
                    Back to Notes
                </Button>
            </div>
        );
    }

    const handleDelete = () => {
        deleteQuestion(note.id);
        navigate('/library');
    };

    const handleSave = () => {
        updateQuestion({
            ...note,
            ...editData,
        });
        setIsEditing(false);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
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
            className="max-w-4xl mx-auto space-y-6"
        >
            {/* Header */}
            <motion.div variants={itemVariants} className="flex items-center justify-between gap-4">
                <button
                    onClick={() => navigate('/library')}
                    className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-lavender-600 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back to Notes
                </button>
                <div className="flex gap-2">
                    {!isEditing && (
                        <Button
                            variant="secondary"
                            onClick={() => setIsEditing(true)}
                            icon={<Edit2 className="w-5 h-5" />}
                        >
                            Edit
                        </Button>
                    )}
                    <Button
                        variant="danger"
                        onClick={() => setShowDeleteConfirm(true)}
                        icon={<Trash2 className="w-5 h-5" />}
                    >
                        Delete
                    </Button>
                </div>
            </motion.div>

            {/* Main Content */}
            <motion.div variants={itemVariants}>
                <Card>
                    {isEditing ? (
                        /* Edit Mode */
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={editData.title}
                                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                                    className="input-field"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                    Subjects
                                </label>
                                <TagInput
                                    selectedTags={editData.tags}
                                    onChange={(tags) => setEditData({ ...editData, tags })}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                        Source
                                    </label>
                                    <select
                                        value={editData.source}
                                        onChange={(e) => setEditData({ ...editData, source: e.target.value })}
                                        className="input-field"
                                    >
                                        {SOURCE_OPTIONS.map(source => (
                                            <option key={source} value={source}>{source}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                        Link
                                    </label>
                                    <input
                                        type="url"
                                        value={editData.sourceUrl}
                                        onChange={(e) => setEditData({ ...editData, sourceUrl: e.target.value })}
                                        className="input-field"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                    Content
                                </label>
                                <textarea
                                    value={editData.description}
                                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                                    rows={8}
                                    className="input-field resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                    Personal Notes
                                </label>
                                <textarea
                                    value={editData.notes}
                                    onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                                    rows={4}
                                    className="input-field resize-none"
                                />
                            </div>

                            <div className="flex gap-3 justify-end pt-4 border-t border-slate-200/50">
                                <Button variant="secondary" onClick={() => setIsEditing(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSave} icon={<Save className="w-5 h-5" />}>
                                    Save Changes
                                </Button>
                            </div>
                        </div>
                    ) : (
                        /* View Mode */
                        <div className="space-y-6">
                            {/* Title & Tags */}
                            <div>
                                <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                                    {note.title}
                                </h1>
                                <div className="flex flex-wrap gap-2">
                                    {note.tags.map(tag => (
                                        <Badge key={tag} variant="tag">{tag}</Badge>
                                    ))}
                                </div>
                            </div>

                            {/* Meta */}
                            <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-200/50 dark:border-slate-700/50">
                                <span className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    {formatDate(note.createdAt)}
                                </span>
                                {note.sourceUrl && (
                                    <a
                                        href={note.sourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 hover:text-lavender-500 transition-colors"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        {note.source}
                                    </a>
                                )}
                            </div>

                            {/* Content */}
                            {note.description && (
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3">
                                        Content
                                    </h2>
                                    <div className="prose prose-slate dark:prose-invert max-w-none">
                                        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                                            {note.description}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            {note.notes && (
                                <div className="bg-pastel-lavender/20 dark:bg-lavender-900/20 rounded-2xl p-6">
                                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3">
                                        📝 Personal Notes
                                    </h2>
                                    <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                                        {note.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </Card>
            </motion.div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                    onClick={() => setShowDeleteConfirm(false)}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Card className="max-w-md">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center">
                                    <AlertTriangle className="w-6 h-6 text-red-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
                                        Delete Note?
                                    </h3>
                                    <p className="text-sm text-slate-500">This cannot be undone</p>
                                </div>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300 mb-6">
                                Are you sure you want to delete "{note.title}"?
                            </p>
                            <div className="flex gap-3 justify-end">
                                <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
                                    Cancel
                                </Button>
                                <Button variant="danger" onClick={handleDelete}>
                                    Delete
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                </motion.div>
            )}
        </motion.div>
    );
};

export default NoteDetail;
