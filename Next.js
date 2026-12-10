Ini kodenya, lengkap dengan empat skenario interaktif dan fitur suara agar anak bisa langsung berlatih.

```jsx
'use client';

import React, { useState, useEffect } from 'react';

const SCENARIOS = [
  {
    id: 1,
    category: 'Vocabulary: Forest Animal',
    bgClass: 'bg-emerald-800',
    cardClass: 'bg-emerald-950 border-emerald-500',
    hiddenVisual: '🌳 🌿 🌳',
    revealedVisual: '🐻',
    promptText: 'Look! Something is hiding in the bushes. Can you say "Bear"?',
    successText: 'Great job! It is a big brown bear!',
    hintWord: 'Bear',
    keywords: ['bear', 'beer', 'bare'],
  },
  {
    id: 2,
    category: 'Vocabulary: Jungle Friend',
    bgClass: 'bg-teal-800',
    cardClass: 'bg-teal-950 border-teal-500',
    hiddenVisual: '🍌 🌴 🍌',
    revealedVisual: '🐒',
    promptText: 'Who loves eating yellow bananas? Say "Monkey"!',
    successText: 'Awesome! The happy monkey is jumping!',
    hintWord: 'Monkey',
    keywords: ['monkey'],
  },
  {
    id: 3,
    category: 'Conversation: Greeting',
    bgClass: 'bg-sky-800',
    cardClass: 'bg-sky-950 border-sky-500',
    hiddenVisual: '👋 🤖',
    revealedVisual: '🤖💬',
    promptText: 'Hi friend! My name is Robo. What is your name? Say "My name is..." or "Hello!"',
    successText: 'Nice to meet you! Let us play together!',
    hintWord: 'Hello / My name is...',
    keywords: ['hello', 'hi', 'name', 'is', 'i am'],
  },
  {
    id: 4,
    category: 'Conversation: Feelings',
    bgClass: 'bg-indigo-800',
    cardClass: 'bg-indigo-950 border-indigo-500',
    hiddenVisual: '☀️ 🦁',
    revealedVisual: '🦁❤️',
    promptText: 'Leo the Lion asks: "How are you today?" Answer with "I am happy!" or "I am good!"',
    successText: 'Yay! I am glad you are feeling good today!',
    hintWord: 'I am happy / I am good',
    keywords: ['happy', 'good', 'great', 'fine', 'ok', 'okay'],
  },
];

export default function KidsEnglishApp() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [feedback, setFeedback] = useState(SCENARIOS[0].promptText);
  const [recognition, setRecognition] = useState(null);

  const currentScenario = SCENARIOS[currentIndex];

  const speakText = (text) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    setFeedback(SCENARIOS[currentIndex].promptText);
    setIsCompleted(false);
  }, [currentIndex]);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recog = new SpeechRecognition();
      recog.lang = 'en-US';
      recog.continuous = false;
      recog.interimResults = false;

      recog.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        setIsListening(false);

        const activeScenario = SCENARIOS[currentIndex];
        const isMatch = activeScenario.keywords.some((kw) => transcript.includes(kw));

        if (isMatch) {
          setIsCompleted(true);
          setFeedback(activeScenario.successText);
          speakText(activeScenario.successText);
        } else {
          const retryMsg = `I heard "${transcript}". Let's try saying "${activeScenario.hintWord}"!`;
          setFeedback(retryMsg);
          speakText(retryMsg);
        }
      };

      recog.onerror = () => {
        setIsListening(false);
        setFeedback('Could not hear clearly. Tap the mic and try again!');
      };

      recog.onend = () => {
        setIsListening(false);
      };

      setRecognition(recog);
    }
  }, [currentIndex]);

  const handleStartListening = () => {
    if (recognition) {
      try {
        setIsListening(true);
        setFeedback(`Listening... Say: "${currentScenario.hintWord}"`);
        recognition.start();
      } catch (e) {
        setIsListening(false);
      }
    } else {
      setFeedback('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
    }
  };

  const handleNext = () => {
    if (currentIndex < SCENARIOS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center min-h-screen ${currentScenario.bgClass} text-white p-6 font-sans transition-colors duration-500`}>
      <div className={`max-w-md w-full ${currentScenario.cardClass} rounded-3xl p-8 shadow-2xl text-center border-4`}>
        <div className="flex justify-between items-center text-xs uppercase tracking-wider text-white/70 mb-2">
          <span>{currentScenario.category}</span>
          <span>Stage {currentIndex + 1} / {SCENARIOS.length}</span>
        </div>

        <h1 className="text-2xl font-bold mb-4">English Adventure</h1>

        <div className="relative h-56 bg-black/30 rounded-2xl flex items-center justify-center overflow-hidden mb-6 border-2 border-white/10">
          {!isCompleted ? (
            <div className="text-6xl animate-pulse">{currentScenario.hiddenVisual}</div>
          ) : (
            <div className="text-7xl animate-bounce">{currentScenario.revealedVisual}</div>
          )}
        </div>

        <div className="mb-6 min-h-[4.5rem] flex flex-col items-center justify-center gap-2">
          <p className="text-lg font-medium leading-snug">{feedback}</p>
          <button
            onClick={() => speakText(feedback)}
            className="text-xs bg-white/15 hover:bg-white/25 px-3 py-1 rounded-full transition"
          >
            🔊 Listen Again
          </button>
        </div>

        {!isCompleted ? (
          <button
            onClick={handleStartListening}
            disabled={isListening}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
              isListening
                ? 'bg-amber-500 animate-pulse text-black'
                : 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg'
            }`}
          >
            {isListening ? '🎙️ Listening...' : `🎤 Speak: "${currentScenario.hintWord}"`}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="w-full py-4 rounded-xl font-bold text-lg bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg transition-all"
          >
            {currentIndex < SCENARIOS.length - 1 ? 'Next Stage ➡️' : 'Play Again 🔄'}
          </button>
        )}
      </div>
    </div>
  );
}

```