import { useState } from 'react';
import { PRESETS } from '../engine/promptEngine';
import VoiceInput from './VoiceInput';
import './InputPanel.css';

const DOMAINS = [
    { key: 'technical', label: 'Technical', icon: '⚙️' },
    { key: 'business', label: 'Business', icon: '📊' },
    { key: 'creative', label: 'Creative', icon: '🎨' },
    { key: 'ai', label: 'AI / ML', icon: '🤖' },
    { key: 'general', label: 'General', icon: '🌐' },
];

const DEPTHS = [
    { key: 'beginner', label: 'Beginner', desc: 'Simple, step-by-step' },
    { key: 'intermediate', label: 'Intermediate', desc: 'Professional level' },
    { key: 'advanced', label: 'Advanced', desc: 'Expert, nuanced' },
];

export default function InputPanel({ onGenerate, isGenerating }) {
    const [idea, setIdea] = useState('');
    const [domain, setDomain] = useState('general');
    const [depth, setDepth] = useState('intermediate');

    const [showPresets, setShowPresets] = useState(false);
    const [presetFilter, setPresetFilter] = useState('all');

    const wordCount = idea.trim() ? idea.trim().split(/\s+/).length : 0;
    const charCount = idea.length;

    const handleSubmit = () => {
        if (!idea.trim() || isGenerating) return;
        onGenerate(idea, domain, depth);
    };

    const handlePresetSelect = (preset) => {
        setIdea(preset.idea);
        setDomain(preset.domain);
        setDepth(preset.depth);
        setShowPresets(false);
    };

    const handleVoice = (transcript) => {
        setIdea((prev) => (prev ? prev + ' ' + transcript : transcript));
    };

    const filteredPresets = presetFilter === 'all'
        ? PRESETS
        : PRESETS.filter((p) => p.domain === presetFilter);

    const domainColors = {
        technical: '#a855f7', business: '#06b6d4', creative: '#f59e0b',
        ai: '#10b981', general: '#6366f1',
    };

    return (
        <div className="input-panel glass-card animate-fade-in-up">
            <div className="input-header">
                <h2 className="input-title">✨ Your Idea</h2>
                <div className="input-actions">
                    <button
                        className={`preset-toggle ${showPresets ? 'active' : ''}`}
                        onClick={() => setShowPresets(!showPresets)}
                    >
                        📚 Presets{showPresets ? '' : ` (${PRESETS.length})`}
                    </button>
                </div>
            </div>

            {/* Preset Library */}
            {showPresets && (
                <div className="preset-library animate-fade-in">
                    <div className="preset-filters">
                        {['all', ...DOMAINS.map((d) => d.key)].map((f) => (
                            <button
                                key={f}
                                className={`preset-filter-btn ${presetFilter === f ? 'active' : ''}`}
                                onClick={() => setPresetFilter(f)}
                            >
                                {f === 'all' ? 'All' : DOMAINS.find((d) => d.key === f)?.label}
                            </button>
                        ))}
                    </div>
                    <div className="preset-grid">
                        {filteredPresets.map((preset, i) => (
                            <button key={i} className="preset-card" onClick={() => handlePresetSelect(preset)}>
                                <span className="preset-category" style={{ color: domainColors[preset.domain] }}>
                                    {preset.category}
                                </span>
                                <span className="preset-name">{preset.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Textarea with Voice */}
            <div className="textarea-wrapper">
                <textarea
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="Describe your idea in natural language... e.g. 'Build a REST API for an e-commerce platform with user authentication and payment processing'"
                    rows={5}
                    onKeyDown={(e) => { if (e.key === 'Enter' && e.metaKey) handleSubmit(); }}
                />
                <VoiceInput onTranscript={handleVoice} />
            </div>
            <div className="textarea-meta">
                <span>{charCount} chars · {wordCount} words</span>
                <span className="meta-hint">⌘ + Enter to generate</span>
            </div>



            {/* Domain */}
            <div className="section-label">DOMAIN</div>
            <div className="chip-row">
                {DOMAINS.map((d) => (
                    <button
                        key={d.key}
                        className={`chip ${domain === d.key ? 'chip-active' : ''}`}
                        onClick={() => setDomain(d.key)}
                    >
                        <span>{d.icon}</span> {d.label}
                    </button>
                ))}
            </div>

            {/* Depth */}
            <div className="section-label">DEPTH</div>
            <div className="depth-row">
                {DEPTHS.map((d) => (
                    <button
                        key={d.key}
                        className={`depth-card ${depth === d.key ? 'depth-active' : ''}`}
                        onClick={() => setDepth(d.key)}
                    >
                        <span className="depth-label">{d.label}</span>
                        <span className="depth-desc">{d.desc}</span>
                    </button>
                ))}
            </div>

            {/* Generate */}
            <button
                className="generate-btn"
                onClick={handleSubmit}
                disabled={!idea.trim() || isGenerating}
            >
                {isGenerating ? (
                    <><span className="spinner" /> Generating…</>
                ) : (
                    <><span>⚡</span> Generate Prompt</>
                )}
            </button>
        </div>
    );
}
