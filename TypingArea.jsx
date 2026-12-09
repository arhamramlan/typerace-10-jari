import React, { useState, useEffect, useRef } from 'react';

export default function TypingArea({
  words,
  isRacing,
  duration,
  timeLeft,
  onProgressUpdate,
  onNextKeyChange,
}) {
  const [wordIndex, setWordIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [correctWords, setCorrectWords] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const inputRef = useRef(null);

  // Reset state saat balapan baru dimulai
  useEffect(() => {
    if (isRacing) {
      setWordIndex(0);
      setCurrentInput('');
      setCorrectWords(0);
      setTotalKeystrokes(0);
      setCorrectKeystrokes(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isRacing]);

  // Kirim huruf berikutnya ke VirtualKeyboard
  useEffect(() => {
    if (!isRacing) {
      onNextKeyChange('');
      return;
    }
    const targetWord = words[wordIndex] || '';
    if (currentInput.length < targetWord.length) {
      onNextKeyChange(targetWord[currentInput.length]);
    } else {
      onNextKeyChange(' '); // Spasi untuk pindah ke kata berikutnya
    }
  }, [wordIndex, currentInput, words, isRacing, onNextKeyChange]);

  const calculateStats = (newCorrectWords, newTotalKeys, newCorrectKeys) => {
    const elapsedSeconds = Math.max(1, duration - timeLeft);
    const wpm = Math.round((newCorrectWords / elapsedSeconds) * 60);
    const accuracy =
      newTotalKeys > 0 ? Math.round((newCorrectKeys / newTotalKeys) * 100) : 100;
    return { wpm, accuracy };
  };

  const handleChange = (e) => {
    if (!isRacing) return;
    const val = e.target.value;
    const targetWord = words[wordIndex] || '';

    // Jika pengguna menekan spasi untuk menyelesaikan kata
    if (val.endsWith(' ')) {
      const typedWord = val.trim();
      if (!typedWord) return;

      const isWordCorrect = typedWord === targetWord;
      const updatedCorrectWords = isWordCorrect ? correctWords + 1 : correctWords;
      const updatedTotalKeys = totalKeystrokes + 1;
      const updatedCorrectKeys = isWordCorrect ? correctKeystrokes + 1 : correctKeystrokes;

      setCorrectWords(updatedCorrectWords);
      setTotalKeystrokes(updatedTotalKeys);
      setCorrectKeystrokes(updatedCorrectKeys);
      setWordIndex((prev) => prev + 1);
      setCurrentInput('');

      const { wpm, accuracy } = calculateStats(
        updatedCorrectWords,
        updatedTotalKeys,
        updatedCorrectKeys
      );
      onProgressUpdate({
        correctWords: updatedCorrectWords,
        wpm,
        accuracy,
      });
      return;
    }

    // Validasi per karakter saat mengetik
    if (val.length > currentInput.length) {
      const lastCharIndex = val.length - 1;
      const isCharCorrect = val[lastCharIndex] === targetWord[lastCharIndex];
      setTotalKeystrokes((prev) => prev + 1);
      if (isCharCorrect) {
        setCorrectKeystrokes((prev) => prev + 1);
      }
    }

    setCurrentInput(val);
  };

  // Tampilkan jendela 28 kata aktif agar paragraf otomatis bergulir tanpa memutus ritme
  const windowStart = Math.floor(wordIndex / 14) * 14;
  const visibleWords = words.slice(windowStart, windowStart + 28);

  return (
    <div
      onClick={() => isRacing && inputRef.current?.focus()}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6 shadow-xl cursor-text"
    >
      {/* Area Teks Target */}
      <div className="font-mono text-xl md:text-2xl leading-relaxed tracking-wide select-none mb-5 min-h-[110px]">
        {visibleWords.map((word, idx) => {
          const actualIndex = windowStart + idx;
          const isCompleted = actualIndex < wordIndex;
          const isCurrent = actualIndex === wordIndex;

          return (
            <span
              key={actualIndex}
              className={`inline-block mr-3 mb-2 px-1.5 py-0.5 rounded ${
                isCurrent
                  ? 'bg-slate-800 ring-1 ring-indigo-500/50'
                  : isCompleted
                  ? 'text-slate-500'
                  : 'text-slate-300'
              }`}
            >
              {word.split('').map((char, charIdx) => {
                let charColor = '';
                if (isCurrent && charIdx < currentInput.length) {
                  charColor =
                    currentInput[charIdx] === char
                      ? 'text-emerald-400'
                      : 'text-rose-400 bg-rose-500/20 rounded-sm';
                }
                return (
                  <span key={charIdx} className={charColor}>
                    {char}
                  </span>
                );
              })}
              {/* Tampilkan kelebihan huruf salah jika mengetik melebihi panjang kata */}
              {isCurrent && currentInput.length > word.length && (
                <span className="text-rose-400 bg-rose-500/20">
                  {currentInput.slice(word.length)}
                </span>
              )}
            </span>
          );
        })}
      </div>

      {/* Kotak Input */}
      <input
        ref={inputRef}
        type="text"
        disabled={!isRacing}
        value={currentInput}
        onChange={handleChange}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck="false"
        placeholder={
          isRacing
            ? 'Ketik kata yang disorot di atas lalu tekan SPASI...'
            : 'Menunggu balapan dimulai...'
        }
        className="w-full px-4 py-3.5 bg-slate-950 border border-slate-700 rounded-xl font-mono text-lg text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
      />
    </div>
  );
}
