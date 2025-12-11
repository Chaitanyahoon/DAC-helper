import { motion } from 'framer-motion';

interface BadgeProps {
    variant: 'easy' | 'medium' | 'hard' | 'tag';
    children: string;
    className?: string;
    onClick?: () => void;
    removable?: boolean;
    onRemove?: () => void;
}

const Badge = ({ variant, children, className = '', onClick, removable, onRemove }: BadgeProps) => {
    const variants = {
        easy: 'bg-pastel-mint/40 text-green-700 dark:text-green-400 border-green-200/50',
        medium: 'bg-pastel-peach/40 text-orange-700 dark:text-orange-400 border-orange-200/50',
        hard: 'bg-pastel-pink/40 text-red-700 dark:text-red-400 border-red-200/50',
        tag: 'bg-pastel-lavender/40 text-lavender-700 dark:text-lavender-400 border-lavender-200/50',
    };

    return (
        <motion.span
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={onClick ? { scale: 1.05 } : undefined}
            onClick={onClick}
            className={`
        inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border
        ${variants[variant]}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
        >
            {children}
            {removable && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove?.();
                    }}
                    className="ml-1 w-4 h-4 rounded-full bg-slate-400/20 hover:bg-slate-400/40 flex items-center justify-center transition-colors"
                >
                    ×
                </button>
            )}
        </motion.span>
    );
};

export const DifficultyBadge = ({ difficulty }: { difficulty: 'Easy' | 'Medium' | 'Hard' }) => {
    const variant = difficulty.toLowerCase() as 'easy' | 'medium' | 'hard';
    return <Badge variant={variant}>{difficulty}</Badge>;
};

export default Badge;
