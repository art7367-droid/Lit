import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, BookOpen, Edit3, Play, Trash2, Library, Sparkles, Download, Upload } from 'lucide-react';
import { Story } from './types';
import { v4 as uuidv4 } from 'uuid';
import StoryEditor from './components/StoryEditor';
import StoryReader from './components/StoryReader';

type View = 'library' | 'editor' | 'reader';

const DEMO_STORY: Story = {
  id: 'demo-1',
  title: 'Тайна старого замка',
  description: 'Интерактивная история о приключениях в загадочном замке. Ваши решения определяют судьбу героя!',
  coverImage: 'https://image.qwenlm.ai/generated-images/d298e40b-67fd-4790-9dfe-02b88ea1ee48/_result.png',
  createdAt: Date.now(),
  pages: [
    {
      id: 'page-1',
      title: 'Глава 1: Прибытие',
      content: 'Вы стоите перед старым замком, окутанным туманом. Ворота скрипят на ветру. Луна освещает каменные стены, покрытые мхом. Куда вы пойдёте?',
      imageUrl: '',
      animation: 'fadeIn',
      backgroundColor: '#1a1a2e',
      textColor: '#e0e0ff',
      choices: [
        { id: 'c1', text: 'Войти через главные ворота', nextPageId: 'page-2' },
        { id: 'c2', text: 'Обойти замок и найти чёрный ход', nextPageId: 'page-3' },
      ],
    },
    {
      id: 'page-2',
      title: 'Глава 2: Главный зал',
      content: 'Вы входите в огромный зал. На стенах висят старые портреты, чьи глаза словно следят за вами. В центре стоит стол с картой и ключом. Что вы возьмёте?',
      imageUrl: '',
      animation: 'slideUp',
      backgroundColor: '#16213e',
      textColor: '#ffd700',
      choices: [
        { id: 'c3', text: 'Взять карту', nextPageId: 'page-4' },
        { id: 'c4', text: 'Взять ключ', nextPageId: 'page-5' },
      ],
    },
    {
      id: 'page-3',
      title: 'Глава 2: Тайный сад',
      content: 'За замком вы находите заброшенный сад. Среди сорняков блестит что-то золотое. Это старая шкатулка с надписью на неизвестном языке. Открыть её или оставить?',
      imageUrl: '',
      animation: 'slideLeft',
      backgroundColor: '#0f3460',
      textColor: '#90ee90',
      choices: [
        { id: 'c5', text: 'Открыть шкатулку', nextPageId: 'page-6' },
        { id: 'c6', text: 'Оставить и войти в замок', nextPageId: 'page-2' },
      ],
    },
    {
      id: 'page-4',
      title: 'Глава 3: Подземелье',
      content: 'Карта ведёт вас в подземелье. Факелы на стенах загораются сами собой. В конце коридора — огромная дверь с замком. Вы находите секретный проход за стеной!',
      imageUrl: '',
      animation: 'zoomIn',
      backgroundColor: '#1a0a2e',
      textColor: '#ff9f43',
      choices: [
        { id: 'c7', text: 'Пройти через секретный проход', nextPageId: 'page-7' },
      ],
    },
    {
      id: 'page-5',
      title: 'Глава 3: Запертая комната',
      content: 'Ключ подходит к двери в башне. Внутри вы находите библиотеку с магическими книгами. Одна из них светится голубым светом...',
      imageUrl: '',
      animation: 'bounce',
      backgroundColor: '#2d1b69',
      textColor: '#87ceeb',
      choices: [
        { id: 'c8', text: 'Взять светящуюся книгу', nextPageId: 'page-7' },
      ],
    },
    {
      id: 'page-6',
      title: 'Глава 3: Сокровище',
      content: 'В шкатулке вы находите древний амулет! Он начинает светиться, и вы чувствуете прилив силы. Амулет указывает путь внутрь замка через потайную дверь.',
      imageUrl: '',
      animation: 'sparkle',
      backgroundColor: '#1a3c34',
      textColor: '#ffd700',
      choices: [
        { id: 'c9', text: 'Следовать за амулетом', nextPageId: 'page-7' },
      ],
    },
    {
      id: 'page-7',
      title: 'Финал: Разгадка тайны',
      content: 'Вы обнаруживаете главную тайну замка — это место, где хранятся знания древних цивилизаций. Вы стали хранителем этих знаний. Ваша судьба — защищать их от тех, кто хочет использовать их во зло.\n\n🏰 Конец путешествия! 🏰',
      imageUrl: '',
      animation: 'fadeIn',
      backgroundColor: '#0d1b2a',
      textColor: '#e0c3fc',
      choices: [],
    },
  ],
};

