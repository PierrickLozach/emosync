'use client';

import { useState, useEffect, useRef } from 'react';

// Types
interface EmotionEntry {
  id: string;
  text: string;
  emotion: string;
  intensity: number;
  timestamp: Date;
  artSeed: number;
  isOwn: boolean;
}

type Emotion = 'joy' | 'sadness' | 'anxiety' | 'hope' | 'anger' | 'peace' | 'love' | 'confusion';

const EMOTION_CONFIG: Record<Emotion, { colors: string[]; emoji: string; label: string }> = {
  joy: { colors: ['#FFD700', '#FFA500', '#FF6B6B', '#FFE66D'], emoji: '✨', label: 'Joy' },
  sadness: { colors: ['#4A5568', '#2D3748', '#1A202C', '#718096'], emoji: '🌧️', label: 'Sadness' },
  anxiety: { colors: ['#9F7AEA', '#805AD5', '#6B46C1', '#553C9A'], emoji: '🌀', label: 'Anxiety' },
  hope: { colors: ['#48BB78', '#38A169', '#68D391', '#9AE6B4'], emoji: '🌱', label: 'Hope' },
  anger: { colors: ['#E53E3E', '#C53030', '#FC8181', '#F56565'], emoji: '🔥', label: 'Anger' },
  peace: { colors: ['#63B3ED', '#4299E1', '#90CDF4', '#BEE3F8'], emoji: '🕊️', label: 'Peace' },
  love: { colors: ['#ED64A6', '#D53F8C', '#F687B3', '#FBB6CE'], emoji: '💗', label: 'Love' },
  confusion: { colors: ['#A0AEC0', '#718096', '#CBD5E0', '#E2E8F0'], emoji: '🌫️', label: 'Confusion' },
};

const EMOTION_KEYWORDS: Record<Emotion, string[]> = {
  joy: ['happy', 'excited', 'amazing', 'wonderful', 'great', 'love', 'fantastic', 'heureux', 'content', 'joie'],
  sadness: ['sad', 'depressed', 'lonely', 'miss', 'lost', 'grief', 'triste', 'seul', 'vide', 'pleurer'],
  anxiety: ['worried', 'anxious', 'nervous', 'stress', 'panic', 'fear', 'peur', 'angoisse', 'inquiet'],
  hope: ['hope', 'better', 'future', 'dream', 'wish', 'optimistic', 'espoir', 'rêve', 'demain'],
  anger: ['angry', 'frustrated', 'hate', 'annoyed', 'furious', 'mad', 'colère', 'énervé', 'rage'],
  peace: ['calm', 'peaceful', 'relaxed', 'serene', 'quiet', 'tranquil', 'calme', 'zen', 'paisible'],
  love: ['love', 'adore', 'cherish', 'heart', 'beloved', 'aimer', 'amour', 'tendresse', 'câlin'],
  confusion: ['confused', 'lost', 'uncertain', 'unclear', 'doubt', 'perdu', 'confus', 'comprends pas'],
};

// Detect emotion from text
function detectEmotion(text: string): { emotion: Emotion; intensity: number } {
  const lower = text.toLowerCase();
  const scores: Record<Emotion, number> = {
    joy: 0, sadness: 0, anxiety: 0, hope: 0, anger: 0, peace: 0, love: 0, confusion: 0,
  };
  
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        scores[emotion as Emotion] += 1;
      }
    }
  }
  
  // Exclamation marks boost intensity
  const exclamations = (text.match(/!/g) || []).length;
  const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
  
  let maxEmotion: Emotion = 'peace';
  let maxScore = 0;
  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      maxEmotion = emotion as Emotion;
    }
  }
  
  // Default to peace if nothing detected
  if (maxScore === 0) {
    maxEmotion = text.length > 100 ? 'confusion' : 'peace';
  }
  
  const intensity = Math.min(1, 0.3 + maxScore * 0.2 + exclamations * 0.1 + capsRatio);
  
  return { emotion: maxEmotion, intensity };
}

