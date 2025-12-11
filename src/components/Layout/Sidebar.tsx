import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    PlusCircle,
    Library,
    Settings,
    StickyNote,
    Sparkles,
    Brain,
    FileText,
} from 'lucide-react';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/add', icon: PlusCircle, label: 'Add Note' },
    { to: '/library', icon: Library, label: 'My Notes' },
    { to: '/board', icon: StickyNote, label: 'Sticky Board' },
    { to: '/materials', icon: FileText, label: 'Materials' },
    { to: '/quiz', icon: Brain, label: 'Quiz' },
    { to: '/settings', icon: Settings, label: 'Settings' },
];

const Sidebar = () => {
    return (
        <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="fixed left-0 top-0 h-screen w-64 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border-r border-white/50 dark:border-slate-700/50 p-6 flex flex-col z-50"
        >
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-lavender-400 to-lavender-600 flex items-center justify-center shadow-pastel">
                    <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="font-bold text-lg text-slate-800 dark:text-white">IQN</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Interview Notebook</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? 'active' : ''}`
                        }
                    >
                        {({ isActive }) => (
                            <motion.div
                                className="flex items-center gap-3 w-full"
                                whileHover={{ x: 4 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <item.icon
                                    className={`w-5 h-5 ${isActive ? 'text-lavender-600 dark:text-lavender-400' : ''
                                        }`}
                                />
                                <span>{item.label}</span>
                            </motion.div>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="pt-6 border-t border-slate-200/50 dark:border-slate-700/50">
                <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
                    Made with 💜 for coders
                </p>
            </div>
        </motion.aside>
    );
};

export default Sidebar;
