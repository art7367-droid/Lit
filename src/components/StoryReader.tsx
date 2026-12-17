import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, BookOpen } from 'lucide-react';
import { Story, StoryPage, AnimationType } from '../types';

interface StoryReaderProps {
  story: Story;
  onBack: () => void;
}

export default function StoryReader({ story, onBack }: StoryReaderProps) {
  const [currentPageId, setCurrentPageId] = useState<string | null>(
    story.pages.length > 0 ? story.pages[0].id : null
  );
  const [history, setHistory] = useState<string[]>([]);
  const [isEnded, setIsEnded] = useState(false);
  const [showText, setShowText] = useState(false);
  const [typedText, setTypedText] = useState('');

  const currentPage = story.pages.find(p => p.id === currentPageId);

  useEffect(() => {
    setShowText(false);
    setTypedText('');
    const timer = setTimeout(() => setShowText(true), 100);
    return () => clearTimeout(timer);
  }, [currentPageId]);

  useEffect(() => {
    if (showText && currentPage?.animation === 'typewriter') {
      let i = 0;
      const text = currentPage.content;
      setTypedText('');
      const interval = setInterval(() => {
        if (i < text.length) {
          setTypedText(text.slice(0, i + 1));
          i++;
        } else {
          clearInterval(interval);
        }
      }, 30);
      return () => clearInterval(interval);
    }
  }, [showText, currentPage]);

  const navigateTo = (pageId: string | null) => {
    if (pageId === null) {
      setIsEnded(true);
      return;
    }
    setHistory(prev => [...prev, currentPageId!]);
    setCurrentPageId(pageId);
    setIsEnded(false);
  };

  const goBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory(h => h.slice(0, -1));
      setCurrentPageId(prev);
      setIsEnded(false);
    }
  };

  const restart = () => {
    setHistory([]);
    setCurrentPageId(story.pages[0]?.id || null);
    setIsEnded(false);
  };

  if (!currentPage && !isEnded) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <BookOpen size={48} className="mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 text-xl">Эта история пуста</p>
          <button onClick={onBack} className="mt-4 text-purple-400 hover:text-purple-300">
            Назад
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <AnimatePresence mode="wait">
        {isEnded ? (
          <motion.div
            key="ending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900"
          >
            <div className="text-center px-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
                className="text-6xl mb-6"
              >
                ✨
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-4xl font-bold text-white mb-4"
              >
                Конец истории
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-gray-400 text-lg mb-8"
              >
                Вы прошли историю «{story.title}»
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex gap-4 justify-center"
              >
                <button
                  onClick={restart}
                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl transition-colors"
                >
                  <RotateCcw size={18} /> Начать заново
                </button>
                <button
                  onClick={onBack}
                  className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-xl transition-colors"
                >
                  <ArrowLeft size={18} /> В библиотеку
                </button>
              </motion.div>
            </div>
          </motion.div>
        ) : currentPage ? (
          <motion.div
            key={currentPage.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col"
            style={{ backgroundColor: currentPage.backgroundColor, color: currentPage.textColor }}
          >
            {/* Sparkle particles */}
            {currentPage.animation === 'sparkle' && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {Array.from({ length: 20 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                    initial={{ 
                      x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                      y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
                      opacity: 0
                    }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0, 1, 0],
                    }}
                    transition={{
                      duration: 2 + Math.random() * 2,
                      repeat: Infinity,
                      delay: Math.random() * 3,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between p-4 relative z-10">
              <button
                onClick={onBack}
                className="flex items-center gap-2 bg-black/30 hover:bg-black/50 text-white px-4 py-2 rounded-lg transition-colors backdrop-blur-sm"
              >
                <ArrowLeft size={16} /> Выход
              </button>
              <div className="flex gap-2">
                {history.length > 0 && (
                  <button
                    onClick={goBack}
                    className="flex items-center gap-2 bg-black/30 hover:bg-black/50 text-white px-4 py-2 rounded-lg transition-colors backdrop-blur-sm"
                  >
                    <ArrowLeft size={16} /> Назад
                  </button>
                )}
                <button
                  onClick={restart}
                  className="flex items-center gap-2 bg-black/30 hover:bg-black/50 text-white px-4 py-2 rounded-lg transition-colors backdrop-blur-sm"
                >
                  <RotateCcw size={16} /> Заново
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex items-center justify-center p-6 relative z-10">
              <motion.div
                className="max-w-2xl w-full"
                {...getPageAnimation(currentPage.animation)}
              >
                {/* Image */}
                {currentPage.imageUrl && showText && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="mb-6"
                  >
                    <img
                      src={currentPage.imageUrl}
                      alt=""
                      className="w-full max-h-[400px] object-cover rounded-2xl shadow-2xl"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </motion.div>
                )}

                {/* Title */}
                {showText && (
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-3xl md:text-4xl font-bold mb-6 text-center"
                  >
                    {currentPage.title}
                  </motion.h1>
                )}

                {/* Text */}
                {showText && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-lg md:text-xl leading-relaxed whitespace-pre-wrap mb-8 text-center"
                    style={{ opacity: 0.9 }}
                  >
                    {currentPage.animation === 'typewriter' ? typedText : currentPage.content}
                  </motion.p>
                )}

                {/* Choices */}
                {showText && currentPage.choices.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="space-y-3"
                  >
                    {currentPage.choices.map((choice, idx) => (
                      <motion.button
                        key={choice.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 + idx * 0.15 }}
                        whileHover={{ scale: 1.02, x: 10 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => navigateTo(choice.nextPageId)}
                        className="w-full text-left px-6 py-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 transition-all duration-300"
                      >
                        <span className="mr-3 opacity-60">→</span>
                        {choice.text}
                      </motion.button>
                    ))}
                  </motion.div>
                )}

                {/* End button if no choices */}
                {showText && currentPage.choices.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="text-center"
                  >
                    <button
                      onClick={() => navigateTo(null)}
                      className="px-8 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 transition-all duration-300"
                    >
                      Завершить историю ✨
                    </button>
                  </motion.div>
                )}
              </motion.div>
            </div>

            {/* Page indicator */}
            <div className="text-center pb-4 relative z-10">
              <span className="text-sm opacity-50">
                Страница {history.length + 1}
              </span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function getPageAnimation(animation: AnimationType) {
  switch (animation) {
    case 'fadeIn':
      return { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.8 } };
    case 'slideUp':
      return { initial: { opacity: 0, y: 80 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } };
    case 'slideLeft':
      return { initial: { opacity: 0, x: 150 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.6 } };
    case 'slideRight':
      return { initial: { opacity: 0, x: -150 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.6 } };
    case 'zoomIn':
      return { initial: { opacity: 0, scale: 0.7 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.5 } };
    case 'bounce':
      return { initial: { opacity: 0, y: -100 }, animate: { opacity: 1, y: 0 }, transition: { type: 'spring', bounce: 0.5, duration: 0.8 } };
    case 'float':
      return { animate: { y: [0, -15, 0] }, transition: { repeat: Infinity, duration: 4, ease: 'easeInOut' } };
    case 'pulse':
      return { animate: { scale: [1, 1.01, 1] }, transition: { repeat: Infinity, duration: 3 } };
    case 'rotate':
      return { initial: { opacity: 0, rotate: -5 }, animate: { opacity: 1, rotate: 0 }, transition: { duration: 0.6 } };
    case 'sparkle':
      return { initial: { opacity: 0, filter: 'blur(8px)' }, animate: { opacity: 1, filter: 'blur(0px)' }, transition: { duration: 0.8 } };
    case 'typewriter':
      return { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } };
    default:
      return {};
  }
}
