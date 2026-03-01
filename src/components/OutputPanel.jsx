import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './OutputPanel.css';

const TABS = [
    { id: 'refined', label: 'Refined Prompt', icon: '📝' },
    { id: 'enhanced', label: 'Enhanced Prompt', icon: '🚀' },
    { id: 'explanation', label: 'Why It Works', icon: '💡' },
    { id: 'suggestions', label: 'Improve Further', icon: '🔧' },
];

export default function OutputPanel({
    refinedPrompt,
    enhancedPrompt,
    explanation,
    suggestions,
    onCopy,
    onExport,
}) {
    const [activeTab, setActiveTab] = useState('refined');

    if (!refinedPrompt) return null;

    const renderContent = () => {
        switch (activeTab) {
            case 'refined':
                return (
                    <div className="prompt-output">
                        <div className="prompt-text prompt-markdown">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{refinedPrompt}</ReactMarkdown>
                        </div>
                        <div className="output-actions">
                            <button className="action-btn copy-btn" onClick={() => onCopy(refinedPrompt)}>
                                <span>📋</span> Copy
                            </button>
                            <button className="action-btn export-btn" onClick={() => onExport(refinedPrompt, 'refined-prompt')}>
                                <span>💾</span> Export .md
                            </button>
                        </div>
                    </div>
                );
            case 'enhanced':
                return (
                    <div className="prompt-output animate-fade-in">
                        <div className="prompt-text prompt-markdown">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{enhancedPrompt}</ReactMarkdown>
                        </div>
                        <div className="output-actions">
                            <button className="action-btn copy-btn" onClick={() => onCopy(enhancedPrompt)}>
                                <span>📋</span> Copy
                            </button>
                            <button className="action-btn export-btn" onClick={() => onExport(enhancedPrompt, 'enhanced-prompt')}>
                                <span>💾</span> Export .md
                            </button>
                        </div>
                    </div>
                );
            case 'explanation':
                return (
                    <div className="explanation-output">
                        {explanation.split('\n').map((line, i) => {
                            if (line.startsWith('###')) {
                                return <h3 key={i} className="explain-heading">{line.replace(/^###\s*/, '')}</h3>;
                            }
                            if (line.startsWith('**') && line.endsWith('**')) {
                                return <p key={i} className="explain-bold">{line.replace(/\*\*/g, '')}</p>;
                            }
                            if (line.trim() === '') return <br key={i} />;
                            return <p key={i} className="explain-text">{line.replace(/\*([^*]+)\*/g, '$1')}</p>;
                        })}
                    </div>
                );
            case 'suggestions':
                return (
                    <div className="suggestions-output">
                        {suggestions.map((s, i) => (
                            <div key={i} className="suggestion-card" style={{ animationDelay: `${i * 0.08}s` }}>
                                <span className="suggestion-icon">{s.icon}</span>
                                <div className="suggestion-content">
                                    <h4 className="suggestion-title">{s.title}</h4>
                                    <p className="suggestion-text">{s.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="output-panel glass-card animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="panel-header">
                <div className="panel-title">
                    <span className="panel-icon">🎯</span>
                    <h2>Generated Prompts</h2>
                </div>
            </div>

            <div className="tabs-bar">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        className={`tab-btn ${activeTab === tab.id ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                        id={`tab-${tab.id}`}
                    >
                        <span className="tab-icon">{tab.icon}</span>
                        <span className="tab-label">{tab.label}</span>
                    </button>
                ))}
            </div>

            <div className="tab-content">
                {renderContent()}
            </div>
        </div>
    );
}
