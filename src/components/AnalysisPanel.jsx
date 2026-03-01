import './AnalysisPanel.css';

export default function AnalysisPanel({ analysis }) {
    if (!analysis) return null;

    const items = [
        { icon: '🎭', label: 'Expert Role', value: analysis.role.replace(/^Act as (a |an )?/i, '') },
        { icon: '🎯', label: 'Objective', value: analysis.objective },
        { icon: '🏷️', label: 'Domain', value: analysis.domain.charAt(0).toUpperCase() + analysis.domain.slice(1) },
        { icon: '📐', label: 'Depth', value: analysis.depth.charAt(0).toUpperCase() + analysis.depth.slice(1) },
        { icon: '📊', label: 'Input Stats', value: `${analysis.wordCount} words · ${analysis.sentenceCount} sentences` },
    ];

    return (
        <div className="analysis-panel glass-card animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="panel-header">
                <div className="panel-title">
                    <span className="panel-icon">🔍</span>
                    <h2>Analysis</h2>
                </div>
                <span className="analysis-badge">Auto-detected</span>
            </div>

            <div className="analysis-grid">
                {items.map((item, i) => (
                    <div key={i} className="analysis-item" style={{ animationDelay: `${0.15 + i * 0.05}s` }}>
                        <span className="analysis-icon">{item.icon}</span>
                        <div className="analysis-content">
                            <span className="analysis-label">{item.label}</span>
                            <span className="analysis-value">{item.value}</span>
                        </div>
                    </div>
                ))}
            </div>

            {analysis.keywords.length > 0 && (
                <div className="keywords-section">
                    <span className="analysis-label">🔑 Keywords</span>
                    <div className="keywords-list">
                        {analysis.keywords.map((kw, i) => (
                            <span key={i} className="keyword-tag">{kw}</span>
                        ))}
                    </div>
                </div>
            )}

            <div className="context-section">
                <span className="analysis-label">📋 Required Context</span>
                <ul className="context-list">
                    {analysis.contextItems.map((ctx, i) => (
                        <li key={i}>{ctx}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
