import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, StickyNote, Edit2, Check } from 'lucide-react';
import { Button, Card } from '../components/ui';
import { DEFAULT_TAGS } from '../types';

interface StickyNoteType {
    id: string;
    topic: string;
    content: string;
    color: string;
    createdAt: string;
}

const STICKY_COLORS = [
    { name: 'Lavender', bg: 'bg-pastel-lavender', border: 'border-lavender-300' },
    { name: 'Pink', bg: 'bg-pastel-pink', border: 'border-pink-300' },
    { name: 'Mint', bg: 'bg-pastel-mint', border: 'border-green-300' },
    { name: 'Blue', bg: 'bg-pastel-blue', border: 'border-blue-300' },
    { name: 'Peach', bg: 'bg-pastel-peach', border: 'border-orange-300' },
    { name: 'Cream', bg: 'bg-pastel-cream', border: 'border-yellow-300' },
];

const STORAGE_KEY = 'iqn_sticky_notes';

const StickyBoard = () => {
    const [notes, setNotes] = useState<StickyNoteType[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingNote, setEditingNote] = useState<StickyNoteType | null>(null);
    const [selectedTopic, setSelectedTopic] = useState<string>('All');

    // New note form state
    const [newNote, setNewNote] = useState({
        topic: DEFAULT_TAGS[0],
        content: '',
        color: STICKY_COLORS[0].name,
    });

    // Load notes from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            setNotes(JSON.parse(saved));
        }
    }, []);

    // Save notes to localStorage
    const saveNotes = (updatedNotes: StickyNoteType[]) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
        setNotes(updatedNotes);
    };

    const addNote = () => {
        if (!newNote.content.trim()) return;

        const note: StickyNoteType = {
            id: Date.now().toString(),
            topic: newNote.topic,
            content: newNote.content,
            color: newNote.color,
            createdAt: new Date().toISOString(),
        };

        saveNotes([...notes, note]);
        setNewNote({ topic: DEFAULT_TAGS[0], content: '', color: STICKY_COLORS[0].name });
        setShowAddModal(false);
    };

    const updateNote = () => {
        if (!editingNote) return;

        const updated = notes.map(n =>
            n.id === editingNote.id ? editingNote : n
        );
        saveNotes(updated);
        setEditingNote(null);
    };

    const deleteNote = (id: string) => {
        saveNotes(notes.filter(n => n.id !== id));
    };

    const getColorClasses = (colorName: string) => {
        return STICKY_COLORS.find(c => c.name === colorName) || STICKY_COLORS[0];
    };

    // Get unique topics from notes
    const topics = ['All', ...new Set(notes.map(n => n.topic))];

    // Filter notes by selected topic
    const filteredNotes = selectedTopic === 'All'
        ? notes
        : notes.filter(n => n.topic === selectedTopic);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-3">
                        <StickyNote className="w-8 h-8 text-lavender-500" />
                        Sticky Board
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Quick notes and reminders for your study topics
                    </p>
                </div>
                <Button onClick={() => setShowAddModal(true)} icon={<Plus className="w-5 h-5" />}>
                    Add Sticky Note
                </Button>
            </div>

            {/* Topic Filter */}
            {topics.length > 1 && (
                <div className="flex flex-wrap gap-2">
                    {topics.map(topic => (
                        <button
                            key={topic}
                            onClick={() => setSelectedTopic(topic)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedTopic === topic
                                ? 'bg-lavender-500 text-white shadow-pastel'
                                : 'bg-white/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                                }`}
                        >
                            {topic}
                        </button>
                    ))}
                </div>
            )}

            {/* Sticky Notes Grid */}
            {filteredNotes.length === 0 ? (
                <Card className="text-center py-16">
                    <div className="w-16 h-16 bg-pastel-lavender/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <StickyNote className="w-8 h-8 text-lavender-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">
                        No sticky notes yet
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-6">
                        Add sticky notes to keep important reminders visible
                    </p>
                    <Button onClick={() => setShowAddModal(true)} icon={<Plus className="w-5 h-5" />}>
                        Create Your First Note
                    </Button>
                </Card>
            ) : (
                <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <AnimatePresence>
                        {filteredNotes.map((note) => {
                            const colorClasses = getColorClasses(note.color);
                            return (
                                <motion.div
                                    key={note.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    whileHover={{ scale: 1.02, rotate: 1 }}
                                    className={`${colorClasses.bg} ${colorClasses.border} border-2 rounded-2xl p-4 shadow-soft min-h-[180px] flex flex-col relative group`}
                                >
                                    {/* Topic Badge */}
                                    <div className="text-xs font-semibold text-slate-600 mb-2 opacity-70">
                                        {note.topic}
                                    </div>

                                    {/* Content */}
                                    <p className="text-slate-700 text-sm flex-1 whitespace-pre-wrap">
                                        {note.content}
                                    </p>

                                    {/* Actions */}
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                        <button
                                            onClick={() => setEditingNote(note)}
                                            className="p-1.5 rounded-lg bg-white/50 hover:bg-white/80 text-slate-600 transition-colors"
                                        >
                                            <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => deleteNote(note.id)}
                                            className="p-1.5 rounded-lg bg-white/50 hover:bg-red-100 text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* Add Note Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowAddModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md"
                        >
                            <Card>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">
                                    Add Sticky Note
                                </h2>

                                {/* Topic Select */}
                                <div className="mb-4">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
                                        Topic
                                    </label>
                                    <select
                                        value={newNote.topic}
                                        onChange={(e) => setNewNote({ ...newNote, topic: e.target.value })}
                                        className="input-field"
                                    >
                                        {DEFAULT_TAGS.map(tag => (
                                            <option key={tag} value={tag}>{tag}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Color Select */}
                                <div className="mb-4">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
                                        Color
                                    </label>
                                    <div className="flex gap-2">
                                        {STICKY_COLORS.map(color => (
                                            <button
                                                key={color.name}
                                                onClick={() => setNewNote({ ...newNote, color: color.name })}
                                                className={`w-8 h-8 rounded-full ${color.bg} ${color.border} border-2 ${newNote.color === color.name ? 'ring-2 ring-lavender-500 ring-offset-2' : ''
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="mb-6">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
                                        Note Content
                                    </label>
                                    <textarea
                                        value={newNote.content}
                                        onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                                        placeholder="Write your note here..."
                                        rows={4}
                                        className="input-field resize-none"
                                    />
                                </div>

                                {/* Actions */}
                                <div className="flex gap-3 justify-end">
                                    <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={addNote} icon={<Check className="w-5 h-5" />}>
                                        Add Note
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Edit Note Modal */}
            <AnimatePresence>
                {editingNote && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setEditingNote(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md"
                        >
                            <Card>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">
                                    Edit Sticky Note
                                </h2>

                                {/* Topic Select */}
                                <div className="mb-4">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
                                        Topic
                                    </label>
                                    <select
                                        value={editingNote.topic}
                                        onChange={(e) => setEditingNote({ ...editingNote, topic: e.target.value })}
                                        className="input-field"
                                    >
                                        {DEFAULT_TAGS.map(tag => (
                                            <option key={tag} value={tag}>{tag}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Color Select */}
                                <div className="mb-4">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
                                        Color
                                    </label>
                                    <div className="flex gap-2">
                                        {STICKY_COLORS.map(color => (
                                            <button
                                                key={color.name}
                                                onClick={() => setEditingNote({ ...editingNote, color: color.name })}
                                                className={`w-8 h-8 rounded-full ${color.bg} ${color.border} border-2 ${editingNote.color === color.name ? 'ring-2 ring-lavender-500 ring-offset-2' : ''
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="mb-6">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2 block">
                                        Note Content
                                    </label>
                                    <textarea
                                        value={editingNote.content}
                                        onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
                                        placeholder="Write your note here..."
                                        rows={4}
                                        className="input-field resize-none"
                                    />
                                </div>

                                {/* Actions */}
                                <div className="flex gap-3 justify-end">
                                    <Button variant="secondary" onClick={() => setEditingNote(null)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={updateNote} icon={<Check className="w-5 h-5" />}>
                                        Save Changes
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default StickyBoard;
