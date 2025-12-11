import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    AlertCircle,
    CheckCircle,
    Shuffle,
    BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card, Button, DifficultyBadge, Badge } from '../components/ui';

const Flashcards = () => {
    const { questions, updateQuestion } = useApp();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [shuffled, setShuffled] = useState(false);

    const flashcardQuestions = useMemo(() => {
        const list = questions.filter(q => q.solution || q.notes);
        if (shuffled) {
            return [...list].sort(() => Math.random() - 0.5);
        }
        return list;
    }, [questions, shuffled]);

    const currentQuestion = flashcardQuestions[currentIndex];

    const goNext = () => {
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) =>
                prev === flashcardQuestions.length - 1 ? 0 : prev + 1
            );
        }, 200);
    };

    const goPrevious = () => {
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex((prev) =>
                prev === 0 ? flashcardQuestions.length - 1 : prev - 1
            );
        }, 200);
    };

    const toggleRevision = () => {
        if (!currentQuestion) return;
        const updated = {
            ...currentQuestion,
            needsRevision: !currentQuestion.needsRevision,
        };
        updateQuestion(updated);
    };

    const handleShuffle = () => {
        setShuffled(!shuffled);
        setCurrentIndex(0);
        setIsFlipped(false);
    };

    if (flashcardQuestions.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center min-h-[60vh]"
            >
                <div className="w-20 h-20 bg-pastel-lavender/30 rounded-full flex items-center justify-center mb-6">
                    <BookOpen className="w-10 h-10 text-lavender-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
                    No Flashcards Yet
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-center max-w-md mb-6">
                    Add questions with solutions or notes to start practicing with flashcards.
                </p>
                <Button onClick={() => window.location.href = '/add'}>
                    Add Your First Question
                </Button>
            </motion.div>
        );
    }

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
                        <BookOpen className="w-8 h-8 text-lavender-500" />
                        Flashcard Practice
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Card {currentIndex + 1} of {flashcardQuestions.length}
                    </p>
                </div>
                <Button
                    variant={shuffled ? 'primary' : 'secondary'}
                    onClick={handleShuffle}
                    icon={<Shuffle className="w-5 h-5" />}
                >
                    {shuffled ? 'Shuffled' : 'Shuffle'}
                </Button>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentIndex + 1) / flashcardQuestions.length) * 100}%` }}
                    className="h-full bg-gradient-to-r from-lavender-400 to-lavender-500 rounded-full"
                />
            </div>

            {/* Flashcard */}
            <div className="flex justify-center py-8">
                <div
                    className="flashcard-container w-full max-w-2xl"
                    style={{ perspective: '1000px' }}
                >
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex + (isFlipped ? '-back' : '-front')}
                            initial={{ opacity: 0, rotateY: isFlipped ? 180 : 0 }}
                            animate={{ opacity: 1, rotateY: isFlipped ? 180 : 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            onClick={() => setIsFlipped(!isFlipped)}
                            className="cursor-pointer"
                            style={{ transformStyle: 'preserve-3d' }}
                        >
                            {/* Card Front */}
                            {!isFlipped ? (
                                <Card className="min-h-[400px] flex flex-col justify-center items-center text-center p-8 bg-gradient-to-br from-white to-pastel-lavender/20 dark:from-slate-800 dark:to-lavender-900/20">
                                    <DifficultyBadge difficulty={currentQuestion.difficulty} />
                                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mt-6 mb-4">
                                        {currentQuestion.title}
                                    </h2>
                                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                                        {currentQuestion.tags.map(tag => (
                                            <Badge key={tag} variant="tag">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                                        Click to reveal solution →
                                    </p>
                                </Card>
                            ) : (
                                /* Card Back */
                                <div style={{ transform: 'rotateY(180deg)' }}>
                                    <Card
                                        className="min-h-[400px] p-8 bg-gradient-to-br from-white to-pastel-mint/20 dark:from-slate-800 dark:to-green-900/20"
                                    >
                                        <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                                            Solution
                                        </h3>
                                        {currentQuestion.solution && (
                                            <div className="bg-slate-900 rounded-2xl p-4 mb-4 overflow-x-auto">
                                                <pre className="text-sm text-slate-100 font-mono whitespace-pre-wrap">
                                                    {currentQuestion.solution}
                                                </pre>
                                            </div>
                                        )}
                                        {currentQuestion.notes && (
                                            <>
                                                <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">
                                                    Notes
                                                </h3>
                                                <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                                                    {currentQuestion.notes}
                                                </p>
                                            </>
                                        )}
                                    </Card>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex gap-3">
                    <Button variant="secondary" onClick={goPrevious} icon={<ChevronLeft className="w-5 h-5" />}>
                        Previous
                    </Button>
                    <Button onClick={goNext} icon={<ChevronRight className="w-5 h-5" />}>
                        Next
                    </Button>
                </div>

                <div className="flex gap-3">
                    <Button
                        variant="secondary"
                        onClick={() => setIsFlipped(!isFlipped)}
                        icon={<RotateCcw className="w-5 h-5" />}
                    >
                        Flip Card
                    </Button>
                    <Button
                        variant={currentQuestion?.needsRevision ? 'danger' : 'secondary'}
                        onClick={toggleRevision}
                        icon={
                            currentQuestion?.needsRevision ? (
                                <CheckCircle className="w-5 h-5" />
                            ) : (
                                <AlertCircle className="w-5 h-5" />
                            )
                        }
                    >
                        {currentQuestion?.needsRevision ? 'Mark as Known' : 'Need Revision'}
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};

export default Flashcards;
