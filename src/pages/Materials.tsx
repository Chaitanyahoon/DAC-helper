import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText,
    Upload,
    Trash2,
    Eye,
    Brain,
    CheckCircle,
    AlertTriangle,
    X,
} from 'lucide-react';
import { Card, Button, Badge } from '../components/ui';
import { DEFAULT_TAGS } from '../types';

interface StudyMaterial {
    id: string;
    name: string;
    subject: string;
    content: string;
    uploadedAt: string;
    wordCount: number;
}

const STORAGE_KEY = 'iqn_study_materials';

const Materials = () => {
    const [materials, setMaterials] = useState<StudyMaterial[]>(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    });
    const [uploading, setUploading] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(DEFAULT_TAGS[0]);
    const [previewMaterial, setPreviewMaterial] = useState<StudyMaterial | null>(null);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Paste text feature
    const [pasteMode, setPasteMode] = useState(false);
    const [pasteText, setPasteText] = useState('');
    const [pasteName, setPasteName] = useState('');

    const saveMaterials = (updated: StudyMaterial[]) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setMaterials(updated);
    };

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    const extractTextFromPDF = async (file: File): Promise<string> => {
        try {
            const pdfjsLib = await import('pdfjs-dist');
            pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

            let fullText = '';
            // Limit to first 100 pages for very large PDFs
            const maxPages = Math.min(pdf.numPages, 100);

            if (pdf.numPages > 100) {
                showNotification('success', `Large PDF: Processing first 100 of ${pdf.numPages} pages...`);
            }

            for (let i = 1; i <= maxPages; i++) {
                try {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items
                        .map((item: any) => item.str)
                        .join(' ');
                    fullText += pageText + '\n\n';

                    // Progress update every 20 pages
                    if (i % 20 === 0) {
                        showNotification('success', `Extracting page ${i}/${maxPages}...`);
                    }
                } catch (pageError) {
                    console.log(`Skipping page ${i}:`, pageError);
                    continue; // Skip problematic pages
                }
            }

            return fullText.trim();
        } catch (error) {
            console.error('PDF extraction error:', error);
            showNotification('error', `PDF failed: ${file.name}. Try converting to TXT.`);
            return '';
        }
    };

    const extractTextFromTxt = async (file: File): Promise<string> => {
        return await file.text();
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        const totalFiles = files.length;
        let successCount = 0;
        let failCount = 0;
        const newMaterials: StudyMaterial[] = [];

        try {
            for (let i = 0; i < totalFiles; i++) {
                const file = files[i];

                // Check file size (100MB limit for local processing)
                const fileSizeMB = file.size / (1024 * 1024);
                if (fileSizeMB > 100) {
                    showNotification('error', `${file.name}: Too large (${fileSizeMB.toFixed(1)}MB). Max 100MB.`);
                    failCount++;
                    continue;
                }

                showNotification('success', `Processing ${i + 1}/${totalFiles}: ${file.name}`);

                let content = '';
                const ext = file.name.split('.').pop()?.toLowerCase();

                try {
                    if (ext === 'pdf') {
                        content = await extractTextFromPDF(file);
                    } else if (ext === 'txt' || ext === 'md') {
                        content = await extractTextFromTxt(file);
                    } else {
                        showNotification('error', `Unsupported: ${ext}. Use PDF, TXT, or MD.`);
                        failCount++;
                        continue;
                    }
                } catch (e) {
                    console.error('File processing error:', e);
                    showNotification('error', `${file.name}: Processing failed. Try smaller file.`);
                    failCount++;
                    continue;
                }

                if (!content || content.length < 50) {
                    showNotification('error', `${file.name}: No text extracted. PDF may be scanned images.`);
                    failCount++;
                    continue;
                }

                // Limit content to prevent storage issues (max 500KB text)
                const maxChars = 500000;
                if (content.length > maxChars) {
                    content = content.slice(0, maxChars);
                    showNotification('success', `${file.name}: Truncated to first 500K chars.`);
                }

                const material: StudyMaterial = {
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                    name: file.name,
                    subject: selectedSubject,
                    content,
                    uploadedAt: new Date().toISOString(),
                    wordCount: content.split(/\s+/).length,
                };

                newMaterials.push(material);
                successCount++;
            }

            // Save all at once
            if (newMaterials.length > 0) {
                saveMaterials([...materials, ...newMaterials]);
            }

            // Final notification
            if (successCount > 0 && failCount === 0) {
                showNotification('success', `✅ ${successCount} file(s) uploaded successfully!`);
            } else if (successCount > 0 && failCount > 0) {
                showNotification('success', `✅ ${successCount} uploaded, ⚠️ ${failCount} failed`);
            } else {
                showNotification('error', 'No files could be processed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            showNotification('error', 'Failed to process files. Please try again.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const deleteMaterial = (id: string) => {
        saveMaterials(materials.filter(m => m.id !== id));
        showNotification('success', 'Material deleted');
    };

    const getTotalWordCount = () => {
        return materials.reduce((sum, m) => sum + m.wordCount, 0);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    return (
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
            {/* Notification */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`fixed top-4 right-4 z-50 p-4 rounded-2xl shadow-lg flex items-center gap-3 ${notification.type === 'success'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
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
            </AnimatePresence>

            {/* Header */}
            <motion.div variants={itemVariants}>
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                    <FileText className="w-8 h-8 text-lavender-500" />
                    Study Materials
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                    Upload PDFs and notes to use for quiz
                </p>
            </motion.div>

            {/* Upload Section */}
            <motion.div variants={itemVariants}>
                <Card>
                    <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                        <div className="flex-1">
                            <h3 className="font-semibold text-slate-800 dark:text-white mb-2">Upload Files</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Supports: PDF, TXT, MD files (max 100MB)
                            </p>
                        </div>

                        <div className="flex gap-3 items-center">
                            <select
                                value={selectedSubject}
                                onChange={(e) => setSelectedSubject(e.target.value)}
                                className="input-field w-40"
                            >
                                {DEFAULT_TAGS.map(tag => (
                                    <option key={tag} value={tag}>{tag}</option>
                                ))}
                            </select>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.txt,.md"
                                multiple
                                onChange={handleFileUpload}
                                className="hidden"
                            />

                            <Button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                icon={<Upload className="w-5 h-5" />}
                            >
                                {uploading ? 'Processing...' : 'Upload'}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* PASTE TEXT Section - Alternative for large PDFs */}
            <motion.div variants={itemVariants}>
                <Card className="border-2 border-dashed border-lavender-300">
                    <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-5 h-5 text-lavender-500" />
                        <h3 className="font-semibold text-slate-800 dark:text-white">
                            Paste Text (For large PDFs)
                        </h3>
                    </div>

                    {!pasteMode ? (
                        <button
                            onClick={() => setPasteMode(true)}
                            className="w-full p-4 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 hover:border-lavender-400 hover:text-lavender-600 transition-colors"
                        >
                            📋 Click here to paste text from any document
                        </button>
                    ) : (
                        <div className="space-y-3">
                            <input
                                type="text"
                                value={pasteName}
                                onChange={(e) => setPasteName(e.target.value)}
                                placeholder="Material name (e.g., Java Notes)"
                                className="input-field"
                            />
                            <textarea
                                value={pasteText}
                                onChange={(e) => setPasteText(e.target.value)}
                                placeholder="Paste your text content here... (Ctrl+V)"
                                className="input-field min-h-[200px] resize-y"
                            />
                            <div className="flex gap-3">
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        setPasteMode(false);
                                        setPasteText('');
                                        setPasteName('');
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={() => {
                                        if (pasteText.length < 50) {
                                            showNotification('error', 'Text too short. Minimum 50 characters.');
                                            return;
                                        }
                                        const material: StudyMaterial = {
                                            id: Date.now().toString(),
                                            name: pasteName || `Pasted Text ${new Date().toLocaleDateString()}`,
                                            subject: selectedSubject,
                                            content: pasteText,
                                            uploadedAt: new Date().toISOString(),
                                            wordCount: pasteText.split(/\s+/).length,
                                        };
                                        saveMaterials([...materials, material]);
                                        showNotification('success', `✅ "${material.name}" saved!`);
                                        setPasteMode(false);
                                        setPasteText('');
                                        setPasteName('');
                                    }}
                                    disabled={pasteText.length < 50}
                                >
                                    Save Material ({pasteText.split(/\s+/).length} words)
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            </motion.div>

            {/* Stats */}
            {materials.length > 0 && (
                <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <Card className="bg-pastel-lavender/30">
                        <p className="text-sm text-slate-500">Total Files</p>
                        <p className="text-2xl font-bold text-lavender-700">{materials.length}</p>
                    </Card>
                    <Card className="bg-pastel-mint/30">
                        <p className="text-sm text-slate-500">Total Words</p>
                        <p className="text-2xl font-bold text-green-700">{getTotalWordCount().toLocaleString()}</p>
                    </Card>
                    <Card className="bg-pastel-blue/30 col-span-2 md:col-span-1">
                        <p className="text-sm text-slate-500">Quiz Ready</p>
                        <p className="text-2xl font-bold text-blue-700 flex items-center gap-2">
                            <Brain className="w-6 h-6" /> Yes!
                        </p>
                    </Card>
                </motion.div>
            )}

            {/* Materials List */}
            {materials.length === 0 ? (
                <motion.div variants={itemVariants}>
                    <Card className="text-center py-16">
                        <div className="w-16 h-16 bg-pastel-lavender/30 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText className="w-8 h-8 text-lavender-500" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">
                            No materials uploaded
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
                            Upload your PDFs, notes, or text files. The content will be used to generate quiz questions!
                        </p>
                    </Card>
                </motion.div>
            ) : (
                <motion.div variants={itemVariants} className="space-y-3">
                    {materials.map(material => (
                        <Card key={material.id} className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-pastel-lavender/30 rounded-xl flex items-center justify-center">
                                <FileText className="w-6 h-6 text-lavender-600" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-slate-800 dark:text-white truncate">
                                    {material.name}
                                </p>
                                <div className="flex items-center gap-3 text-sm text-slate-500">
                                    <Badge variant="tag">{material.subject}</Badge>
                                    <span>{material.wordCount.toLocaleString()} words</span>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => setPreviewMaterial(material)}
                                    className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors"
                                >
                                    <Eye className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={() => deleteMaterial(material.id)}
                                    className="p-2 rounded-xl hover:bg-red-100 text-red-500 transition-colors"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </Card>
                    ))}
                </motion.div>
            )}

            {/* Preview Modal */}
            <AnimatePresence>
                {previewMaterial && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setPreviewMaterial(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-2xl max-h-[80vh] overflow-hidden"
                        >
                            <Card className="overflow-hidden">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold text-slate-800 dark:text-white">
                                        {previewMaterial.name}
                                    </h3>
                                    <button
                                        onClick={() => setPreviewMaterial(null)}
                                        className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="max-h-[60vh] overflow-y-auto bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
                                    <pre className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap font-sans">
                                        {previewMaterial.content.slice(0, 5000)}
                                        {previewMaterial.content.length > 5000 && '...\n\n[Content truncated]'}
                                    </pre>
                                </div>
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Materials;
