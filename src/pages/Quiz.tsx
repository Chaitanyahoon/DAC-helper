import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Brain,
    CheckCircle,
    XCircle,
    RotateCcw,
    Trophy,
    ArrowRight,
    Sparkles,
    Loader2,
    AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card, Button, Badge } from '../components/ui';
import { generateQuestionsWithOllama, isOllamaRunning } from '../services/ollama';

interface QuizQuestion {
    id: string;
    type: string;
    question: string;
    answer: string;
    options?: string[]; // For MCQ questions
    hint?: string;
    noteTitle: string;
    subject: string;
    source: 'note' | 'material' | 'ai';
}

interface StudyMaterial {
    id: string;
    name: string;
    subject: string;
    content: string;
}

const MATERIALS_STORAGE_KEY = 'iqn_study_materials';

const Quiz = () => {
    const { questions } = useApp();

    const materials = useMemo(() => {
        const saved = localStorage.getItem(MATERIALS_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    }, []);

    const [selectedSubject, setSelectedSubject] = useState<string>('All');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [score, setScore] = useState({ correct: 0, wrong: 0 });
    const [quizStarted, setQuizStarted] = useState(false);
    const [quizComplete, setQuizComplete] = useState(false);
    const [userAnswer, setUserAnswer] = useState('');
    const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [useAI, setUseAI] = useState(true);
    const [aiProgress, setAiProgress] = useState({ percent: 0, status: '' });
    const [ollamaStatus, setOllamaStatus] = useState<'checking' | 'running' | 'not-running'>('checking');
    const [questionLimit, setQuestionLimit] = useState(10); // Configurable limit

    // Check if Ollama is running on mount
    useEffect(() => {
        const checkOllama = async () => {
            const running = await isOllamaRunning();
            setOllamaStatus(running ? 'running' : 'not-running');
        };
        checkOllama();
    }, []);

    const subjects = useMemo(() => {
        const tags = new Set<string>();
        questions.forEach(q => q.tags.forEach(t => tags.add(t)));
        materials.forEach((m: StudyMaterial) => tags.add(m.subject));
        return ['All', ...Array.from(tags)];
    }, [questions, materials]);

    // Generate questions (with AI if enabled)
    const generateQuiz = async () => {
        setIsGenerating(true);
        setAiProgress({ percent: 0, status: 'Preparing...' });

        const filteredNotes = selectedSubject === 'All'
            ? questions
            : questions.filter(q => q.tags.includes(selectedSubject));
        const filteredMaterials = selectedSubject === 'All'
            ? materials
            : materials.filter((m: StudyMaterial) => m.subject === selectedSubject);

        // Collect all content
        const allContent = [
            ...filteredNotes.map(n => `Topic: ${n.title}\n${n.description || n.notes || ''}`),
            ...filteredMaterials.map((m: StudyMaterial) => `From ${m.name}:\n${m.content}`),
        ].filter(c => c.length > 50).join('\n\n---\n\n');

        if (allContent.length < 100) {
            setAiProgress({ percent: 0, status: 'Add more notes or materials first!' });
            setIsGenerating(false);
            return;
        }

        // ONLY use AI - no basic boring questions
        if (ollamaStatus !== 'running') {
            setAiProgress({ percent: 0, status: '❌ Ollama not running! Start Ollama first.' });
            setIsGenerating(false);
            return;
        }

        try {
            const aiQuestions = await generateQuestionsWithOllama(
                allContent,
                selectedSubject === 'All' ? 'PG-DAC Topics' : selectedSubject,
                questionLimit,
                (percent: number, status: string) => setAiProgress({ percent, status })
            );

            if (aiQuestions.length === 0) {
                setAiProgress({ percent: 0, status: '❌ AI failed to generate. Try again.' });
                setIsGenerating(false);
                return;
            }

            // Convert AI questions to quiz format
            const quizQs: QuizQuestion[] = aiQuestions.map((q, idx) => ({
                id: `ai-${idx}`,
                type: 'mcq',
                question: q.question,
                answer: q.correctAnswer + '\n\n💡 ' + (q.explanation || ''),
                options: q.options,
                hint: q.explanation?.slice(0, 60) + '...',
                noteTitle: 'AI Generated',
                subject: selectedSubject,
                source: 'ai' as const,
            }));

            setQuizQuestions(quizQs);
        } catch (e) {
            console.error('AI generation failed:', e);
            setAiProgress({ percent: 0, status: '❌ Generation failed. Check Ollama.' });
        }

        setIsGenerating(false);
    };

    const currentQuestion = quizQuestions[currentIndex];


    const startQuiz = async () => {
        // Reset state first
        setQuizComplete(false);
        setCurrentIndex(0);
        setScore({ correct: 0, wrong: 0 });
        setShowAnswer(false);
        setShowHint(false);
        setUserAnswer('');
        setQuizQuestions([]);

        // Generate new questions
        await generateQuiz();
        setQuizStarted(true);
    };

    const handleNext = (isCorrect: boolean) => {
        if (isCorrect) {
            setScore(s => ({ ...s, correct: s.correct + 1 }));
        } else {
            setScore(s => ({ ...s, wrong: s.wrong + 1 }));
        }

        if (currentIndex === quizQuestions.length - 1) {
            setQuizComplete(true);
        } else {
            setCurrentIndex(i => i + 1);
            setShowAnswer(false);
            setShowHint(false);
            setUserAnswer('');
        }
    };

    const getQuestionTypeLabel = (type: string) => {
        switch (type) {
            case 'definition': return '📖 Definition';
            case 'fillBlank': return '✏️ Fill Blank';
            case 'trueFalse': return '✅ True/False';
            case 'concept': return '💡 Concept';
            case 'conceptual': return '🧠 Conceptual';
            case 'application': return '⚙️ Application';
            case 'comparison': return '⚖️ Comparison';
            case 'mcq': return '📝 MCQ';
            default: return '❓ Question';
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    // Estimate questions
    const estimatedQuestions = useMemo(() => {
        const filteredNotes = selectedSubject === 'All'
            ? questions
            : questions.filter(q => q.tags.includes(selectedSubject));
        const filteredMaterials = selectedSubject === 'All'
            ? materials
            : materials.filter((m: StudyMaterial) => m.subject === selectedSubject);
        return filteredNotes.length * 2 + filteredMaterials.length * 3 + (useAI ? 3 : 0);
    }, [questions, materials, selectedSubject, useAI]);

    // Quiz not started
    if (!quizStarted) {
        return (
            <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
                <motion.div variants={itemVariants}>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                        <Brain className="w-8 h-8 text-lavender-500" />
                        Smart Quiz
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        AI-powered questions from your study notes
                    </p>
                </motion.div>

                <motion.div variants={itemVariants}>
                    <Card>
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                            Select a Subject
                        </h2>
                        <div className="flex flex-wrap gap-2 mb-6">
                            {subjects.map(subject => (
                                <button
                                    key={subject}
                                    onClick={() => setSelectedSubject(subject)}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedSubject === subject
                                        ? 'bg-lavender-500 text-white'
                                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-lavender-100'
                                        }`}
                                >
                                    {subject}
                                </button>
                            ))}
                        </div>

                        {/* AI Toggle with Ollama Status */}
                        <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl mb-6">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <Sparkles className="w-5 h-5 text-purple-500" />
                                    <div>
                                        <p className="font-medium text-slate-800 dark:text-white">AI Questions (Ollama)</p>
                                        <p className="text-sm text-slate-500">
                                            {ollamaStatus === 'running' && '✅ Connected - Ready!'}
                                            {ollamaStatus === 'not-running' && '⚠️ Ollama not running'}
                                            {ollamaStatus === 'checking' && '🔄 Checking...'}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setUseAI(!useAI)}
                                    disabled={ollamaStatus !== 'running'}
                                    className={`relative w-14 h-8 rounded-full p-1 transition-colors ${useAI && ollamaStatus === 'running' ? 'bg-purple-500' : 'bg-slate-300'
                                        } ${ollamaStatus !== 'running' ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${useAI && ollamaStatus === 'running' ? 'translate-x-6' : ''
                                        }`} />
                                </button>
                            </div>

                            {ollamaStatus === 'not-running' && (
                                <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-xl text-sm">
                                    <p className="font-medium text-orange-700 dark:text-orange-300 mb-2">
                                        <AlertCircle className="w-4 h-4 inline mr-1" />
                                        One-time Setup Required:
                                    </p>
                                    <ol className="text-orange-600 dark:text-orange-400 space-y-1 text-xs">
                                        <li>1. Download Ollama from <strong>ollama.ai</strong></li>
                                        <li>2. Install and open it</li>
                                        <li>3. Run: <code className="bg-orange-100 dark:bg-orange-800 px-1 rounded">ollama pull phi3</code></li>
                                        <li>4. Refresh this page</li>
                                    </ol>
                                </div>
                            )}
                        </div>

                        {/* Question Limit Selector */}
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 mb-6">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                                Number of Questions
                            </label>
                            <div className="flex gap-2">
                                {[5, 10, 15, 20, 25].map(num => (
                                    <button
                                        key={num}
                                        onClick={() => setQuestionLimit(num)}
                                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${questionLimit === num
                                            ? 'bg-lavender-500 text-white'
                                            : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-lavender-100'
                                            }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-pastel-lavender/20 rounded-2xl p-4 mb-6">
                            <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
                                <strong>{questionLimit}</strong> questions will be generated
                                {selectedSubject !== 'All' && ` from ${selectedSubject}`}
                            </p>
                            <p className="text-xs text-slate-500">
                                {useAI && ollamaStatus === 'running' ? '🤖 AI + Basic questions' : '📝 Basic questions only'}
                            </p>
                        </div>

                        <Button
                            onClick={startQuiz}
                            disabled={estimatedQuestions === 0 || isGenerating}
                            icon={isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                        >
                            {isGenerating ? 'Generating...' : 'Start Quiz'}
                        </Button>

                        {/* AI Progress */}
                        {isGenerating && aiProgress.status && (
                            <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-2xl">
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
                                    <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                                        {aiProgress.status}
                                    </span>
                                </div>
                                <div className="h-2 bg-purple-100 dark:bg-purple-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-purple-500 rounded-full transition-all duration-300"
                                        style={{ width: `${aiProgress.percent}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        {estimatedQuestions === 0 && (
                            <p className="text-sm text-orange-500 mt-3">
                                Add some notes or upload materials first!
                            </p>
                        )}
                    </Card>
                </motion.div>
            </motion.div>
        );
    }

    // Quiz complete
    if (quizComplete) {
        const percentage = quizQuestions.length > 0
            ? Math.round((score.correct / quizQuestions.length) * 100)
            : 0;
        const aiCount = quizQuestions.filter(q => q.source === 'ai').length;

        return (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-lg mx-auto">
                <Card className="text-center">
                    <div className="w-20 h-20 bg-pastel-lavender rounded-full flex items-center justify-center mx-auto mb-6">
                        <Trophy className="w-10 h-10 text-lavender-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Quiz Complete!</h2>
                    <p className="text-4xl font-bold text-lavender-600 mb-4">{percentage}%</p>
                    <div className="flex justify-center gap-8 mb-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-green-500">{score.correct}</p>
                            <p className="text-sm text-slate-500">Correct</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-red-500">{score.wrong}</p>
                            <p className="text-sm text-slate-500">Review</p>
                        </div>
                    </div>
                    {aiCount > 0 && (
                        <p className="text-sm text-purple-500 mb-4">
                            ✨ {aiCount} AI-generated questions included
                        </p>
                    )}
                    <p className="text-slate-600 dark:text-slate-300 mb-6">
                        {percentage >= 80 ? '🎉 Excellent! You know this subject well!' :
                            percentage >= 60 ? '👍 Good progress! Keep revising!' :
                                '💪 Keep studying! Every attempt makes you stronger!'}
                    </p>
                    <div className="flex gap-3 justify-center">
                        <Button variant="secondary" onClick={() => setQuizStarted(false)}>
                            Change Subject
                        </Button>
                        <Button onClick={startQuiz} icon={<RotateCcw className="w-5 h-5" />}>
                            Try Again
                        </Button>
                    </div>
                </Card>
            </motion.div>
        );
    }

    // Quiz in progress
    return (
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-2xl mx-auto space-y-6">
            <motion.div variants={itemVariants}>
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        Question {currentIndex + 1} of {quizQuestions.length}
                    </span>
                    <div className="flex gap-4">
                        <span className="text-sm text-green-500">✓ {score.correct}</span>
                        <span className="text-sm text-red-500">✗ {score.wrong}</span>
                    </div>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${((currentIndex + 1) / quizQuestions.length) * 100}%` }}
                        className="h-full bg-gradient-to-r from-lavender-400 to-lavender-500 rounded-full"
                    />
                </div>
            </motion.div>

            <AnimatePresence mode="wait">
                <motion.div key={currentIndex} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
                    <Card>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Badge variant="tag">{currentQuestion?.subject}</Badge>
                                {currentQuestion?.source === 'ai' && (
                                    <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 text-xs rounded-full flex items-center gap-1">
                                        <Sparkles className="w-3 h-3" /> AI
                                    </span>
                                )}
                            </div>
                            <span className="text-sm text-slate-500">{getQuestionTypeLabel(currentQuestion?.type || '')}</span>
                        </div>

                        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4 whitespace-pre-line">
                            {currentQuestion?.question}
                        </h2>

                        {/* MCQ Options with INSTANT FEEDBACK */}
                        {currentQuestion?.type === 'mcq' && currentQuestion?.options && (
                            <div className="space-y-2 mb-4">
                                {currentQuestion.options.map((option, idx) => {
                                    const isSelected = userAnswer === option;
                                    const isCorrect = currentQuestion.answer?.includes(option.slice(0, 20));
                                    const showResult = showAnswer;

                                    let buttonClass = 'border-slate-200 dark:border-slate-700 hover:border-lavender-300';

                                    if (showResult) {
                                        if (isCorrect) {
                                            buttonClass = 'border-green-500 bg-green-50 dark:bg-green-900/30';
                                        } else if (isSelected && !isCorrect) {
                                            buttonClass = 'border-red-500 bg-red-50 dark:bg-red-900/30';
                                        }
                                    } else if (isSelected) {
                                        buttonClass = 'border-lavender-500 bg-lavender-50 dark:bg-lavender-900/20';
                                    }

                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                if (!showAnswer) {
                                                    setUserAnswer(option);
                                                    // Auto-reveal after selection
                                                    setTimeout(() => setShowAnswer(true), 300);
                                                }
                                            }}
                                            disabled={showAnswer}
                                            className={`w-full text-left p-4 rounded-xl border-2 transition-all ${buttonClass}`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium">{option}</span>
                                                {showResult && (
                                                    <span>
                                                        {isCorrect ? (
                                                            <CheckCircle className="w-5 h-5 text-green-500" />
                                                        ) : isSelected ? (
                                                            <XCircle className="w-5 h-5 text-red-500" />
                                                        ) : null}
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Explanation shown after answer */}
                        {showAnswer && currentQuestion?.answer && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                <div className={`rounded-2xl p-4 mb-4 ${currentQuestion.answer?.includes(userAnswer?.slice(0, 15) || '')
                                    ? 'bg-green-50 dark:bg-green-900/20 border border-green-300'
                                    : 'bg-red-50 dark:bg-red-900/20 border border-red-300'
                                    }`}>
                                    <h3 className={`font-semibold mb-2 ${currentQuestion.answer?.includes(userAnswer?.slice(0, 15) || '')
                                        ? 'text-green-700 dark:text-green-300'
                                        : 'text-red-700 dark:text-red-300'
                                        }`}>
                                        {currentQuestion.answer?.includes(userAnswer?.slice(0, 15) || '')
                                            ? '✅ Correct!'
                                            : '❌ Wrong!'}
                                    </h3>
                                    <p className="text-slate-700 dark:text-slate-300 text-sm whitespace-pre-wrap">
                                        {currentQuestion.answer}
                                    </p>
                                </div>
                                <div className="flex gap-3 mt-4">
                                    <Button
                                        onClick={() => {
                                            // Auto-score based on answer
                                            const isCorrect = currentQuestion.answer?.includes(userAnswer?.slice(0, 15) || '');
                                            handleNext(isCorrect || false);
                                        }}
                                        icon={<ArrowRight className="w-5 h-5" />}
                                        className="flex-1"
                                    >
                                        Next Question
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </Card>
                </motion.div>
            </AnimatePresence>
        </motion.div>
    );
};

export default Quiz;
