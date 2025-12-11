import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
    Settings as SettingsIcon,
    Sun,
    Moon,
    Download,
    Upload,
    Trash2,
    AlertTriangle,
    CheckCircle,
    Info,
    LogOut,
    User,
    Cloud,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Card, Button } from '../components/ui';

const Settings = () => {
    const { settings, updateSettings, exportData, importData, resetData, stats } = useApp();
    const { user, signOut } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleThemeToggle = () => {
        const newTheme = settings.theme === 'light' ? 'dark' : 'light';
        updateSettings({ ...settings, theme: newTheme });
    };

    const handleExport = () => {
        const data = exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `study-notes-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showNotification('success', 'Data exported successfully!');
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            const success = importData(content);
            if (success) {
                showNotification('success', 'Data imported successfully!');
            } else {
                showNotification('error', 'Failed to import data. Invalid file format.');
            }
        };
        reader.readAsText(file);

        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleReset = () => {
        resetData();
        setShowResetConfirm(false);
        showNotification('success', 'All data has been reset.');
    };

    const handleSignOut = async () => {
        await signOut();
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
            className="space-y-6"
        >
            {/* Header */}
            <motion.div variants={itemVariants}>
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                    <SettingsIcon className="w-8 h-8 text-lavender-500" />
                    Settings
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                    Customize your PG-DAC Study Notes app.
                </p>
            </motion.div>

            {/* Account Section */}
            <motion.div variants={itemVariants}>
                <Card className="bg-gradient-to-r from-lavender-50 to-pastel-blue/30 dark:from-lavender-900/20 dark:to-blue-900/20">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-lavender-500 rounded-2xl flex items-center justify-center">
                                <User className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-white">
                                    {user?.email}
                                </p>
                                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                    <Cloud className="w-4 h-4" />
                                    Synced with Supabase
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="secondary"
                            onClick={handleSignOut}
                            icon={<LogOut className="w-5 h-5" />}
                        >
                            Sign Out
                        </Button>
                    </div>
                </Card>
            </motion.div>

            {/* Notification */}
            {notification && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`p-4 rounded-2xl flex items-center gap-3 ${notification.type === 'success'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                >
                    {notification.type === 'success' ? (
                        <CheckCircle className="w-5 h-5" />
                    ) : (
                        <AlertTriangle className="w-5 h-5" />
                    )}
                    {notification.message}
                </motion.div>
            )}

            {/* Appearance */}
            <motion.div variants={itemVariants}>
                <Card>
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                        Appearance
                    </h2>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-slate-700 dark:text-slate-200 font-medium">Theme</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Switch between light and dark mode
                            </p>
                        </div>
                        <button
                            onClick={handleThemeToggle}
                            className={`
                relative w-16 h-9 rounded-full p-1 transition-colors duration-300
                ${settings.theme === 'dark' ? 'bg-lavender-600' : 'bg-slate-200'}
              `}
                        >
                            <motion.div
                                layout
                                className={`
                  w-7 h-7 rounded-full bg-white shadow-md flex items-center justify-center
                  ${settings.theme === 'dark' ? 'ml-auto' : ''}
                `}
                            >
                                {settings.theme === 'dark' ? (
                                    <Moon className="w-4 h-4 text-lavender-600" />
                                ) : (
                                    <Sun className="w-4 h-4 text-orange-400" />
                                )}
                            </motion.div>
                        </button>
                    </div>
                </Card>
            </motion.div>

            {/* Data Management */}
            <motion.div variants={itemVariants}>
                <Card>
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                        Data Management
                    </h2>

                    <div className="space-y-4">
                        {/* Stats Summary */}
                        <div className="p-4 bg-pastel-lavender/20 dark:bg-lavender-900/20 rounded-2xl">
                            <div className="flex items-center gap-2 mb-2">
                                <Info className="w-4 h-4 text-lavender-600" />
                                <span className="text-sm font-medium text-lavender-700 dark:text-lavender-400">
                                    Current Data
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                You have <strong>{stats.totalQuestions}</strong> questions stored locally.
                            </p>
                        </div>

                        {/* Export */}
                        <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
                            <div>
                                <p className="text-slate-700 dark:text-slate-200 font-medium">Export Data</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Download all your data as a JSON file
                                </p>
                            </div>
                            <Button
                                variant="secondary"
                                onClick={handleExport}
                                icon={<Download className="w-5 h-5" />}
                            >
                                Export
                            </Button>
                        </div>

                        {/* Import */}
                        <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
                            <div>
                                <p className="text-slate-700 dark:text-slate-200 font-medium">Import Data</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Restore data from a backup file
                                </p>
                            </div>
                            <div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".json"
                                    onChange={handleImport}
                                    className="hidden"
                                />
                                <Button
                                    variant="secondary"
                                    onClick={() => fileInputRef.current?.click()}
                                    icon={<Upload className="w-5 h-5" />}
                                >
                                    Import
                                </Button>
                            </div>
                        </div>

                        {/* Reset */}
                        <div className="flex items-center justify-between py-3">
                            <div>
                                <p className="text-slate-700 dark:text-slate-200 font-medium">Reset Notebook</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Delete all questions and settings
                                </p>
                            </div>
                            <Button
                                variant="danger"
                                onClick={() => setShowResetConfirm(true)}
                                icon={<Trash2 className="w-5 h-5" />}
                            >
                                Reset
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* About */}
            <motion.div variants={itemVariants}>
                <Card className="bg-gradient-to-br from-lavender-100 via-white to-pastel-pink/20 dark:from-lavender-900/30 dark:via-slate-800 dark:to-pink-900/20">
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">
                        Interview Question Notebook
                    </h2>
                    <p className="text-slate-600 dark:text-slate-300 mb-4">
                        A beautiful, minimal tool to store, organize, and master coding interview questions.
                        Built with ❤️ for developers who want to ace their interviews.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1 bg-white/60 dark:bg-slate-700/60 rounded-full text-sm text-slate-600 dark:text-slate-300">
                            React
                        </span>
                        <span className="px-3 py-1 bg-white/60 dark:bg-slate-700/60 rounded-full text-sm text-slate-600 dark:text-slate-300">
                            TailwindCSS
                        </span>
                        <span className="px-3 py-1 bg-white/60 dark:bg-slate-700/60 rounded-full text-sm text-slate-600 dark:text-slate-300">
                            Framer Motion
                        </span>
                        <span className="px-3 py-1 bg-white/60 dark:bg-slate-700/60 rounded-full text-sm text-slate-600 dark:text-slate-300">
                            LocalStorage
                        </span>
                    </div>
                </Card>
            </motion.div>

            {/* Reset Confirmation Modal */}
            {showResetConfirm && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                    onClick={() => setShowResetConfirm(false)}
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
                                        Reset All Data?
                                    </h3>
                                    <p className="text-sm text-slate-500">This cannot be undone</p>
                                </div>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300 mb-6">
                                This will permanently delete all your questions, settings, and progress.
                                Make sure to export your data first if you want to keep a backup.
                            </p>
                            <div className="flex gap-3 justify-end">
                                <Button variant="secondary" onClick={() => setShowResetConfirm(false)}>
                                    Cancel
                                </Button>
                                <Button variant="danger" onClick={handleReset}>
                                    Yes, Reset Everything
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                </motion.div>
            )}
        </motion.div>
    );
};

export default Settings;
