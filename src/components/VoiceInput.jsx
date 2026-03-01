import { useState, useRef } from 'react';
import './VoiceInput.css';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function VoiceInput({ onTranscript }) {
    const [isListening, setIsListening] = useState(false);
    const [supported] = useState(!!SpeechRecognition);
    const recognitionRef = useRef(null);

    const startListening = () => {
        if (!supported) return;

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);

        recognition.onresult = (event) => {
            const text = event.results[0][0].transcript;
            onTranscript(text);
        };

        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognition.start();
    };

    const stopListening = () => {
        setIsListening(false);
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };



    if (!supported) return null;

    return (
        <div className="voice-input-container">
            {isListening ? (
                <button
                    type="button"
                    className="voice-btn voice-listening-stop"
                    onClick={stopListening}
                    title="Stop Listening"
                >
                    <span className="voice-pulse-indicator"></span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <rect x="6" y="6" width="12" height="12" />
                    </svg>
                    <span>Stop Listening</span>
                </button>
            ) : (
                <button
                    type="button"
                    className="voice-btn"
                    onClick={startListening}
                    title="Start Voice Input"
                    aria-label="Start Voice Input"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        <line x1="12" y1="19" x2="12" y2="23" />
                        <line x1="8" y1="23" x2="16" y2="23" />
                    </svg>
                </button>
            )}
        </div>
    );
}
