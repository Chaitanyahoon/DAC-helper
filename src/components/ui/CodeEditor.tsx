import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { motion } from 'framer-motion';
import { LANGUAGE_OPTIONS } from '../../types';

interface CodeEditorProps {
    value: string;
    onChange: (value: string) => void;
    language: string;
    onLanguageChange?: (language: string) => void;
    placeholder?: string;
    readOnly?: boolean;
    minHeight?: string;
}

const CodeEditor = ({
    value,
    onChange,
    language,
    onLanguageChange,
    placeholder = '// Write your solution here...',
    readOnly = false,
    minHeight = '200px',
}: CodeEditorProps) => {
    const getLanguageExtension = (lang: string) => {
        switch (lang) {
            case 'python':
                return python();
            case 'javascript':
            case 'typescript':
            default:
                return javascript({ jsx: true, typescript: lang === 'typescript' });
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl overflow-hidden border border-slate-200/50 dark:border-slate-700/50"
        >
            {/* Language Selector */}
            {onLanguageChange && (
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 border-b border-slate-200/50 dark:border-slate-700/50">
                    <select
                        value={language}
                        onChange={(e) => onLanguageChange(e.target.value)}
                        className="bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1 rounded-lg text-sm border border-slate-200/50 dark:border-slate-600/50 focus:outline-none focus:ring-2 focus:ring-lavender-400/50"
                    >
                        {LANGUAGE_OPTIONS.map(lang => (
                            <option key={lang} value={lang}>
                                {lang.charAt(0).toUpperCase() + lang.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Code Editor */}
            <CodeMirror
                value={value}
                onChange={onChange}
                extensions={[getLanguageExtension(language)]}
                placeholder={placeholder}
                readOnly={readOnly}
                theme="dark"
                style={{ minHeight }}
                basicSetup={{
                    lineNumbers: true,
                    highlightActiveLineGutter: true,
                    highlightActiveLine: true,
                    foldGutter: true,
                }}
            />
        </motion.div>
    );
};

export default CodeEditor;
