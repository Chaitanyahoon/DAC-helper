import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    hover?: boolean;
    onClick?: () => void;
}

const Card = ({ children, className = '', hover = false, onClick }: CardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={hover ? { y: -4 } : undefined}
            onClick={onClick}
            className={`card ${hover ? 'cursor-pointer hover:shadow-soft-lg' : ''} ${className}`}
        >
            {children}
        </motion.div>
    );
};

export default Card;
