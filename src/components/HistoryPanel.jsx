import { useState, useEffect } from 'react';
import './HistoryPanel.css';

export default function HistoryPanel({ onLoad }) {
    const [history, setHistory] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = () => {
        try {
            const stored = JSON.parse(localStorage.getItem('promptHistory') || '[]');
            setHistory(stored);
        } catch {
            setHistory([]);
        }
    };

    const handleDelete = (index) => {
        const updated = history.filter((_, i) => i !== index);
        localStorage.setItem('promptHistory', JSON.stringify(updated));
        setHistory(updated);
    };

    const handleClearAll = () => {
        localStorage.removeItem('promptHistory');
        setHistory([]);
    };

    if (history.length === 0) return null;

    return (
        <div className="history-panel">
            <button
                className="history-toggle"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                id="history-toggle"
            >
                <span className="history-toggle-icon">🕑</span>
                <span>History ({history.length})</span>
                <span className={`chevron ${isOpen ? 'chevron-open' : ''}`}>›</span>
            </button>

            {isOpen && (
                <div className="history-list animate-fade-in">
                    <div className="history-header">
                        <span className="history-label">Recent Prompts</span>
                        <button className="history-clear" onClick={handleClearAll}>Clear All</button>
                    </div>
                    {history.map((item, i) => (
                        <div key={i} className="history-item">
                            <button className="history-load" onClick={() => onLoad(item)}>
                                <span className="history-domain">{item.domain}</span>
                                <span className="history-idea">{item.idea.slice(0, 80)}{item.idea.length > 80 ? '…' : ''}</span>
                                <span className="history-time">{new Date(item.timestamp).toLocaleDateString()}</span>
                            </button>
                            <button className="history-delete" onClick={() => handleDelete(i)} aria-label="Delete">×</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
