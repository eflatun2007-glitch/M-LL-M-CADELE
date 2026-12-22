import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Download,
  Flag,
  HelpCircle,
  Home,
  Maximize2,
  Minimize2,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FrontCard,
  LEVEL_1_STOPS,
  LEVEL_2_CARDS,
  LEVEL_2_ZONES,
  LEVEL_3_HEROES,
  LEVEL_4_BATTLES,
  LEVELS,
  LevelId,
  shuffleArray,
} from './data/gameData';
import { TurkeyMapStage } from './components/TurkeyMapStage';
import { MiniTurkishFlagIcon } from './components/TurkishFlagSvg';
import { BurstEffect, ConfettiOverlay, FeedbackBursts } from './components/ConfettiOverlay';
import {
  playErrorSound,
  playLiberationSound,
  playPickupSound,
  playSuccessSound,
  playVictorySound,
} from './utils/audio';

type ScreenState = 'MENU' | 'PLAYING';

interface DragItemData {
  cardId: string;
  kind: 'route' | 'front' | 'hero' | 'battle' | 'outcome';
  targetKey: string; // expected data-drop-id
  title: string;
  subtitle?: string;
  badge?: string;
  accent: string;
  emoji?: string;
  outcomeValue?: 'win' | 'loss';
}

interface ActiveDragState {
  item: DragItemData;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

const PROGRESS_STORAGE_KEY = 'milli_mucadele_completed_levels_v1';

const POSITIVE_MESSAGES = [
  'Harika! Doğru yere koydun!',
  'Çok güzel! Aferin sana!',
  'Süpersin! Tam isabet!',
  'Bravo! Tarih bilgin şahane!',
];

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('MENU');
  const [currentLevel, setCurrentLevel] = useState<LevelId>(1);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<{
    text: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);
  const [shakingCardId, setShakingCardId] = useState<string | null>(null);
  const [bursts, setBursts] = useState<BurstEffect[]>([]);
  const [completedLevels, setCompletedLevels] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<number, boolean>) : {};
    } catch {
      return {};
    }
  });

  // Drag / tap-to-place state
  const [activeDrag, setActiveDrag] = useState<ActiveDragState | null>(null);
  const [selectedItem, setSelectedItem] = useState<DragItemData | null>(null);
  const [hoverDropId, setHoverDropId] = useState<string | null>(null);
  const activeDragRef = useRef<ActiveDragState | null>(null);
  activeDragRef.current = activeDrag;

  // Level 1 state
  const [l1Order, setL1Order] = useState(() => shuffleArray(LEVEL_1_STOPS));
  const [l1Placed, setL1Placed] = useState<Record<string, boolean>>({});

  // Level 2 state
  const [l2OccOrder, setL2OccOrder] = useState(() =>
    shuffleArray(LEVEL_2_CARDS.filter((c) => c.phase === 'occupier'))
  );
  const [l2CmdOrder, setL2CmdOrder] = useState(() =>
    shuffleArray(LEVEL_2_CARDS.filter((c) => c.phase === 'commander'))
  );
  const [l2PlacedOcc, setL2PlacedOcc] = useState<Record<string, boolean>>({});
  const [l2PlacedCmd, setL2PlacedCmd] = useState<Record<string, boolean>>({});

  // Level 3 state
  const [l3Order, setL3Order] = useState(() => shuffleArray(LEVEL_3_HEROES));
  const [l3Placed, setL3Placed] = useState<Record<string, boolean>>({});

  // Level 4 state
  const [l4Order, setL4Order] = useState(() => shuffleArray(LEVEL_4_BATTLES));
  const [l4PlacedBattles, setL4PlacedBattles] = useState<Record<string, string>>({}); // orderStr -> battleId
  const [l4PlacedOutcomes, setL4PlacedOutcomes] = useState<Record<string, 'win' | 'loss'>>({});

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setFeedbackToast({ text, type });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setFeedbackToast(null), 2600);
  }, []);

  const triggerBurst = useCallback((x: number, y: number) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setBursts((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 760);
  }, []);

  const markLevelCompleted = useCallback((lvl: LevelId) => {
    setCompletedLevels((prev) => {
      const next = { ...prev, [lvl]: true };
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted iframes
      }
      return next;
    });
    setShowVictoryModal(true);
    playVictorySound(muted);
  }, [muted]);

  // Derived phases
  const l2AllOccupiersPlaced = Object.keys(l2PlacedOcc).length === LEVEL_2_ZONES.length;
  const level2Phase: 'occupier' | 'commander' = l2AllOccupiersPlaced ? 'commander' : 'occupier';

  const l4AllBattlesPlaced = Object.keys(l4PlacedBattles).length === LEVEL_4_BATTLES.length;
  const level4Phase: 'battle' | 'outcome' = l4AllBattlesPlaced ? 'outcome' : 'battle';

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Tam ekran bu tarayıcıda desteklenmiyor.', 'info');
    }
  };

  const resetLevel = useCallback((lvl: LevelId) => {
    setSelectedItem(null);
    setActiveDrag(null);
    setHoverDropId(null);
    setShowVictoryModal(false);
    setFeedbackToast(null);
    if (lvl === 1) {
      setL1Order(shuffleArray(LEVEL_1_STOPS));
      setL1Placed({});
    } else if (lvl === 2) {
      setL2OccOrder(shuffleArray(LEVEL_2_CARDS.filter((c) => c.phase === 'occupier')));
      setL2CmdOrder(shuffleArray(LEVEL_2_CARDS.filter((c) => c.phase === 'commander')));
      setL2PlacedOcc({});
      setL2PlacedCmd({});
    } else if (lvl === 3) {
      setL3Order(shuffleArray(LEVEL_3_HEROES));
      setL3Placed({});
    } else if (lvl === 4) {
      setL4Order(shuffleArray(LEVEL_4_BATTLES));
      setL4PlacedBattles({});
      setL4PlacedOutcomes({});
    }
  }, []);

  const startLevel = (lvl: LevelId) => {
    playPickupSound(muted);
    setCurrentLevel(lvl);
    resetLevel(lvl);
    setScreen('MENU');
    window.setTimeout(() => setScreen('PLAYING'), 0);
  };

  const handleGoHome = () => {
    setShowVictoryModal(false);
    setSelectedItem(null);
    setActiveDrag(null);
    setScreen('MENU');
  };

  // Validate and apply drop
  const evaluateDrop = useCallback(
    (item: DragItemData, dropId: string, clientX: number, clientY: number) => {
      const randomPraise = () =>
        POSITIVE_MESSAGES[Math.floor(Math.random() * POSITIVE_MESSAGES.length)];

      if (item.kind === 'route') {
        if (l1Placed[dropId]) return;
        if (dropId === item.targetKey) {
          playSuccessSound(muted);
          triggerBurst(clientX, clientY);
          const next = { ...l1Placed, [dropId]: true };
          setL1Placed(next);
          setSelectedItem(null);
          const stop = LEVEL_1_STOPS.find((s) => s.id === dropId);
          showToast(`${randomPraise()} ${stop?.shortTitle}`, 'success');
          if (Object.keys(next).length === LEVEL_1_STOPS.length) {
            window.setTimeout(() => markLevelCompleted(1), 650);
          }
        } else {
          playErrorSound(muted);
          setShakingCardId(item.cardId);
          window.setTimeout(() => setShakingCardId(null), 400);
          showToast('Tekrar dene! Karttaki numaraya ve şehre bak.', 'error');
        }
        return;
      }

      if (item.kind === 'front') {
        if (level2Phase === 'occupier') {
          if (l2PlacedOcc[dropId]) return;
          if (dropId === item.targetKey) {
            playSuccessSound(muted);
            triggerBurst(clientX, clientY);
            const next = { ...l2PlacedOcc, [dropId]: true };
            setL2PlacedOcc(next);
            setSelectedItem(null);
            if (Object.keys(next).length === LEVEL_2_ZONES.length) {
              showToast('Harika! Şimdi komutanları cephelere gönderip bayrağımızı dalgalandır!', 'success');
            } else {
              showToast(randomPraise(), 'success');
            }
          } else {
            playErrorSound(muted);
            setShakingCardId(item.cardId);
            window.setTimeout(() => setShakingCardId(null), 400);
            showToast('Tekrar dene! Hangi bölgede işgal yaptığını düşün.', 'error');
          }
        } else {
          const zone = LEVEL_2_ZONES.find((z) => z.id === dropId);
          if (!zone || !zone.requiresCommander || l2PlacedCmd[dropId]) return;
          if (dropId === item.targetKey) {
            playLiberationSound(muted);
            triggerBurst(clientX, clientY);
            const next = { ...l2PlacedCmd, [dropId]: true };
            setL2PlacedCmd(next);
            setSelectedItem(null);
            showToast(`Yaşasın! ${zone.name} kurtuldu!`, 'success');
            if (Object.keys(next).length === 3) {
              window.setTimeout(() => markLevelCompleted(2), 750);
            }
          } else {
            playErrorSound(muted);
            setShakingCardId(item.cardId);
            window.setTimeout(() => setShakingCardId(null), 400);
            showToast('Bu komutan başka bir cephede mücadele etti.', 'error');
          }
        }
        return;
      }

      if (item.kind === 'hero') {
        if (l3Placed[dropId]) return;
        if (dropId === item.targetKey) {
          playSuccessSound(muted);
          triggerBurst(clientX, clientY);
          const next = { ...l3Placed, [dropId]: true };
          setL3Placed(next);
          setSelectedItem(null);
          const hero = LEVEL_3_HEROES.find((h) => h.id === dropId);
          showToast(`Bravo! ${hero?.heroName} — ${hero?.shortCity}`, 'success');
          if (Object.keys(next).length === LEVEL_3_HEROES.length) {
            window.setTimeout(() => markLevelCompleted(3), 650);
          }
        } else {
          playErrorSound(muted);
          setShakingCardId(item.cardId);
          window.setTimeout(() => setShakingCardId(null), 400);
          showToast('Tekrar dene! Karttaki şehir ipucunu oku.', 'error');
        }
        return;
      }

      if (item.kind === 'battle') {
        // dropId format: "battle-slot-1" .. "battle-slot-5"
        const slotStr = dropId.replace('battle-slot-', '');
        if (!['1', '2', '3', '4', '5'].includes(slotStr) || l4PlacedBattles[slotStr]) return;
        if (dropId === item.targetKey) {
          playSuccessSound(muted);
          triggerBurst(clientX, clientY);
          const next = { ...l4PlacedBattles, [slotStr]: item.cardId };
          setL4PlacedBattles(next);
          setSelectedItem(null);
          if (Object.keys(next).length === LEVEL_4_BATTLES.length) {
            showToast('Süper sıralama! Şimdi gülen ve üzgün yüzleri yerleştir.', 'success');
          } else {
            showToast(randomPraise(), 'success');
          }
        } else {
          playErrorSound(muted);
          setShakingCardId(item.cardId);
          window.setTimeout(() => setShakingCardId(null), 400);
          showToast('Sırayı kontrol et! Önce 1. İnönü ile başlarız.', 'error');
        }
        return;
      }

      if (item.kind === 'outcome' && item.outcomeValue) {
        // dropId format: "outcome-slot-1" .. "outcome-slot-5"
        const slotStr = dropId.replace('outcome-slot-', '');
        if (!['1', '2', '3', '4', '5'].includes(slotStr) || l4PlacedOutcomes[slotStr]) return;
        const battle = LEVEL_4_BATTLES.find((b) => String(b.order) === slotStr);
        if (!battle) return;
        if (battle.outcome === item.outcomeValue) {
          playSuccessSound(muted);
          triggerBurst(clientX, clientY);
          const next = { ...l4PlacedOutcomes, [slotStr]: item.outcomeValue };
          setL4PlacedOutcomes(next);
          // Keep selected face handy if more of same face are left
          const winsLeft = 4 - Object.values(next).filter((v) => v === 'win').length;
          const lossLeft = 1 - Object.values(next).filter((v) => v === 'loss').length;
          if ((item.outcomeValue === 'win' && winsLeft === 0) || (item.outcomeValue === 'loss' && lossLeft === 0)) {
            setSelectedItem(null);
          }
          showToast(`${battle.name}: ${battle.outcomeNote}`, 'success');
          if (Object.keys(next).length === LEVEL_4_BATTLES.length) {
            window.setTimeout(() => markLevelCompleted(4), 650);
          }
        } else {
          playErrorSound(muted);
          setShakingCardId(item.cardId);
          window.setTimeout(() => setShakingCardId(null), 400);
          showToast(
            battle.outcome === 'loss'
              ? 'Bu savaşta geri çekildik. Üzgün yüzü deneyelim!'
              : 'Bu savaşı kazandık! Gülen yüzü deneyelim!',
            'error'
          );
        }
      }
    },
    [
      l1Placed,
      l2PlacedOcc,
      l2PlacedCmd,
      level2Phase,
      l3Placed,
      l4PlacedBattles,
      l4PlacedOutcomes,
      markLevelCompleted,
      muted,
      showToast,
      triggerBurst,
    ]
  );

  // Locate drop zone underneath pointer coordinates
  const findDropTargetAt = useCallback((x: number, y: number): string | null => {
    const els = document.elementsFromPoint(x, y);
    for (const el of els) {
      const targetEl = (el as Element).closest?.('[data-drop-id]');
      if (targetEl) {
        const id = targetEl.getAttribute('data-drop-id');
        if (id) return id;
      }
    }
    return null;
  }, []);

  // Global Pointer Events handlers for 100% smartboard & touch compatibility
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const cur = activeDragRef.current;
      if (!cur) return;
      e.preventDefault();
      const dist = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
      const moved = cur.moved || dist > 6;
      setActiveDrag({ ...cur, x: e.clientX, y: e.clientY, moved });
      if (moved) {
        setHoverDropId(findDropTargetAt(e.clientX, e.clientY));
      }
    };

    const handleUp = (e: PointerEvent) => {
      const cur = activeDragRef.current;
      if (!cur) return;
      const dropId = findDropTargetAt(e.clientX, e.clientY);
      setActiveDrag(null);
      setHoverDropId(null);

      if (cur.moved && dropId) {
        evaluateDrop(cur.item, dropId, e.clientX, e.clientY);
      } else if (!cur.moved) {
        // Treat clean tap as selection toggle (smartboard tap-to-place support!)
        setSelectedItem((prev) => (prev?.cardId === cur.item.cardId ? null : cur.item));
      }
    };

    const handleCancel = () => {
      setActiveDrag(null);
      setHoverDropId(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
    };
  }, [evaluateDrop, findDropTargetAt]);

  const startCardDrag = (e: React.PointerEvent, item: DragItemData) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    playPickupSound(muted);
    setActiveDrag({
      item,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    });
  };

  const handleTargetTap = (dropId: string, clientX: number, clientY: number) => {
    if (!selectedItem) return;
    evaluateDrop(selectedItem, dropId, clientX, clientY);
  };

  // Progress computation for header bar
  const progressInfo = useMemo(() => {
    if (currentLevel === 1) {
      return { done: Object.keys(l1Placed).length, total: LEVEL_1_STOPS.length };
    }
    if (currentLevel === 2) {
      const done = Object.keys(l2PlacedOcc).length + Object.keys(l2PlacedCmd).length;
      return { done, total: LEVEL_2_CARDS.length };
    }
    if (currentLevel === 3) {
      return { done: Object.keys(l3Placed).length, total: LEVEL_3_HEROES.length };
    }
    const done = Object.keys(l4PlacedBattles).length + Object.keys(l4PlacedOutcomes).length;
    return { done, total: LEVEL_4_BATTLES.length * 2 };
  }, [currentLevel, l1Placed, l2PlacedCmd, l2PlacedOcc, l3Placed, l4PlacedBattles, l4PlacedOutcomes]);

  const levelMeta = LEVELS.find((l) => l.id === currentLevel)!;

  // Outcome counts remaining in Level 4
  const winsRemaining = 4 - Object.values(l4PlacedOutcomes).filter((v) => v === 'win').length;
  const lossesRemaining = 1 - Object.values(l4PlacedOutcomes).filter((v) => v === 'loss').length;

  const instructionText = useMemo(() => {
    if (currentLevel === 1) {
      return 'Kartları haritadaki doğru numaralı şehre sürükle (veya dokunup seç).';
    }
    if (currentLevel === 2) {
      return level2Phase === 'occupier'
        ? '1. Aşama: İşgalci devlet kartlarını doğru cepheye yerleştir.'
        : '2. Aşama: Kahraman komutanları cephelere sürükle, Türk Bayrağını dalgalandır!';
    }
    if (currentLevel === 3) {
      return 'Kahramanların ipuçlarını oku ve onları mücadele ettikleri şehre uğurla.';
    }
    return level4Phase === 'battle'
      ? "1. Aşama: Savaşları batıdan Ankara'ya doğru kronolojik sırayla yerleştir."
      : '2. Aşama: Kazandığımız savaşlara gülen yüz, geri çekildiğimize üzgün yüz koy.';
  }, [currentLevel, level2Phase, level4Phase]);

  const downloadOfflineHtml = () => {
    const link = document.createElement('a');
    link.href = '/milli-mucadele-harita-oyunu.html';
    link.download = 'milli-mucadele-harita-oyunu.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Çevrimdışı tek HTML dosyası indiriliyor!', 'success');
  };

  // ==================== MAIN MENU SCREEN ====================
  if (screen === 'MENU') {
    const completedCount = Object.values(completedLevels).filter(Boolean).length;

    return (
      <div className="min-h-screen bg-[#eff5fb] text-slate-900 flex flex-col">
        {/* Clean Top Bar */}
        <header className="w-full bg-white border-b-2 border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <MiniTurkishFlagIcon className="w-10 h-7 rounded shadow-sm border border-red-200" />
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1e3a5f] whitespace-nowrap">
              Millî Mücadele Harita Oyunu
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={downloadOfflineHtml}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:translate-y-0.5 text-white font-bold text-sm shadow-[0_3px_0_#065f46] whitespace-nowrap shrink-0 transition"
              title="İnternetsiz tek HTML dosyası indir"
            >
              <Download className="w-4 h-4" />
              Tek HTML İndir
            </button>
            <button
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
              className="flex items-center justify-center w-12 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border-2 border-slate-300 transition shrink-0"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleFullscreen}
              aria-label="Tam ekran"
              className="flex items-center gap-2 px-3.5 h-11 rounded-xl bg-[#1e3a5f] hover:bg-[#162d4b] text-white font-bold text-sm transition whitespace-nowrap shrink-0"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden md:inline">{isFullscreen ? 'Çık' : 'Tam Ekran'}</span>
            </button>
          </div>
        </header>

        {/* Centered Menu Workspace */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-7 sm:py-10 flex flex-col justify-center">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#1e3a5f] leading-tight mb-3 text-balance">
              Kurtuluş Yolumuzu Haritada Keşfet
            </h1>
            <p className="text-lg sm:text-xl text-slate-700 font-semibold leading-relaxed">
              Bir bölüm seç, kartları dokunup sürükleyerek doğru yerlere bırak.
              {completedCount > 0 && (
                <span className="text-emerald-700 font-extrabold">
                  {' '}· {completedCount}/4 bölüm tamamlandı
                </span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {LEVELS.map((lvl) => {
              const isDone = !!completedLevels[lvl.id];
              return (
                <button
                  key={lvl.id}
                  onClick={() => startLevel(lvl.id)}
                  style={{
                    borderColor: isDone ? '#059669' : lvl.color,
                    boxShadow: `0 6px 0 ${isDone ? '#047857' : lvl.darkColor}`,
                  }}
                  className="group text-left bg-white rounded-3xl border-[3px] p-6 sm:p-7 flex flex-col justify-between gap-4 hover:-translate-y-1 active:translate-y-1 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      style={{ backgroundColor: isDone ? '#059669' : lvl.color }}
                      className="w-14 h-14 rounded-2xl text-white font-extrabold text-2xl flex items-center justify-center shrink-0 shadow-sm"
                    >
                      {isDone ? <Check className="w-8 h-8 stroke-[3.5]" /> : lvl.id}
                    </div>
                    <span className="text-sm font-extrabold text-slate-500 pt-1 whitespace-nowrap">
                      {isDone ? 'Tamamlandı · Tekrar oyna' : `Bölüm ${lvl.id}`}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 leading-snug mb-1.5">
                      {lvl.title}
                    </h2>
                    <p className="text-base sm:text-lg text-slate-600 font-medium leading-snug">
                      {lvl.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span
                      style={{ color: isDone ? '#047857' : lvl.darkColor }}
                      className="text-lg font-extrabold flex items-center gap-2 group-hover:translate-x-1 transition-transform"
                    >
                      Oyuna Başla
                      <ArrowRight className="w-5 h-5 stroke-[3]" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-slate-600 font-semibold text-base">
            <span className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-red-600" />
              Akıllı tahta ve kalem uyumlu
            </span>
            <span className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-sky-600" />
              Sürükle-bırak veya dokun-yerleştir
            </span>
            <button
              onClick={downloadOfflineHtml}
              className="sm:hidden flex items-center gap-2 text-emerald-700 underline font-bold"
            >
              <Download className="w-4 h-4" />
              Çevrimdışı Tek HTML İndir
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ==================== ACTIVE GAME SCREEN ====================
  const l1Remaining = l1Order.filter((s) => !l1Placed[s.id]);
  const l2Remaining =
    level2Phase === 'occupier'
      ? l2OccOrder.filter((c) => !l2PlacedOcc[c.targetZoneId])
      : l2CmdOrder.filter((c) => !l2PlacedCmd[c.targetZoneId]);
  const l3Remaining = l3Order.filter((h) => !l3Placed[h.id]);
  const placedBattleIdSet = new Set(Object.values(l4PlacedBattles));
  const l4Remaining = l4Order.filter((b) => !placedBattleIdSet.has(b.id));

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#edf3f9] text-slate-900 flex flex-col">
      {/* Compact High-Contrast Game Top Bar */}
      <header className="shrink-0 bg-white border-b-2 border-slate-200 px-3 sm:px-5 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={handleGoHome}
            className="flex items-center gap-1.5 px-3.5 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 active:translate-y-0.5 text-slate-800 border-2 border-slate-300 font-extrabold text-sm sm:text-base whitespace-nowrap shrink-0"
          >
            <Home className="w-5 h-5" />
            <span className="hidden sm:inline">Menü</span>
          </button>
          <div className="min-w-0 flex items-center gap-2">
            <span
              style={{ backgroundColor: levelMeta.color }}
              className="w-8 h-8 rounded-lg text-white font-extrabold text-base flex items-center justify-center shrink-0"
            >
              {levelMeta.id}
            </span>
            <h1 className="text-base sm:text-xl font-extrabold text-[#1e3a5f] truncate">
              {levelMeta.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2.5 pr-1">
            <div className="w-28 h-3.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${(progressInfo.done / progressInfo.total) * 100}%` }}
              />
            </div>
            <span className="text-base font-extrabold text-slate-800 tabular-nums whitespace-nowrap">
              {progressInfo.done}/{progressInfo.total}
            </span>
          </div>

          <button
            onClick={() => resetLevel(currentLevel)}
            aria-label="Yeniden başlat"
            className="flex items-center gap-1.5 px-3 h-11 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 font-extrabold text-sm whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.6]" />
            <span className="hidden lg:inline">Sıfırla</span>
          </button>
          <button
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
            className="flex items-center justify-center w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border-2 border-slate-300 shrink-0"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button
            onClick={toggleFullscreen}
            aria-label="Tam ekran"
            className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#1e3a5f] hover:bg-[#162d4b] text-white shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Single-line Friendly Instruction Strip + Inline Toast */}
      <div className="shrink-0 bg-[#1e3a5f] text-white px-4 py-1.5 flex items-center justify-between gap-3 text-sm sm:text-base font-bold">
        <span className="truncate">{instructionText}</span>
        <span className="md:hidden tabular-nums shrink-0 text-amber-300 font-extrabold">
          {progressInfo.done}/{progressInfo.total}
        </span>
        {feedbackToast && (
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-0.5 rounded-lg font-extrabold text-sm shrink-0 animate-pop-in ${
              feedbackToast.type === 'success'
                ? 'bg-emerald-500 text-white'
                : feedbackToast.type === 'error'
                ? 'bg-rose-500 text-white'
                : 'bg-amber-400 text-slate-950'
            }`}
          >
            {feedbackToast.text}
          </span>
        )}
      </div>

      {/* Mobile Toast Overlay */}
      {feedbackToast && (
        <div
          className={`sm:hidden fixed top-24 left-1/2 -translate-x-1/2 z-[75] px-4 py-2 rounded-xl font-extrabold text-sm shadow-lg border-2 border-white whitespace-nowrap animate-pop-in ${
            feedbackToast.type === 'success'
              ? 'bg-emerald-600 text-white'
              : feedbackToast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-amber-400 text-slate-950'
          }`}
        >
          {feedbackToast.text}
        </div>
      )}

      {/* Main Play Stage (Map + Smartboard Slots) */}
      <main className="flex-1 min-h-0 w-full flex flex-col p-2.5 sm:p-3 gap-2.5">
        {/* Map Container */}
        <div className={`min-h-0 w-full ${currentLevel === 4 ? 'flex-[1.05]' : 'flex-[1.55]'}`}>
          <TurkeyMapStage
            level={currentLevel}
            activeHoverId={hoverDropId}
            selectedCardTargetId={selectedItem?.targetKey || null}
            onTargetTap={handleTargetTap}
            routeStops={LEVEL_1_STOPS}
            placedRouteIds={l1Placed}
            frontZones={LEVEL_2_ZONES}
            placedOccupiers={l2PlacedOcc}
            placedCommanders={l2PlacedCmd}
            level2Phase={level2Phase}
            heroStops={LEVEL_3_HEROES}
            placedHeroIds={l3Placed}
            battleStops={LEVEL_4_BATTLES}
            placedBattleIds={l4PlacedBattles}
            placedOutcomes={l4PlacedOutcomes}
          />
        </div>

        {/* LEVEL 4 Extra-Large Chronological Battle Timeline Slots */}
        {currentLevel === 4 && (
          <section className="shrink-0 bg-white rounded-2xl border-2 border-amber-300 px-3 py-2.5 shadow-sm">
            <div className="grid grid-cols-5 gap-2 sm:gap-3 items-stretch">
              {LEVEL_4_BATTLES.map((slot, idx) => {
                const slotStr = String(slot.order);
                const battleDropId = `battle-slot-${slotStr}`;
                const outcomeDropId = `outcome-slot-${slotStr}`;
                const placedBattle = LEVEL_4_BATTLES.find((b) => b.id === l4PlacedBattles[slotStr]);
                const placedOutcome = l4PlacedOutcomes[slotStr];
                const isBattleHover = hoverDropId === battleDropId;
                const isOutcomeHover = hoverDropId === outcomeDropId;
                const isBattleTarget = !placedBattle && level4Phase === 'battle' && selectedItem?.kind === 'battle';
                const isOutcomeTarget = !placedOutcome && level4Phase === 'outcome' && selectedItem?.kind === 'outcome';

                return (
                  <div key={slot.id} className="flex flex-col gap-1.5 min-w-0">
                    {/* Battle name drop box */}
                    <div
                      data-drop-id={battleDropId}
                      onClick={(e) =>
                        !placedBattle &&
                        level4Phase === 'battle' &&
                        handleTargetTap(battleDropId, e.clientX, e.clientY)
                      }
                      className={`min-h-[66px] sm:min-h-[76px] rounded-xl border-[3px] px-2 py-1.5 flex flex-col items-center justify-center text-center transition ${
                        placedBattle
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : isBattleHover
                          ? 'bg-amber-100 border-amber-600 scale-[1.03]'
                          : isBattleTarget
                          ? 'bg-amber-50 border-dashed border-amber-500 cursor-pointer'
                          : 'bg-slate-50 border-dashed border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-extrabold text-amber-800 leading-none mb-1">
                        {idx === 0 ? '1. (Batı)' : idx === 4 ? "5. (Ankara)" : `${slot.order}. Durak`}
                      </span>
                      {placedBattle ? (
                        <span className="text-xs sm:text-base font-extrabold leading-tight animate-pop-in">
                          {placedBattle.name}
                        </span>
                      ) : (
                        <span className="text-xs sm:text-sm font-bold text-slate-400">
                          Savaş bırak
                        </span>
                      )}
                    </div>

                    {/* Emoji outcome drop box underneath */}
                    <div
                      data-drop-id={outcomeDropId}
                      onClick={(e) =>
                        !placedOutcome &&
                        level4Phase === 'outcome' &&
                        handleTargetTap(outcomeDropId, e.clientX, e.clientY)
                      }
                      className={`h-12 sm:h-14 rounded-xl border-[3px] flex items-center justify-center gap-1 transition ${
                        placedOutcome === 'win'
                          ? 'bg-emerald-100 border-emerald-500'
                          : placedOutcome === 'loss'
                          ? 'bg-amber-100 border-amber-500'
                          : isOutcomeHover
                          ? 'bg-sky-100 border-sky-600 scale-[1.04]'
                          : isOutcomeTarget
                          ? 'bg-sky-50 border-dashed border-sky-500 cursor-pointer'
                          : level4Phase === 'outcome'
                          ? 'bg-white border-dashed border-slate-400'
                          : 'bg-slate-100 border-slate-200 opacity-50'
                      }`}
                    >
                      {placedOutcome ? (
                        <span className="text-2xl sm:text-3xl animate-pop-in leading-none">
                          {placedOutcome === 'win' ? '😊' : '😥'}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-slate-400">
                          {level4Phase === 'outcome' ? 'Yüz bırak' : '—'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom Interactive Card Tray */}
        <section
          aria-label="Sürüklenebilir Kartlar"
          className="shrink-0 bg-white rounded-2xl border-2 border-slate-300 px-3 py-2.5 sm:px-4 sm:py-3 shadow-sm min-h-[116px] flex items-center justify-center"
        >
          {/* LEVEL 1 CARDS */}
          {currentLevel === 1 && (
            <div className="w-full flex flex-wrap items-stretch justify-center gap-2 sm:gap-2.5">
              {l1Remaining.map((stop) => {
                const isSelected = selectedItem?.cardId === stop.id;
                const isShaking = shakingCardId === stop.id;
                const isBeingDragged = activeDrag?.item.cardId === stop.id && activeDrag.moved;
                const itemData: DragItemData = {
                  cardId: stop.id,
                  kind: 'route',
                  targetKey: stop.id,
                  title: stop.shortTitle,
                  subtitle: stop.eventText,
                  accent: '#0284c7',
                };
                return (
                  <div
                    key={stop.id}
                    onPointerDown={(e) => startCardDrag(e, itemData)}
                    className={`drag-card w-[calc(50%-6px)] sm:w-[215px] lg:w-[205px] xl:flex-1 min-h-[76px] px-3 py-2 rounded-xl border-[3px] flex flex-col justify-center ${
                      isSelected
                        ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] -translate-y-0.5'
                        : 'bg-sky-50 border-sky-500 shadow-[0_4px_0_#0369a1] hover:-translate-y-0.5'
                    } ${isShaking ? 'animate-shake-return border-rose-500 bg-rose-50' : ''} ${
                      isBeingDragged ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <div className="text-sm sm:text-base font-extrabold text-sky-950 leading-tight">
                      {stop.shortTitle}
                    </div>
                    <div className="text-xs sm:text-[13px] font-semibold text-slate-700 leading-snug mt-0.5">
                      {stop.eventText}
                    </div>
                  </div>
                );
              })}
              {l1Remaining.length === 0 && (
                <div className="text-xl font-extrabold text-emerald-700 flex items-center gap-2 py-4">
                  <Award className="w-7 h-7" />
                  Tüm duraklar tamamlandı!
                </div>
              )}
            </div>
          )}

          {/* LEVEL 2 CARDS */}
          {currentLevel === 2 && (
            <div className="w-full flex flex-wrap items-stretch justify-center gap-3">
              {l2Remaining.map((card: FrontCard) => {
                const isSelected = selectedItem?.cardId === card.id;
                const isShaking = shakingCardId === card.id;
                const isBeingDragged = activeDrag?.item.cardId === card.id && activeDrag.moved;
                const itemData: DragItemData = {
                  cardId: card.id,
                  kind: 'front',
                  targetKey: card.targetZoneId,
                  title: card.title,
                  subtitle: card.subtitle,
                  badge: card.badgeText,
                  accent: card.accent,
                };
                return (
                  <div
                    key={card.id}
                    onPointerDown={(e) => startCardDrag(e, itemData)}
                    style={{
                      borderColor: isSelected ? '#d97706' : card.accent,
                      boxShadow: `0 4px 0 ${isSelected ? '#b45309' : card.accent}`,
                    }}
                    className={`drag-card min-w-[200px] sm:min-w-[230px] max-w-[300px] flex-1 min-h-[82px] px-4 py-2.5 rounded-xl border-[3px] flex flex-col justify-center ${
                      isSelected ? 'bg-amber-50 -translate-y-0.5' : 'bg-white hover:-translate-y-0.5'
                    } ${isShaking ? 'animate-shake-return border-rose-500 bg-rose-50' : ''} ${
                      isBeingDragged ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ color: card.accent }}
                        className="text-xs font-extrabold uppercase tracking-wide"
                      >
                        {card.badgeText}
                      </span>
                      <span className="text-lg leading-none">
                        {card.phase === 'occupier' ? '⚔️' : '🛡️'}
                      </span>
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight mt-0.5">
                      {card.title}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-600">
                      {card.subtitle}
                    </div>
                  </div>
                );
              })}
              {l2Remaining.length === 0 && (
                <div className="text-xl font-extrabold text-emerald-700 flex items-center gap-2 py-4">
                  <MiniTurkishFlagIcon className="w-8 h-6 rounded" />
                  Bütün cepheler kurtarıldı!
                </div>
              )}
            </div>
          )}

          {/* LEVEL 3 CARDS */}
          {currentLevel === 3 && (
            <div className="w-full flex flex-wrap items-stretch justify-center gap-2 sm:gap-2.5">
              {l3Remaining.map((hero) => {
                const isSelected = selectedItem?.cardId === hero.id;
                const isShaking = shakingCardId === hero.id;
                const isBeingDragged = activeDrag?.item.cardId === hero.id && activeDrag.moved;
                const itemData: DragItemData = {
                  cardId: hero.id,
                  kind: 'hero',
                  targetKey: hero.id,
                  title: hero.heroName,
                  subtitle: hero.clue,
                  accent: '#059669',
                };
                return (
                  <div
                    key={hero.id}
                    onPointerDown={(e) => startCardDrag(e, itemData)}
                    className={`drag-card w-[calc(50%-6px)] sm:w-[215px] lg:w-[205px] xl:flex-1 min-h-[78px] px-3 py-2 rounded-xl border-[3px] flex flex-col justify-center ${
                      isSelected
                        ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] -translate-y-0.5'
                        : 'bg-emerald-50 border-emerald-600 shadow-[0_4px_0_#047857] hover:-translate-y-0.5'
                    } ${isShaking ? 'animate-shake-return border-rose-500 bg-rose-50' : ''} ${
                      isBeingDragged ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <div className="text-sm sm:text-base font-extrabold text-emerald-950 leading-tight">
                      {hero.heroName}
                    </div>
                    <div className="text-xs sm:text-[13px] font-semibold text-slate-700 leading-snug mt-0.5">
                      {hero.clue}
                    </div>
                  </div>
                );
              })}
              {l3Remaining.length === 0 && (
                <div className="text-xl font-extrabold text-emerald-700 flex items-center gap-2 py-4">
                  <Award className="w-7 h-7" />
                  Tüm kahramanlarımız şehirleriyle buluştu!
                </div>
              )}
            </div>
          )}

          {/* LEVEL 4 CARDS */}
          {currentLevel === 4 && level4Phase === 'battle' && (
            <div className="w-full flex flex-wrap items-stretch justify-center gap-2.5 sm:gap-3">
              {l4Remaining.map((battle) => {
                const isSelected = selectedItem?.cardId === battle.id;
                const isShaking = shakingCardId === battle.id;
                const isBeingDragged = activeDrag?.item.cardId === battle.id && activeDrag.moved;
                const itemData: DragItemData = {
                  cardId: battle.id,
                  kind: 'battle',
                  targetKey: `battle-slot-${battle.order}`,
                  title: battle.name,
                  subtitle: battle.date,
                  accent: '#d97706',
                };
                return (
                  <div
                    key={battle.id}
                    onPointerDown={(e) => startCardDrag(e, itemData)}
                    className={`drag-card min-w-[165px] flex-1 max-w-[240px] min-h-[76px] px-4 py-2 rounded-xl border-[3px] flex flex-col items-center justify-center text-center ${
                      isSelected
                        ? 'bg-amber-100 border-amber-600 shadow-[0_4px_0_#b45309] -translate-y-0.5'
                        : 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#b45309] hover:-translate-y-0.5'
                    } ${isShaking ? 'animate-shake-return border-rose-500 bg-rose-50' : ''} ${
                      isBeingDragged ? 'opacity-30' : 'opacity-100'
                    }`}
                  >
                    <div className="text-base sm:text-lg font-extrabold text-amber-950 leading-tight">
                      {battle.name}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-amber-800 mt-0.5">
                      {battle.date}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {currentLevel === 4 && level4Phase === 'outcome' && (
            <div className="w-full flex flex-wrap items-center justify-center gap-5 py-1">
              {winsRemaining > 0 && (
                <div
                  onPointerDown={(e) =>
                    startCardDrag(e, {
                      cardId: 'face-win',
                      kind: 'outcome',
                      targetKey: 'outcome-win',
                      title: 'Gülen Yüz (Zafer)',
                      emoji: '😊',
                      outcomeValue: 'win',
                      accent: '#059669',
                    })
                  }
                  className={`drag-card min-w-[220px] px-6 py-3 rounded-2xl border-[3px] flex items-center justify-center gap-3 ${
                    selectedItem?.cardId === 'face-win'
                      ? 'bg-emerald-100 border-emerald-700 shadow-[0_5px_0_#065f46] -translate-y-0.5'
                      : 'bg-emerald-50 border-emerald-500 shadow-[0_5px_0_#047857]'
                  } ${shakingCardId === 'face-win' ? 'animate-shake-return border-rose-500 bg-rose-50' : ''}`}
                >
                  <span className="text-4xl leading-none">😊</span>
                  <div className="text-left">
                    <div className="text-lg font-extrabold text-emerald-950 leading-tight">
                      Kazandık!
                    </div>
                    <div className="text-sm font-bold text-emerald-800 tabular-nums">
                      Kalan: {winsRemaining}
                    </div>
                  </div>
                </div>
              )}

              {lossesRemaining > 0 && (
                <div
                  onPointerDown={(e) =>
                    startCardDrag(e, {
                      cardId: 'face-loss',
                      kind: 'outcome',
                      targetKey: 'outcome-loss',
                      title: 'Üzgün Yüz (Geri Çekilme)',
                      emoji: '😥',
                      outcomeValue: 'loss',
                      accent: '#d97706',
                    })
                  }
                  className={`drag-card min-w-[220px] px-6 py-3 rounded-2xl border-[3px] flex items-center justify-center gap-3 ${
                    selectedItem?.cardId === 'face-loss'
                      ? 'bg-amber-100 border-amber-700 shadow-[0_5px_0_#92400e] -translate-y-0.5'
                      : 'bg-amber-50 border-amber-500 shadow-[0_5px_0_#b45309]'
                  } ${shakingCardId === 'face-loss' ? 'animate-shake-return border-rose-500 bg-rose-50' : ''}`}
                >
                  <span className="text-4xl leading-none">😥</span>
                  <div className="text-left">
                    <div className="text-lg font-extrabold text-amber-950 leading-tight">
                      Geri Çekildik
                    </div>
                    <div className="text-sm font-bold text-amber-800 tabular-nums">
                      Kalan: {lossesRemaining}
                    </div>
                  </div>
                </div>
              )}

              {winsRemaining === 0 && lossesRemaining === 0 && (
                <div className="text-xl font-extrabold text-emerald-700 flex items-center gap-2 py-3">
                  <Award className="w-7 h-7" />
                  Batı Cephesi zaferle tamamlandı!
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Floating Dragged Card Following Finger / Smartboard Pen */}
      {activeDrag && activeDrag.moved && (
        <div
          className="fixed z-[95] pointer-events-none"
          style={{
            left: activeDrag.x,
            top: activeDrag.y,
            transform: 'translate(-50%, -60%) scale(1.06) rotate(-1.5deg)',
          }}
        >
          <div
            style={{ borderColor: activeDrag.item.accent }}
            className="px-4 py-2.5 rounded-2xl bg-white border-[3.5px] shadow-2xl min-w-[180px] max-w-[260px] text-center"
          >
            {activeDrag.item.emoji ? (
              <div className="flex items-center justify-center gap-2">
                <span className="text-4xl leading-none">{activeDrag.item.emoji}</span>
                <span className="text-lg font-extrabold text-slate-900">
                  {activeDrag.item.outcomeValue === 'win' ? 'Kazandık!' : 'Geri Çekildik'}
                </span>
              </div>
            ) : (
              <>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                  {activeDrag.item.title}
                </div>
                {activeDrag.item.subtitle && (
                  <div className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5 leading-snug">
                    {activeDrag.item.subtitle}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Star / Check Visual Feedback Bursts */}
      <FeedbackBursts bursts={bursts} />

      {/* Confetti Celebration */}
      <ConfettiOverlay active={showVictoryModal} />

      {/* Victory Modal */}
      {showVictoryModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-pop-in bg-white rounded-3xl border-[4px] border-emerald-500 shadow-2xl max-w-lg w-full p-7 sm:p-9 text-center">
            <div className="flex items-center justify-center mb-4">
              <MiniTurkishFlagIcon className="w-20 h-14 rounded-lg shadow-md border-2 border-red-200 animate-soft-bounce" />
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-emerald-700 mb-2">
              Tebrikler!
            </h2>
            <p className="text-xl font-bold text-slate-800 mb-6 leading-snug">
              &ldquo;{levelMeta.title}&rdquo; bölümünü başarıyla tamamladın!
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              {currentLevel < 4 ? (
                <button
                  onClick={() => startLevel((currentLevel + 1) as LevelId)}
                  className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg shadow-[0_4px_0_#065f46] active:translate-y-0.5"
                >
                  Sonraki Bölüm
                  <ArrowRight className="w-5 h-5 stroke-[3]" />
                </button>
              ) : (
                <button
                  onClick={handleGoHome}
                  className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg shadow-[0_4px_0_#065f46] active:translate-y-0.5"
                >
                  <Award className="w-5 h-5" />
                  Tüm Bölümler
                </button>
              )}

              <button
                onClick={() => resetLevel(currentLevel)}
                className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 font-extrabold text-lg"
              >
                <RotateCcw className="w-5 h-5" />
                Tekrar Oyna
              </button>

              {currentLevel < 4 && (
                <button
                  onClick={handleGoHome}
                  className="flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border-2 border-slate-300 font-extrabold text-base"
                >
                  <ArrowLeft className="w-5 h-5" />
                  Menü
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
