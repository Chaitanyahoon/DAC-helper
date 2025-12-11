import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { DEFAULT_TAGS } from '../../types';

interface TagInputProps {
    selectedTags: string[];
    onChange: (tags: string[]) => void;
    placeholder?: string;
}

const TagInput = ({ selectedTags, onChange, placeholder = 'Select tags...' }: TagInputProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTags = DEFAULT_TAGS.filter(
        tag =>
            !selectedTags.includes(tag) &&
            tag.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const addTag = (tag: string) => {
        onChange([...selectedTags, tag]);
        setSearchQuery('');
    };

    const removeTag = (tag: string) => {
        onChange(selectedTags.filter(t => t !== tag));
    };

    return (
        <div className="relative">
            {/* Selected Tags */}
            <div
                className="input-field min-h-[48px] flex flex-wrap gap-2 items-center cursor-text"
                onClick={() => setIsOpen(true)}
            >
                {selectedTags.map(tag => (
                    <motion.span
                        key={tag}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-pastel-lavender/50 text-lavender-700 dark:text-lavender-300 rounded-full text-sm font-medium"
                    >
                        {tag}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                removeTag(tag);
                            }}
                            className="w-4 h-4 rounded-full bg-lavender-400/30 hover:bg-lavender-400/50 flex items-center justify-center transition-colors"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </motion.span>
                ))}
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    placeholder={selectedTags.length === 0 ? placeholder : ''}
                    className="flex-1 min-w-[100px] bg-transparent border-none outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                />
            </div>

            {/* Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-10"
                            onClick={() => setIsOpen(false)}
                        />

                        {/* Dropdown Menu */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-2xl shadow-soft-lg border border-slate-200/50 dark:border-slate-700/50 max-h-60 overflow-auto z-20"
                        >
                            {filteredTags.length === 0 ? (
                                <div className="px-4 py-3 text-slate-500 text-sm">
                                    No tags found
                                </div>
                            ) : (
                                <div className="p-2">
                                    {filteredTags.map(tag => (
                                        <motion.button
                                            key={tag}
                                            onClick={() => addTag(tag)}
                                            whileHover={{ x: 4 }}
                                            className="w-full text-left px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-pastel-lavender/30 transition-colors"
                                        >
                                            {tag}
                                        </motion.button>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TagInput;
