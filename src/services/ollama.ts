// Ollama - MCQ Generation with JSON repair
// Handles common AI output formatting issues

interface MCQuestion {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
}

const OLLAMA_URL = 'http://localhost:11434/api/generate';

export const isOllamaRunning = async (): Promise<boolean> => {
    try {
        const response = await fetch('http://localhost:11434/api/tags', { method: 'GET' });
        return response.ok;
    } catch {
        return false;
    }
};

export const getBestModel = async (): Promise<string> => {
    try {
        const response = await fetch('http://localhost:11434/api/tags');
        const data = await response.json();
        const models = data.models?.map((m: any) => m.name) || [];
        const priority = ['phi3', 'qwen2', 'llama3', 'mistral', 'tinyllama'];
        for (const p of priority) {
            const found = models.find((m: string) => m.toLowerCase().includes(p));
            if (found) return found;
        }
        return models[0] || 'phi3';
    } catch {
        return 'phi3';
    }
};

// Repair common JSON issues from AI output
const repairJSON = (text: string): string => {
    let fixed = text;
    // Fix D] to D)
    fixed = fixed.replace(/"([A-D])\]/g, '"$1)');
    // Fix missing quotes
    fixed = fixed.replace(/([A-D]\))\s*([^"[\],{}]+)(?=["}\]])/g, '$1 $2');
    // Fix explanine typo
    fixed = fixed.replace(/"explanine"/g, '"explanation"');
    // Remove trailing commas before ]
    fixed = fixed.replace(/,\s*\]/g, ']');
    // Remove incomplete last object
    const lastComplete = fixed.lastIndexOf('}');
    const lastBracket = fixed.lastIndexOf(']');
    if (lastBracket > lastComplete) {
        // Find the last complete object
        let depth = 0;
        let goodEnd = -1;
        for (let i = 0; i < fixed.length; i++) {
            if (fixed[i] === '{') depth++;
            if (fixed[i] === '}') {
                depth--;
                if (depth === 0) goodEnd = i;
            }
        }
        if (goodEnd > 0) {
            fixed = fixed.slice(0, goodEnd + 1) + ']';
        }
    }
    return fixed;
};

export const generateMCQQuestions = async (
    content: string,
    subject: string,
    count: number = 5,
    onProgress?: (percent: number, status: string) => void
): Promise<MCQuestion[]> => {
    onProgress?.(10, 'Connecting to Ollama...');

    if (!(await isOllamaRunning())) {
        onProgress?.(0, '❌ Start Ollama: ollama serve');
        return [];
    }

    const model = await getBestModel();
    onProgress?.(15, `Using ${model}...`);

    const prompt = `Generate ${count} MCQ questions about ${subject}. Study material:
"${content.slice(0, 1000)}"

Return a JSON array only:
[{"question":"What is X?","options":["A) opt1","B) opt2","C) opt3","D) opt4"],"correctAnswer":"A) opt1","explanation":"why"}]

JSON:`;

    try {
        onProgress?.(25, 'Generating...');

        const response = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                prompt,
                stream: false,
                options: { temperature: 0.3, num_predict: count * 300 } // 300 tokens per question
            }),
        });

        if (!response.ok) return [];

        const data = await response.json();
        let text = data.response || '';

        onProgress?.(75, 'Parsing...');

        // Find JSON array
        const startIdx = text.indexOf('[');
        let endIdx = text.lastIndexOf(']');

        if (startIdx === -1) {
            onProgress?.(0, '❌ No JSON found');
            return [];
        }

        // If no closing bracket, add it
        if (endIdx <= startIdx) {
            text = text + ']';
            endIdx = text.length - 1;
        }

        let jsonStr = text.slice(startIdx, endIdx + 1);

        // Repair common issues
        jsonStr = repairJSON(jsonStr);
        console.log('Repaired JSON:', jsonStr.slice(0, 300));

        try {
            const parsed = JSON.parse(jsonStr);
            const valid = parsed.filter((q: any) =>
                q.question && Array.isArray(q.options) && q.options.length >= 4 && q.correctAnswer
            ).map((q: any) => ({
                question: q.question,
                options: q.options.map((o: string) => o.replace(/^([A-D])\]/, '$1)')), // Fix brackets in options too
                correctAnswer: q.correctAnswer.replace(/^([A-D])\]/, '$1)'),
                explanation: q.explanation || 'Correct answer based on study material.'
            }));

            console.log('Valid questions:', valid.length);

            if (valid.length === 0) {
                onProgress?.(0, '❌ No valid questions');
                return [];
            }

            onProgress?.(100, `✅ ${valid.length} questions ready!`);
            return valid;
        } catch (e) {
            console.error('Parse failed:', e);
            onProgress?.(0, '❌ JSON error, try again');
            return [];
        }
    } catch (e) {
        console.error('Error:', e);
        return [];
    }
};

export const generateQuestionsWithOllama = generateMCQQuestions;
export default { isRunning: isOllamaRunning, generateMCQ: generateMCQQuestions, getBestModel };