function App() {
  const [view, setView] = useState<View>('library');
  const [stories, setStories] = useState<Story[]>([]);
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  // Load stories from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('interactive-stories');
    if (saved) {
      try {
        setStories(JSON.parse(saved));
      } catch {
        setStories([DEMO_STORY]);
      }
    } else {
      setStories([DEMO_STORY]);
    }
  }, []);

  // Save stories to localStorage
  useEffect(() => {
    if (stories.length > 0) {
      localStorage.setItem('interactive-stories', JSON.stringify(stories));
    }
  }, [stories]);

  const createNewStory = () => {
    const newStory: Story = {
      id: uuidv4(),
      title: 'Новая история',
      description: 'Описание вашей новой интерактивной истории...',
      coverImage: '',
      pages: [],
      createdAt: Date.now(),
    };
    setStories(prev => [...prev, newStory]);
    setActiveStory(newStory);
    setView('editor');
  };

  const saveStory = (updatedStory: Story) => {
    setStories(prev => prev.map(s => s.id === updatedStory.id ? updatedStory : s));
    setActiveStory(updatedStory);
  };

  const deleteStory = (storyId: string) => {
    setStories(prev => prev.filter(s => s.id !== storyId));
  };

  const openEditor = (story: Story) => {
    setActiveStory(story);
    setView('editor');
  };

  const openReader = (story: Story) => {
    setActiveStory(story);
    setView('reader');
  };

  const exportStories = () => {
    const data = JSON.stringify(stories, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'interactive-stories.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importStories = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const imported = JSON.parse(ev.target?.result as string);
            if (Array.isArray(imported)) {
              setStories(prev => [...prev, ...imported]);
            }
          } catch {
            alert('Ошибка при импорте файла');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <AnimatePresence mode="wait">
        {view === 'library' && (
          <motion.div
            key="library"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen"
          >
            {/* Header */}
            <header className="bg-gradient-to-r from-purple-900/50 via-gray-900 to-indigo-900/50 border-b border-gray-800">
              <div className="max-w-6xl mx-auto px-6 py-8">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 mb-2"
                >
                  <Sparkles className="text-purple-400" size={32} />
                  <h1 className="text-3xl md:text-4xl font-bold text-white">
                    Интерактивные Истории
                  </h1>
                </motion.div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-gray-400 text-lg"
                >
                  Создавайте, читайте и делитесь интерактивными литературными приключениями
                </motion.p>
              </div>
            </header>

            {/* Actions */}
            <div className="max-w-6xl mx-auto px-6 py-6">
              <div className="flex flex-wrap gap-3 mb-8">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={createNewStory}
                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-5 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-purple-600/20"
                >
                  <Plus size={20} /> Создать историю
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={exportStories}
                  className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-5 py-3 rounded-xl font-medium transition-colors"
                >
                  <Download size={20} /> Экспорт
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={importStories}
                  className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-5 py-3 rounded-xl font-medium transition-colors"
                >
                  <Upload size={20} /> Импорт
                </motion.button>
              </div>

              {/* Stories Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {stories.map((story, idx) => (
                    <motion.div
                      key={story.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-gray-800 rounded-2xl overflow-hidden hover:ring-2 hover:ring-purple-500/50 transition-all duration-300 group"
                    >
                      {/* Cover */}
                      <div
                        className="h-40 flex items-center justify-center relative overflow-hidden"
                        style={{
                          background: story.pages.length > 0
                            ? `linear-gradient(135deg, ${story.pages[0].backgroundColor}, ${story.pages[0].backgroundColor}dd)`
                            : 'linear-gradient(135deg, #1a1a2e, #16213e)',
                        }}
                      >
                        {story.coverImage ? (
                          <img
                            src={story.coverImage}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        ) : (
                          <div className="text-center">
                            <BookOpen size={48} className="mx-auto text-white/30 mb-2" />
                            <span className="text-white/50 text-sm">{story.pages.length} стр.</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-800 to-transparent opacity-60" />
                      </div>

                      {/* Info */}
                      <div className="p-5">
                        <h3 className="text-white font-bold text-lg mb-1 truncate">{story.title}</h3>
                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{story.description}</p>

                        {/* Stats */}
                        <div className="flex gap-3 mb-4">
                          <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-md">
                            📄 {story.pages.length} стр.
                          </span>
                          <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-md">
                            🎭 {story.pages.reduce((acc, p) => acc + p.choices.length, 0)} выборов
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => openReader(story)}
                            disabled={story.pages.length === 0}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-purple-600 hover:bg-purple-500 disabled:bg-gray-700 disabled:text-gray-500 text-white px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
                          >
                            <Play size={14} /> Читать
                          </button>
                          <button
                            onClick={() => openEditor(story)}
                            className="flex items-center justify-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-white px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => deleteStory(story.id)}
                            className="flex items-center justify-center p-2.5 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {stories.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20"
                >
                  <Library size={64} className="mx-auto text-gray-600 mb-4" />
                  <p className="text-gray-400 text-xl mb-4">Библиотека пуста</p>
                  <button
                    onClick={createNewStory}
                    className="text-purple-400 hover:text-purple-300 underline"
                  >
                    Создайте свою первую историю
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {view === 'editor' && activeStory && (
          <motion.div
            key="editor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <StoryEditor
              story={activeStory}
              onSave={saveStory}
              onBack={() => setView('library')}
            />
          </motion.div>
        )}

        {view === 'reader' && activeStory && (
          <motion.div
            key="reader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <StoryReader
              story={activeStory}
              onBack={() => setView('library')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