// Generative Art Canvas
function EmotionArt({ emotion, seed, size = 200 }: { emotion: Emotion; seed: number; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const config = EMOTION_CONFIG[emotion];
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Seeded random
    const random = (s: number) => {
      const x = Math.sin(s++) * 10000;
      return x - Math.floor(x);
    };
    
    let s = seed;
    const rand = () => random(s++);
    
    // Background gradient
    const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size);
    gradient.addColorStop(0, config.colors[0] + '40');
    gradient.addColorStop(1, config.colors[1] + '20');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    
    // Draw shapes based on emotion
    const numShapes = 15 + Math.floor(rand() * 20);
    
    for (let i = 0; i < numShapes; i++) {
      ctx.save();
      ctx.globalAlpha = 0.3 + rand() * 0.5;
      ctx.fillStyle = config.colors[Math.floor(rand() * config.colors.length)];
      
      const x = rand() * size;
      const y = rand() * size;
      const shapeSize = 10 + rand() * 40;
      
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI * 2);
      
      // Different shapes for different emotions
      if (emotion === 'joy' || emotion === 'love') {
        // Stars/hearts
        ctx.beginPath();
        for (let j = 0; j < 5; j++) {
          const angle = (j * 4 * Math.PI) / 5 - Math.PI / 2;
          const r = j % 2 === 0 ? shapeSize : shapeSize / 2;
          ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else if (emotion === 'anxiety' || emotion === 'confusion') {
        // Spirals/irregular shapes
        ctx.beginPath();
        for (let j = 0; j < 20; j++) {
          const angle = j * 0.5;
          const r = j * 2;
          ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.stroke();
        ctx.strokeStyle = config.colors[Math.floor(rand() * config.colors.length)];
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (emotion === 'peace' || emotion === 'hope') {
        // Soft circles
        ctx.beginPath();
        ctx.arc(0, 0, shapeSize, 0, Math.PI * 2);
        ctx.fill();
      } else if (emotion === 'sadness') {
        // Dripping shapes
        ctx.beginPath();
        ctx.ellipse(0, 0, shapeSize / 3, shapeSize, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Angular shapes for anger
        ctx.beginPath();
        ctx.moveTo(-shapeSize, -shapeSize);
        ctx.lineTo(shapeSize, 0);
        ctx.lineTo(-shapeSize, shapeSize);
        ctx.closePath();
        ctx.fill();
      }
      
      ctx.restore();
    }
    
    // Add some connecting lines for flow
    ctx.strokeStyle = config.colors[2] + '30';
    ctx.lineWidth = 1;
    ctx.beginPath();
    let px = rand() * size;
    let py = rand() * size;
    ctx.moveTo(px, py);
    for (let i = 0; i < 10; i++) {
      const nx = rand() * size;
      const ny = rand() * size;
      ctx.quadraticCurveTo(px + (nx - px) * rand(), py + (ny - py) * rand(), nx, ny);
      px = nx;
      py = ny;
    }
    ctx.stroke();
    
  }, [emotion, seed, size, config]);
  
  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="rounded-2xl"
      style={{ background: `linear-gradient(135deg, ${config.colors[0]}20, ${config.colors[1]}20)` }}
    />
  );
}

// Sample anonymous entries for matching
function generateSampleEntries(): EmotionEntry[] {
  const samples = [
    { text: "Finally got the job I've been dreaming of!", emotion: 'joy' as Emotion, offset: -30 },
    { text: "Missing my grandmother today...", emotion: 'sadness' as Emotion, offset: -120 },
    { text: "Big presentation tomorrow. Can't sleep.", emotion: 'anxiety' as Emotion, offset: -45 },
    { text: "Started learning guitar. Small steps!", emotion: 'hope' as Emotion, offset: -90 },
    { text: "Just had the most peaceful walk by the river", emotion: 'peace' as Emotion, offset: -15 },
    { text: "Ce sentiment quand quelqu'un te comprend vraiment 💗", emotion: 'love' as Emotion, offset: -60 },
    { text: "Why does everything have to be so complicated?", emotion: 'confusion' as Emotion, offset: -180 },
    { text: "Another broken promise. I'm done.", emotion: 'anger' as Emotion, offset: -240 },
  ];
  
  return samples.map((s, i) => ({
    id: `sample-${i}`,
    text: s.text,
    emotion: s.emotion,
    intensity: 0.5 + Math.random() * 0.5,
    timestamp: new Date(Date.now() + s.offset * 60000),
    artSeed: Math.floor(Math.random() * 10000),
    isOwn: false,
  }));
}

function EmotionBadge({ emotion }: { emotion: Emotion }) {
  const config = EMOTION_CONFIG[emotion];
  return (
    <span
      className="px-3 py-1 rounded-full text-sm font-medium"
      style={{
        background: `linear-gradient(135deg, ${config.colors[0]}40, ${config.colors[1]}40)`,
        color: config.colors[0],
      }}
    >
      {config.emoji} {config.label}
    </span>
  );
}

function MatchCard({ entry }: { entry: EmotionEntry }) {
  const config = EMOTION_CONFIG[entry.emotion as Emotion];
  const timeAgo = Math.round((Date.now() - entry.timestamp.getTime()) / 60000);
  const timeStr = timeAgo < 60 ? `${timeAgo}m ago` : `${Math.round(timeAgo / 60)}h ago`;
  
  return (
    <div
      className="rounded-2xl p-4 backdrop-blur-sm"
      style={{
        background: `linear-gradient(135deg, ${config.colors[0]}15, ${config.colors[1]}10)`,
        border: `1px solid ${config.colors[0]}30`,
      }}
    >
      <div className="flex gap-4">
        <EmotionArt emotion={entry.emotion as Emotion} seed={entry.artSeed} size={80} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <EmotionBadge emotion={entry.emotion as Emotion} />
            <span className="text-slate-400 text-xs">{timeStr}</span>
          </div>
          <p className="text-slate-300 text-sm italic">"{entry.text}"</p>
        </div>
      </div>
    </div>
  );
}

export default function EmoSync() {
  const [entries, setEntries] = useState<EmotionEntry[]>([]);
  const [text, setText] = useState('');
  const [currentEmotion, setCurrentEmotion] = useState<{ emotion: Emotion; intensity: number } | null>(null);
  const [view, setView] = useState<'journal' | 'match' | 'history'>('journal');
  const [sampleEntries] = useState(generateSampleEntries);
  
  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('emosync-entries');
    if (saved) {
      const parsed = JSON.parse(saved);
      setEntries(parsed.map((e: EmotionEntry) => ({ ...e, timestamp: new Date(e.timestamp) })));
    }
  }, []);
  
  // Detect emotion as user types
  useEffect(() => {
    if (text.length > 10) {
      setCurrentEmotion(detectEmotion(text));
    } else {
      setCurrentEmotion(null);
    }
  }, [text]);
  
  const handleSubmit = () => {
    if (!text.trim() || !currentEmotion) return;
    
    const newEntry: EmotionEntry = {
      id: Date.now().toString(),
      text: text.trim(),
      emotion: currentEmotion.emotion,
      intensity: currentEmotion.intensity,
      timestamp: new Date(),
      artSeed: Math.floor(Math.random() * 10000),
      isOwn: true,
    };
    
    const updated = [newEntry, ...entries];
    setEntries(updated);
    localStorage.setItem('emosync-entries', JSON.stringify(updated));
    setText('');
    setView('match');
  };
  
  // Get matching souls
  const matches = currentEmotion
    ? sampleEntries.filter((e) => e.emotion === currentEmotion.emotion)
    : [];
  
  const ownEntries = entries.filter((e) => e.isOwn);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌊</span>
            <div>
              <h1 className="text-xl font-bold text-white">EmoSync</h1>
              <p className="text-sm text-slate-400">Feel together, anonymously</p>
            </div>
          </div>
          <div className="flex gap-2">
            {(['journal', 'match', 'history'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${
                  view === v
                    ? 'bg-white/20 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {v === 'journal' ? '✍️ Journal' : v === 'match' ? '🤝 Souls' : '📜 History'}
              </button>
            ))}
          </div>
        </div>
      </header>
      
      <main className="max-w-2xl mx-auto p-6">
        {view === 'journal' && (
          <div className="space-y-6">
            {/* Emotion detection preview */}
            {currentEmotion && (
              <div className="flex items-center justify-center gap-6 py-4">
                <EmotionArt emotion={currentEmotion.emotion} seed={Date.now()} size={150} />
                <div className="text-center">
                  <p className="text-slate-400 text-sm mb-2">You seem to feel...</p>
                  <EmotionBadge emotion={currentEmotion.emotion} />
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-slate-500">Intensity</span>
                    <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${currentEmotion.intensity * 100}%`,
                          background: EMOTION_CONFIG[currentEmotion.emotion].colors[0],
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Journal input */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <label className="block text-slate-300 mb-3 text-sm">
                How are you feeling right now? Write freely...
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Today I feel..."
                className="w-full h-40 bg-transparent text-white placeholder-slate-500 resize-none focus:outline-none text-lg"
              />
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
                <span className="text-slate-500 text-sm">
                  {text.length > 0 ? `${text.length} characters` : 'Start typing to detect emotion'}
                </span>
                <button
                  onClick={handleSubmit}
                  disabled={!currentEmotion}
                  className={`px-6 py-2 rounded-lg font-medium transition ${
                    currentEmotion
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90'
                      : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Share Anonymously
                </button>
              </div>
            </div>
            
            <p className="text-center text-slate-500 text-sm">
              Your words stay private. Only the emotion is shared.
            </p>
          </div>
        )}
        
        {view === 'match' && (
          <div className="space-y-6">
            <div className="text-center py-4">
              <h2 className="text-xl font-semibold text-white mb-2">
                {currentEmotion ? (
                  <>
                    Others feeling {EMOTION_CONFIG[currentEmotion.emotion].emoji}{' '}
                    {EMOTION_CONFIG[currentEmotion.emotion].label.toLowerCase()} right now
                  </>
                ) : (
                  'Souls around the world'
                )}
              </h2>
              <p className="text-slate-400 text-sm">
                Anonymous connections based on shared emotions
              </p>
            </div>
            
            {currentEmotion && matches.length > 0 ? (
              <div className="space-y-4">
                {matches.map((entry) => (
                  <MatchCard key={entry.id} entry={entry} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {sampleEntries.slice(0, 5).map((entry) => (
                  <MatchCard key={entry.id} entry={entry} />
                ))}
              </div>
            )}
            
            <div className="text-center pt-4">
              <button
                onClick={() => setView('journal')}
                className="text-purple-400 hover:text-purple-300 text-sm"
              >
                ← Share how you feel to find your matches
              </button>
            </div>
          </div>
        )}
        
        {view === 'history' && (
          <div className="space-y-6">
            <div className="text-center py-4">
              <h2 className="text-xl font-semibold text-white mb-2">Your Emotional Journey</h2>
              <p className="text-slate-400 text-sm">
                {ownEntries.length} entries recorded
              </p>
            </div>
            
            {ownEntries.length > 0 ? (
              <div className="space-y-4">
                {ownEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-white/5 rounded-2xl p-4 border border-white/10"
                  >
                    <div className="flex gap-4">
                      <EmotionArt emotion={entry.emotion as Emotion} seed={entry.artSeed} size={100} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <EmotionBadge emotion={entry.emotion as Emotion} />
                          <span className="text-slate-500 text-xs">
                            {entry.timestamp.toLocaleDateString()} {entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-white">{entry.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">📝</span>
                <p className="text-slate-400">No entries yet. Start journaling!</p>
                <button
                  onClick={() => setView('journal')}
                  className="mt-4 px-6 py-2 bg-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/30 transition"
                >
                  Write your first entry
                </button>
              </div>
            )}
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 text-center">
        <p className="text-slate-600 text-xs">
          You're never alone. {sampleEntries.length + entries.length} souls connected worldwide.
        </p>
      </footer>
    </div>
  );
}
