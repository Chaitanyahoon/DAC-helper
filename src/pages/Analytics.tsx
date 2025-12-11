import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp,
    Target,
    Award,
    BarChart3,
    PieChart as PieChartIcon,
    Calendar,
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui';

const Analytics = () => {
    const { stats, questions } = useApp();

    // Prepare monthly data
    const monthlyData = useMemo(() => {
        const months: Record<string, number> = {};
        Object.entries(stats.solvedByDate).forEach(([date, count]) => {
            const month = date.substring(0, 7); // YYYY-MM
            months[month] = (months[month] || 0) + count;
        });

        return Object.entries(months)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .slice(-6)
            .map(([month, count]) => ({
                month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' }),
                questions: count,
            }));
    }, [stats.solvedByDate]);

    // Difficulty breakdown
    const difficultyData = [
        { name: 'Easy', value: stats.byDifficulty.easy, color: '#98FB98', fill: '#98FB98' },
        { name: 'Medium', value: stats.byDifficulty.medium, color: '#FFDAB9', fill: '#FFDAB9' },
        { name: 'Hard', value: stats.byDifficulty.hard, color: '#FFB6C1', fill: '#FFB6C1' },
    ].filter(d => d.value > 0);

    // Topic strengths (radar chart)
    const topicData = useMemo(() => {
        const entries = Object.entries(stats.byTag);
        if (entries.length === 0) return [];

        const maxCount = Math.max(...entries.map(([, count]) => count));
        return entries
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([topic, count]) => ({
                topic: topic.length > 12 ? topic.substring(0, 10) + '...' : topic,
                fullTopic: topic,
                count,
                strength: Math.round((count / maxCount) * 100),
            }));
    }, [stats.byTag]);

    // Weekly heatmap data
    const weeklyHeatmap = useMemo(() => {
        const weeks: { week: string; questions: number }[] = [];
        const today = new Date();

        for (let i = 11; i >= 0; i--) {
            const weekStart = new Date(today);
            weekStart.setDate(weekStart.getDate() - (i * 7));
            const weekLabel = `W${12 - i}`;

            let count = 0;
            for (let j = 0; j < 7; j++) {
                const date = new Date(weekStart);
                date.setDate(date.getDate() + j);
                const dateStr = date.toISOString().split('T')[0];
                count += stats.solvedByDate[dateStr] || 0;
            }

            weeks.push({ week: weekLabel, questions: count });
        }

        return weeks;
    }, [stats.solvedByDate]);

    // Mastery percentage
    const masteryPercentage = useMemo(() => {
        if (questions.length === 0) return 0;
        const reviewed = questions.filter(q => q.reviewCount > 0).length;
        return Math.round((reviewed / questions.length) * 100);
    }, [questions]);

    // Revision needed
    const revisionNeeded = questions.filter(q => q.needsRevision).length;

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
                    <BarChart3 className="w-8 h-8 text-lavender-500" />
                    Analytics
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                    Track your progress and identify areas for improvement.
                </p>
            </motion.div>

            {/* Stats Overview */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-lavender-100 to-lavender-50 dark:from-lavender-900/30 dark:to-slate-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-lavender-500/20 flex items-center justify-center">
                            <Target className="w-6 h-6 text-lavender-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Total</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-white">
                                {stats.totalQuestions}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/30 dark:to-slate-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center">
                            <Award className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Mastery</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-white">
                                {masteryPercentage}%
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-slate-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-orange-500/20 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Streak</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-white">
                                {stats.streakDays} days
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-gradient-to-br from-pink-100 to-pink-50 dark:from-pink-900/30 dark:to-slate-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-pink-500/20 flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-pink-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">To Review</p>
                            <p className="text-2xl font-bold text-slate-800 dark:text-white">
                                {revisionNeeded}
                            </p>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Charts Row 1 */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Questions Over Time */}
                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-lavender-500" />
                        Questions Over Time
                    </h3>
                    {monthlyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={200}>
                            <AreaChart data={monthlyData}>
                                <defs>
                                    <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#a98eff" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#a98eff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#94a3b8' }}
                                />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                        borderRadius: '12px',
                                        border: 'none',
                                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="questions"
                                    stroke="#a98eff"
                                    strokeWidth={2}
                                    fill="url(#colorMonthly)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[200px] flex items-center justify-center text-slate-400">
                            No data yet
                        </div>
                    )}
                </Card>

                {/* Difficulty Distribution */}
                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <PieChartIcon className="w-5 h-5 text-lavender-500" />
                        Difficulty Distribution
                    </h3>
                    {difficultyData.length > 0 ? (
                        <div className="flex items-center gap-6">
                            <ResponsiveContainer width={180} height={180}>
                                <PieChart>
                                    <Pie
                                        data={difficultyData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={75}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {difficultyData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="space-y-3">
                                {difficultyData.map(item => (
                                    <div key={item.name} className="flex items-center gap-3">
                                        <div
                                            className="w-4 h-4 rounded-full"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        <span className="text-slate-600 dark:text-slate-300">
                                            {item.name}
                                        </span>
                                        <span className="text-slate-400 font-medium">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="h-[180px] flex items-center justify-center text-slate-400">
                            No data yet
                        </div>
                    )}
                </Card>
            </motion.div>

            {/* Charts Row 2 */}
            <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Topic Strengths */}
                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <Target className="w-5 h-5 text-lavender-500" />
                        Topic Strengths
                    </h3>
                    {topicData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <RadarChart data={topicData}>
                                <PolarGrid stroke="#e2e8f0" />
                                <PolarAngleAxis
                                    dataKey="topic"
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                />
                                <PolarRadiusAxis hide />
                                <Radar
                                    name="Strength"
                                    dataKey="strength"
                                    stroke="#a98eff"
                                    fill="#a98eff"
                                    fillOpacity={0.4}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[250px] flex items-center justify-center text-slate-400">
                            Add questions with tags to see topic analysis
                        </div>
                    )}
                </Card>

                {/* Weekly Activity */}
                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-lavender-500" />
                        Weekly Activity
                    </h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={weeklyHeatmap}>
                            <XAxis
                                dataKey="week"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 11, fill: '#94a3b8' }}
                            />
                            <YAxis hide />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                                }}
                            />
                            <Bar
                                dataKey="questions"
                                fill="#a98eff"
                                radius={[8, 8, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </motion.div>

            {/* Mastery Progress */}
            <motion.div variants={itemVariants}>
                <Card>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                        Overall Mastery Progress
                    </h3>
                    <div className="space-y-4">
                        <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${masteryPercentage}%` }}
                                transition={{ duration: 1, delay: 0.5 }}
                                className="h-full bg-gradient-to-r from-lavender-400 via-lavender-500 to-lavender-600 rounded-full"
                            />
                        </div>
                        <div className="flex justify-between text-sm text-slate-500">
                            <span>0%</span>
                            <span className="font-medium text-lavender-600">{masteryPercentage}% Mastered</span>
                            <span>100%</span>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </motion.div>
    );
};

export default Analytics;
