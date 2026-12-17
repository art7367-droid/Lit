import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit3, BookOpen, ArrowLeft, Image, Palette, Sparkles } from 'lucide-react';
import { Story, StoryPage, AnimationType } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface StoryEditorProps {
  story: Story;
  onSave: (story: Story) => void;
  onBack: () => void;
}

export default function StoryEditor({ story, onSave, onBack }: StoryEditorProps) {
  const [editingPage, setEditingPage] = useState<StoryPage | null>(null);
  const [currentStory, setCurrentStory] = useState<Story>(story);

  const updateStory = (updates: Partial<Story>) => {
    const updated = { ...currentStory, ...updates };
    setCurrentStory(updated);
    onSave(updated);
  };

  const addPage = () => {
    const newPage: StoryPage = {
      id: uuidv4(),
      title: 'Новая страница',
      content: 'Введите текст истории...',
      imageUrl: '',
      animation: 'fadeIn',
      backgroundColor: '#1a1a2e',
      textColor: '#ffffff',
      choices: [],
    };
    updateStory({ pages: [...currentStory.pages, newPage] });
    setEditingPage(newPage);
  };

  const updatePage = (pageId: string, updates: Partial<StoryPage>) => {
    const updatedPages = currentStory.pages.map(p =>
      p.id === pageId ? { ...p, ...updates } : p
    );
    updateStory({ pages: updatedPages });
    setEditingPage({ ...editingPage!, ...updates });
  };

  const deletePage = (pageId: string) => {
    const updatedPages = currentStory.pages.filter(p => p.id !== pageId);
    updateStory({ pages: updatedPages });
    if (editingPage?.id === pageId) setEditingPage(null);
  };

  const addChoice = (pageId: string) => {
    const page = currentStory.pages.find(p => p.id === pageId);
    if (!page) return;
    const newChoice = { id: uuidv4(), text: 'Новый выбор', nextPageId: null };
    updatePage(pageId, { choices: [...page.choices, newChoice] });
  };

  const updateChoice = (pageId: string, choiceId: string, updates: Partial<{ text: string; nextPageId: string | null }>) => {
    const page = currentStory.pages.find(p => p.id === pageId);
    if (!page) return;
    const updatedChoices = page.choices.map(c =>
      c.id === choiceId ? { ...c, ...updates } : c
    );
    updatePage(pageId, { choices: updatedChoices });
  };

  const deleteChoice = (pageId: string, choiceId: string) => {
    const page = currentStory.pages.find(p => p.id === pageId);
    if (!page) return;
    updatePage(pageId, { choices: page.choices.filter(c => c.id !== choiceId) });
  };

  const animations: AnimationType[] = [
    'none', 'fadeIn', 'slideUp', 'slideLeft', 'slideRight',
    'zoomIn', 'bounce', 'typewriter', 'float', 'pulse', 'rotate', 'sparkle'
  ];

  if (editingPage) {
    return (
      <div className="min-h-screen bg-gray-900 p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <button
            onClick={() => setEditingPage(null)}
            className="flex items-center gap-2 text-purple-400 hover:text-purple-300 mb-6 transition-colors"
          >
            <ArrowLeft size={20} /> Назад к истории
          </button>

          <div className="bg-gray-800 rounded-2xl p-6 space-y-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Edit3 size={24} /> Редактирование страницы
            </h2>

            {/* Title */}
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Заголовок страницы</label>
              <input
                type="text"
                value={editingPage.title}
                onChange={e => updatePage(editingPage.id, { title: e.target.value })}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            {/* Content */}
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Текст истории</label>
              <textarea
                value={editingPage.content}
                onChange={e => updatePage(editingPage.id, { content: e.target.value })}
                rows={8}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none resize-none"
              />
            </div>

            {/* Image URL */}
            <div>
              <label className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                <Image size={16} /> Изображение
              </label>
              <input
                type="text"
                value={editingPage.imageUrl}
                onChange={e => updatePage(editingPage.id, { imageUrl: e.target.value })}
                placeholder="https://example.com/image.jpg или загрузите файл ниже"
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
              />
              <div className="flex items-center gap-3 mt-2">
                <label className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-gray-300 px-4 py-2 rounded-lg cursor-pointer transition-colors">
                  <Image size={16} /> Загрузить файл
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          updatePage(editingPage.id, { imageUrl: ev.target?.result as string });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
                {editingPage.imageUrl && (
                  <button
                    onClick={() => updatePage(editingPage.id, { imageUrl: '' })}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    Удалить изображение
                  </button>
                )}
              </div>
              {editingPage.imageUrl && (
                <motion.img
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  src={editingPage.imageUrl}
                  alt="Preview"
                  className="mt-3 rounded-lg max-h-48 object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}
            </div>

            {/* Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                  <Palette size={16} /> Цвет фона
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={editingPage.backgroundColor}
                    onChange={e => updatePage(editingPage.id, { backgroundColor: e.target.value })}
                    className="w-12 h-12 rounded-lg cursor-pointer border-0"
                  />
                  <input
                    type="text"
                    value={editingPage.backgroundColor}
                    onChange={e => updatePage(editingPage.id, { backgroundColor: e.target.value })}
                    className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                  <Palette size={16} /> Цвет текста
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={editingPage.textColor}
                    onChange={e => updatePage(editingPage.id, { textColor: e.target.value })}
                    className="w-12 h-12 rounded-lg cursor-pointer border-0"
                  />
                  <input
                    type="text"
                    value={editingPage.textColor}
                    onChange={e => updatePage(editingPage.id, { textColor: e.target.value })}
                    className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Animation */}
            <div>
              <label className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                <Sparkles size={16} /> Анимация
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {animations.map(anim => (
                  <button
                    key={anim}
                    onClick={() => updatePage(editingPage.id, { animation: anim })}
                    className={`px-3 py-2 rounded-lg text-sm transition-all ${
                      editingPage.animation === anim
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {anim}
                  </button>
                ))}
              </div>
            </div>

            {/* Choices */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-gray-400 text-sm flex items-center gap-2">
                  <BookOpen size={16} /> Варианты выбора
                </label>
                <button
                  onClick={() => addChoice(editingPage.id)}
                  className="flex items-center gap-1 bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
                >
                  <Plus size={14} /> Добавить
                </button>
              </div>
              <div className="space-y-3">
                {editingPage.choices.map((choice, idx) => (
                  <motion.div
                    key={choice.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 bg-gray-700 rounded-lg p-3"
                  >
                    <span className="text-purple-400 font-bold">{idx + 1}.</span>
                    <input
                      type="text"
                      value={choice.text}
                      onChange={e => updateChoice(editingPage.id, choice.id, { text: e.target.value })}
                      className="flex-1 bg-gray-600 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                    />
                    <select
                      value={choice.nextPageId || ''}
                      onChange={e => updateChoice(editingPage.id, choice.id, { nextPageId: e.target.value || null })}
                      className="bg-gray-600 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                    >
                      <option value="">— Конец истории —</option>
                      {currentStory.pages.filter(p => p.id !== editingPage.id).map(p => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => deleteChoice(editingPage.id, choice.id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </motion.div>
                ))}
                {editingPage.choices.length === 0 && (
                  <p className="text-gray-500 text-center py-4">Нет вариантов выбора (конец истории)</p>
                )}
              </div>
            </div>

            {/* Preview */}
            <div className="border-t border-gray-700 pt-6">
              <h3 className="text-gray-400 text-sm mb-3">Предпросмотр</h3>
              <motion.div
                style={{ backgroundColor: editingPage.backgroundColor, color: editingPage.textColor }}
                className="rounded-xl p-6 min-h-[200px]"
                animate={getAnimationProps(editingPage.animation)}
              >
                <h4 className="text-xl font-bold mb-3">{editingPage.title}</h4>
                {editingPage.imageUrl && (
                  <img
                    src={editingPage.imageUrl}
                    alt=""
                    className="rounded-lg max-h-40 object-cover mb-4"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                )}
                <p className="whitespace-pre-wrap">{editingPage.content}</p>
                {editingPage.choices.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {editingPage.choices.map(choice => (
                      <div key={choice.id} className="bg-white/10 rounded-lg px-4 py-2 text-sm">
                        → {choice.text}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-4xl mx-auto"
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-purple-400 hover:text-purple-300 mb-6 transition-colors"
        >
          <ArrowLeft size={20} /> Назад к библиотеке
        </button>

        {/* Story Header */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-white">Редактор истории</h1>
          </div>
          <div className="space-y-3">
            <input
              type="text"
              value={currentStory.title}
              onChange={e => updateStory({ title: e.target.value })}
              className="w-full bg-gray-700 text-white text-xl rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="Название истории"
            />
            <textarea
              value={currentStory.description}
              onChange={e => updateStory({ description: e.target.value })}
              className="w-full bg-gray-700 text-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none resize-none"
              rows={2}
              placeholder="Описание истории..."
            />
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Обложка истории</label>
              <input
                type="text"
                value={currentStory.coverImage}
                onChange={e => updateStory({ coverImage: e.target.value })}
                className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="https://example.com/cover.jpg или загрузите файл"
              />
              <label className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-gray-300 px-4 py-2 rounded-lg cursor-pointer transition-colors mt-2 w-fit">
                <Image size={16} /> Загрузить обложку
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        updateStory({ coverImage: ev.target?.result as string });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Pages */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Страницы ({currentStory.pages.length})</h2>
          <button
            onClick={addPage}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus size={18} /> Добавить страницу
          </button>
        </div>

        <AnimatePresence>
          <div className="space-y-3">
            {currentStory.pages.map((page, idx) => (
              <motion.div
                key={page.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-gray-800 rounded-xl p-4 flex items-center gap-4 hover:bg-gray-750 transition-colors"
              >
                <div
                  className="w-16 h-16 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl"
                  style={{ backgroundColor: page.backgroundColor }}
                >
                  {page.imageUrl ? (
                    <img src={page.imageUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <span>📄</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold truncate">{page.title}</h3>
                  <p className="text-gray-400 text-sm truncate">{page.content.slice(0, 80)}...</p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded">
                      {page.animation}
                    </span>
                    <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded">
                      {page.choices.length} выбор(ов)
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingPage(page)}
                    className="p-2 text-purple-400 hover:text-purple-300 hover:bg-gray-700 rounded-lg transition-all"
                  >
                    <Edit3 size={18} />
                  </button>
                  <button
                    onClick={() => deletePage(page.id)}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>

        {currentStory.pages.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <BookOpen size={48} className="mx-auto text-gray-600 mb-4" />
            <p className="text-gray-500 text-lg">Нет страниц. Добавьте первую страницу!</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function getAnimationProps(animation: AnimationType) {
  switch (animation) {
    case 'fadeIn': return { initial: { opacity: 0 }, animate: { opacity: 1 } };
    case 'slideUp': return { initial: { opacity: 0, y: 50 }, animate: { opacity: 1, y: 0 } };
    case 'slideLeft': return { initial: { opacity: 0, x: 100 }, animate: { opacity: 1, x: 0 } };
    case 'slideRight': return { initial: { opacity: 0, x: -100 }, animate: { opacity: 1, x: 0 } };
    case 'zoomIn': return { initial: { opacity: 0, scale: 0.5 }, animate: { opacity: 1, scale: 1 } };
    case 'bounce': return { initial: { opacity: 0, y: -100 }, animate: { opacity: 1, y: 0 }, transition: { type: 'spring', bounce: 0.6 } };
    case 'float': return { animate: { y: [0, -10, 0] }, transition: { repeat: Infinity, duration: 3 } };
    case 'pulse': return { animate: { scale: [1, 1.02, 1] }, transition: { repeat: Infinity, duration: 2 } };
    case 'rotate': return { initial: { opacity: 0, rotate: -10 }, animate: { opacity: 1, rotate: 0 } };
    case 'sparkle': return { initial: { opacity: 0, filter: 'blur(10px)' }, animate: { opacity: 1, filter: 'blur(0px)' } };
    default: return {};
  }
}
