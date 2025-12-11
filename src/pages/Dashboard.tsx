import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    BookOpen,
    Flame,
    StickyNote,
    Plus,
    FolderOpen,
    Bell,
    Brain,
    Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card, Button, Badge } from '../components/ui';
import { MOTIVATIONAL_QUOTES } from '../types';

const Dashboard = () => {
    const { questions, stats } = useApp();

    // Get random quote
    const quote = useMemo(() => {
        return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
    }, []);

    // Get notes by subject
    const notesBySubject = useMemo(() => {
        const counts: Record<string, number> = {};
        questions.forEach(q => {
            q.tags.forEach(tag => {
                counts[tag] = (counts[tag] || 0) + 1;
            });
        });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6);
    }, [questions]);

    // Recent notes
    const recentNotes = useMemo(() => {
        return [...questions]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5);
    }, [questions]);

    // Notes due for revision
    const revisionDue = useMemo(() => {
        const now = new Date();
        return questions.filter(q => {
            if (!q.nextRevisionDate) return false;
            return new Date(q.nextRevisionDate) <= now;
        });
    }, [questions]);

    // High priority notes
    const highPriorityNotes = useMemo(() => {
        return questions.filter(q => q.priority === 'High').slice(0, 3);
    }, [questions]);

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
            className="space-y-6"
        >
            {/* Header */}
            <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
                        📚 My Study Notes
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Welcome back! Keep learning and growing.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link to="/add">
                        <Button icon={<Plus className="w-5 h-5" />}>Add Note</Button>
                    </Link>
                    <Link to="/quiz">
                        <Button variant="secondary" icon={<Brain className="w-5 h-5" />}>
                            Quick Quiz
                        </Button>
                    </Link>
                </div>
            </motion.div>

            {/* Revision Reminder Banner */}
            {revisionDue.length > 0 && (
                <motion.div variants={itemVariants}>
                    <Card className="bg-gradient-to-r from-pastel-peach to-orange-100 dark:from-orange-900/30 dark:to-orange-800/20 border-2 border-orange-200 dark:border-orange-800">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center">
                                <Bell className="w-6 h-6 text-orange-500" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-orange-800 dark:text-orange-200">
                                    📅 {revisionDue.length} note{revisionDue.length !== 1 ? 's' : ''} due for revision!
                                </h3>
                                <p className="text-sm text-orange-600 dark:text-orange-300">
                                    {revisionDue.slice(0, 2).map(n => n.title).join(', ')}
                                    {revisionDue.length > 2 ? ` and ${revisionDue.length - 2} more...` : ''}
                                </p>
                            </div>
                            <Link to="/library">
                                <Button variant="secondary" className="!bg-white/50">
                                    Review Now
                                </Button>
                            </Link>
                        </div>
                    </Card>
                </motion.div>
            )}

            {/* Stats Cards */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-pastel-lavender to-lavender-200 dark:from-lavender-900/30 dark:to-lavender-800/20">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-lavender-600" />
                        </div>
                        <div>
                            <p className="text-sm text-lavender-700 dark:text-lavender-300">Total Notes</p>
                            <p className="text-2xl font-bold text-lavender-800 dark:text-white">{stats.totalQuestions}</p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-pastel-peach to-orange-200 dark:from-orange-900/30 dark:to-orange-800/20">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center">
                            <Flame className="w-6 h-6 text-orange-500" />
                        </div>
                        <div>
                            <p className="text-sm text-orange-700 dark:text-orange-300">Day Streak</p>
                            <p className="text-2xl font-bold text-orange-800 dark:text-white">{stats.streakDays}</p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-pastel-mint to-green-200 dark:from-green-900/30 dark:to-green-800/20">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center">
                            <FolderOpen className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-green-700 dark:text-green-300">Subjects</p>
                            <p className="text-2xl font-bold text-green-800 dark:text-white">{notesBySubject.length}</p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-pastel-pink to-pink-200 dark:from-pink-900/30 dark:to-pink-800/20">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center">
                            <Star className="w-6 h-6 text-pink-600" />
                        </div>
                        <div>
                            <p className="text-sm text-pink-700 dark:text-pink-300">High Priority</p>
                            <p className="text-2xl font-bold text-pink-800 dark:text-white">{highPriorityNotes.length}</p>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Subjects Overview */}
                <motion.div variants={itemVariants}>
                    <Card>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <FolderOpen className="w-5 h-5 text-lavender-500" />
                            Notes by Subject
                        </h2>
                        {notesBySubject.length === 0 ? (
                            <p className="text-slate-500 dark:text-slate-400 text-center py-8">
                                No notes yet. Start adding your study notes!
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {notesBySubject.map(([subject, count]) => (
                                    <div key={subject} className="flex items-center justify-between">
                                        <span className="text-slate-700 dark:text-slate-200">{subject}</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-24 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-lavender-400 to-lavender-500 rounded-full"
                                                    style={{ width: `${Math.min((count / stats.totalQuestions) * 100, 100)}%` }}
                                                />
                                            </div>
                                            <span className="text-sm text-slate-500 w-8 text-right">{count}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </motion.div>

                {/* Recent Notes */}
                <motion.div variants={itemVariants}>
                    <Card>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-lavender-500" />
                            Recent Notes
                        </h2>
                        {recentNotes.length === 0 ? (
                            <p className="text-slate-500 dark:text-slate-400 text-center py-8">
                                No notes yet. Add your first note!
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {recentNotes.map(note => (
                                    <Link
                                        key={note.id}
                                        to={`/note/${note.id}`}
                                        className="block p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                    >
                                        <div className="flex items-start justify-between">
                                            <p className="font-medium text-slate-700 dark:text-white line-clamp-1">
                                                {note.title}
                                            </p>
                                            {note.priority === 'High' && (
                                                <Badge variant="difficulty" difficulty="Hard">🔴</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            {note.tags.slice(0, 2).join(', ')}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </Card>
                </motion.div>
            </div>

            {/* Quick Actions */}
            <motion.div variants={itemVariants}>
                <Card className="bg-gradient-to-r from-lavender-50 via-pastel-pink/20 to-pastel-blue/20 dark:from-lavender-900/20 dark:via-pink-900/10 dark:to-blue-900/10">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Link to="/add" className="flex flex-col items-center p-4 bg-white/50 dark:bg-slate-800/50 rounded-2xl hover:bg-white dark:hover:bg-slate-800 transition-colors">
                            <Plus className="w-8 h-8 text-lavender-500 mb-2" />
                            <span className="text-sm font-medium text-slate-700 dark:text-white">Add Note</span>
                        </Link>
                        <Link to="/board" className="flex flex-col items-center p-4 bg-white/50 dark:bg-slate-800/50 rounded-2xl hover:bg-white dark:hover:bg-slate-800 transition-colors">
                            <StickyNote className="w-8 h-8 text-pink-500 mb-2" />
                            <span className="text-sm font-medium text-slate-700 dark:text-white">Sticky Board</span>
                        </Link>
                        <Link to="/quiz" className="flex flex-col items-center p-4 bg-white/50 dark:bg-slate-800/50 rounded-2xl hover:bg-white dark:hover:bg-slate-800 transition-colors">
                            <Brain className="w-8 h-8 text-green-500 mb-2" />
                            <span className="text-sm font-medium text-slate-700 dark:text-white">Quick Quiz</span>
                        </Link>
                        <Link to="/library" className="flex flex-col items-center p-4 bg-white/50 dark:bg-slate-800/50 rounded-2xl hover:bg-white dark:hover:bg-slate-800 transition-colors">
                            <BookOpen className="w-8 h-8 text-orange-500 mb-2" />
                            <span className="text-sm font-medium text-slate-700 dark:text-white">My Notes</span>
                        </Link>
                    </div>
                </Card>
            </motion.div>

            {/* Motivational Quote */}
            <motion.div variants={itemVariants}>
                <Card className="text-center">
                    <p className="text-lg text-slate-700 dark:text-slate-200 italic mb-2">
                        "{quote.text}"
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        — {quote.author}
                    </p>
                </Card>
            </motion.div>
        </motion.div>
    );
};

export default Dashboard;
