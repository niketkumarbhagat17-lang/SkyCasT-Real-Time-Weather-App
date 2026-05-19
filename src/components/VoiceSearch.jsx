import { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import './VoiceSearch.css';

function VoiceSearch({ onCityDetected }) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Voice search not supported in this browser');
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    setIsListening(true);
    setError('');
    
    recognition.onresult = (event) => {
      const city = event.results[0][0].transcript;
      console.log('Voice recognized:', city);
      onCityDetected(city);
      setIsListening(false);
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError('Could not recognize. Please try again.');
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognition.start();
  };

  return (
    <div className="voice-search">
      <button 
        onClick={startListening} 
        className={`voice-btn ${isListening ? 'listening' : ''}`}
        title="Search by voice"
      >
        {isListening ? <MicOff size={20} /> : <Mic size={20} />}
      </button>
      {isListening && <span className="listening-text">Listening...</span>}
      {error && <span className="voice-error">{error}</span>}
    </div>
  );
}

export default VoiceSearch;