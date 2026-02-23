import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Key, Search, Sparkles, BookCheck, TrendingUp, Quote, AlertCircle } from 'lucide-react';

interface BookResult {
    summary: string;
    explanation: string;
    reasons: string[];
    recommendations: string[];
    hook: string;
}

export default function App() {
    const [apiKey, setApiKey] = useState<string>('');
    const [bookTitle, setBookTitle] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<BookResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showApiKeyInput, setShowApiKeyInput] = useState(true);

    // Clear API Key on refresh (session memory only)
    useEffect(() => {
        const handleBeforeUnload = () => {
            setApiKey('');
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    const handleGenerate = async () => {
        if (!apiKey) {
            setError('Gemini API Key가 필요합니다.');
            setShowApiKeyInput(true);
            return;
        }
        if (!bookTitle) {
            setError('책 제목을 입력해주세요.');
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ apiKey, bookTitle }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || '생성 실패');

            // Parsing the result (A bit of extraction logic might be needed based on prompt format)
            // For simplicity, we'll assume the AI follows the structure well, and we'll display the raw text if parsing fails
            // In a real app, we'd use structured output, but for now let's parse the markdown-ish result
            parseResult(data.result);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const parseResult = (text: string) => {
        // Basic parser for the prompt structure
        const lines = text.split('\n');
        let summary = '';
        let explanation = '';
        const reasons: string[] = [];
        const recommendations: string[] = [];
        let hook = '';

        let currentSection = '';

        lines.forEach(line => {
            if (line.includes('요약')) currentSection = 'summary';
            else if (line.includes('흥미') || line.includes('설명')) currentSection = 'explanation';
            else if (line.includes('이유')) currentSection = 'reasons';
            else if (line.includes('비슷한') || line.includes('추천')) currentSection = 'recommendations';
            else if (line.includes('Hook') || line.includes('문구')) currentSection = 'hook';
            else if (line.trim()) {
                if (currentSection === 'summary') summary += line + ' ';
                else if (currentSection === 'explanation') explanation += line + ' ';
                else if (currentSection === 'reasons' && (line.match(/^\d\./) || line.startsWith('-'))) reasons.push(line.replace(/^\d\.\s*|-\s*/, '').trim());
                else if (currentSection === 'recommendations' && (line.match(/^\d\./) || line.startsWith('-'))) recommendations.push(line.replace(/^\d\.\s*|-\s*/, '').trim());
                else if (currentSection === 'hook') hook += line + '\n';
            }
        });

        setResult({
            summary: summary.trim() || '요약을 생성하지 못했습니다.',
            explanation: explanation.trim() || '설명을 생성하지 못했습니다.',
            reasons: reasons.slice(0, 3),
            recommendations: recommendations.slice(0, 3),
            hook: hook.trim() || 'Hook 문구를 생성하지 못했습니다.'
        });
    };

    return (
        <div className="min-h-screen w-full flex flex-col items-center py-12 px-4 selection:bg-primary-500/30">
            {/* Background Orbs */}
            <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
            </div>

            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
            >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-4">
                    <BookOpen size={16} />
                    <span>Middle & High School Reading Motivation</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
                    <span className="gradient-text">책을 읽는 즐거움,</span><br />
                    <span>AI가 찾아드릴게요</span>
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                    읽고 싶은 책의 제목만 입력하세요. 중고등학생의 눈높이에서 책의 매력을 100% 전달하는 완벽한 가이드를 만들어드립니다.
                </p>
            </motion.header>

            <main className="w-full max-w-4xl space-y-8">
                {/* API Key Section */}
                <AnimatePresence>
                    {showApiKeyInput && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="glass rounded-3xl p-6 md:p-8 overflow-hidden"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                                    <Key size={20} />
                                </div>
                                <h3 className="text-xl font-semibold">Gemini API Key 설정</h3>
                            </div>
                            <div className="flex flex-col md:flex-row gap-4">
                                <input
                                    type="password"
                                    placeholder="API Key를 입력하세요 (저장되지 않습니다)"
                                    className="flex-1 bg-slate-900/50 border border-slate-700 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                />
                                <button
                                    onClick={() => apiKey && setShowApiKeyInput(false)}
                                    className="bg-primary-600 hover:bg-primary-500 text-white font-semibold px-8 py-4 rounded-2xl transition disabled:opacity-50"
                                    disabled={!apiKey}
                                >
                                    설정 완료
                                </button>
                            </div>
                            <p className="mt-4 text-sm text-slate-500 flex items-center gap-2">
                                <AlertCircle size={14} />
                                API Key는 세션 메모리에만 유지되며 새로고침 시 초기화됩니다.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Search Section */}
                {!showApiKeyInput && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center gap-6"
                    >
                        <div className="w-full flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                                <input
                                    type="text"
                                    placeholder="추천받고 싶은 책 제목을 입력하세요 (예: 데미안, 연금술사)"
                                    className="w-full bg-slate-900 border border-slate-700 rounded-3xl pl-14 pr-6 py-5 text-xl focus:outline-none focus:ring-2 focus:ring-primary-500 transition glass"
                                    value={bookTitle}
                                    onChange={(e) => setBookTitle(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                                />
                            </div>
                            <button
                                onClick={handleGenerate}
                                disabled={loading}
                                className="bg-white text-slate-950 font-bold px-10 py-5 rounded-3xl hover:bg-slate-200 transition disabled:opacity-50 flex items-center justify-center gap-2 text-xl"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-4 border-slate-400 border-t-slate-950 rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Sparkles size={24} />
                                        동기 유발하기
                                    </>
                                )}
                            </button>
                        </div>

                        <button
                            onClick={() => setShowApiKeyInput(true)}
                            className="text-slate-500 hover:text-slate-300 transition text-sm flex items-center gap-1"
                        >
                            <Key size={14} />
                            API Key 변경하기
                        </button>
                    </motion.div>
                )}

                {/* Error Message */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-2xl flex items-center gap-3"
                        >
                            <AlertCircle size={20} />
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Results Section */}
                <AnimatePresence>
                    {result && (
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-8 pb-20"
                        >
                            {/* Hook Card */}
                            <div className="glass rounded-[40px] p-8 md:p-12 border-primary-500/30 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 text-primary-500/20 rotate-12">
                                    <Quote size={120} />
                                </div>
                                <div className="relative z-10">
                                    <span className="text-primary-400 font-bold tracking-widest uppercase text-sm mb-4 block">The Hook</span>
                                    <h3 className="text-2xl md:text-3xl font-bold leading-relaxed whitespace-pre-wrap">
                                        "{result.hook}"
                                    </h3>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-8">
                                {/* Summary & Explanation */}
                                <div className="space-y-8">
                                    <div className="glass rounded-3xl p-8">
                                        <div className="flex items-center gap-3 mb-4 text-indigo-400">
                                            <BookCheck size={24} />
                                            <h4 className="text-xl font-bold">책 요약</h4>
                                        </div>
                                        <p className="text-slate-300 leading-relaxed italic border-l-4 border-indigo-500/30 pl-4 py-1">
                                            {result.summary}
                                        </p>
                                    </div>

                                    <div className="glass rounded-3xl p-8">
                                        <div className="flex items-center gap-3 mb-4 text-emerald-400">
                                            <Sparkles size={24} />
                                            <h4 className="text-xl font-bold">왜 흥미로울까?</h4>
                                        </div>
                                        <p className="text-slate-300 leading-relaxed">
                                            {result.explanation}
                                        </p>
                                    </div>
                                </div>

                                {/* Reasons & Recommendations */}
                                <div className="space-y-8">
                                    <div className="glass rounded-3xl p-8">
                                        <div className="flex items-center gap-3 mb-6 text-primary-400">
                                            <TrendingUp size={24} />
                                            <h4 className="text-xl font-bold">읽어야 하는 3가지 이유</h4>
                                        </div>
                                        <div className="space-y-4">
                                            {result.reasons.map((reason, i) => (
                                                <div key={i} className="flex gap-4">
                                                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center font-bold">
                                                        {i + 1}
                                                    </span>
                                                    <p className="text-slate-300 pt-1">{reason}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="glass rounded-3xl p-8 bg-gradient-to-br from-primary-500/5 to-transparent">
                                        <div className="flex items-center gap-3 mb-6 text-slate-200">
                                            <BookOpen size={24} />
                                            <h4 className="text-xl font-bold">비슷한 책 추천</h4>
                                        </div>
                                        <div className="space-y-3">
                                            {result.recommendations.map((book, i) => (
                                                <div key={i} className="bg-slate-900/40 p-3 rounded-xl border border-slate-800 text-slate-300 hover:border-primary-500/30 transition cursor-default">
                                                    {book}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            <footer className="mt-auto pt-12 text-slate-600 text-sm">
                © 2026 Book Motivation AI. Powered by Gemini.
            </footer>
        </div>
    );
}
