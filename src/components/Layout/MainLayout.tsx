import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';

const MainLayout = () => {
    return (
        <div className="min-h-screen flex">
            <Sidebar />

            {/* Main Content */}
            <motion.main
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 ml-64 p-8"
            >
                <div className="max-w-6xl mx-auto">
                    <Outlet />
                </div>
            </motion.main>
        </div>
    );
};

export default MainLayout;
