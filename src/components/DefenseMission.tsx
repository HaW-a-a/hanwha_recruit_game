import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Target, ArrowLeft, Crosshair } from 'lucide-react';
import { MissionProps } from '../types';

interface Projectile {
  id: number;
  x: number;
  y: number;
  speed: number;
}

export const DefenseMission: React.FC<MissionProps> = ({ onComplete, onExit }) => {
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(100);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameOver, setGameOver] = useState(false);
  const [success, setSuccess] = useState(false);
  const [flash, setFlash] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  useEffect(() => {
    if (gameOver) return;

    const spawnInterval = setInterval(() => {
      const newProjectile: Projectile = {
        id: nextId.current++,
        x: Math.random() * 80 + 10,
        y: -10,
        speed: 1 + Math.random() * 2 + score / 500,
      };
      setProjectiles(prev => [...prev, newProjectile]);
    }, 1200 - Math.min(score, 800));

    const moveInterval = setInterval(() => {
      let hitCount = 0;
      setProjectiles(prev => {
        const next = prev.map(p => ({ ...p, y: p.y + p.speed }));
        const hitting = next.filter(p => p.y > 90);
        hitCount = hitting.length;
        return next.filter(p => p.y <= 90);
      });

      if (hitCount > 0) {
        setHealth(h => {
          const nextH = Math.max(0, h - hitCount * 10);
          if (nextH === 0) setGameOver(true);
          return nextH;
        });
        setFlash(true);
        setTimeout(() => setFlash(false), 100);
      }
    }, 50);

    const timerInterval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setSuccess(true);
          setGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(moveInterval);
      clearInterval(timerInterval);
    };
  }, [score, gameOver, success]);

  const handleIntercept = (id: number) => {
    setProjectiles(prev => prev.filter(p => p.id !== id));
    setScore(s => s + 100);
  };

  return (
    <div className="fixed inset-0 bg-tactical-black text-[#E0E0E0] overflow-hidden flex flex-col font-mono border-8 border-[#1A1A1A]" ref={containerRef}>
      {/* HUD Header */}
      <header className={`tactical-header transition-colors duration-200 ${flash ? 'bg-red-950/50 border-red-500' : ''}`}>
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="p-2 hover:bg-white/5 rounded-sm transition-colors mr-2">
            <ArrowLeft className="w-5 h-5 text-hanwha-orange" />
          </button>
          <div className="text-lg font-bold tracking-[0.2em] text-hanwha-orange uppercase">K9-자주포 전술 지휘 본부</div>
        </div>
        <div className="flex gap-12 text-[11px] opacity-80">
          <div className="text-right">
            <div className="text-hanwha-orange opacity-50 uppercase text-[9px]">남은 시간</div>
            <div className="text-white text-xl tracking-tighter">{timeLeft}s</div>
          </div>
          <div className="text-right">
            <div className="text-hanwha-orange opacity-50 uppercase text-[9px]">격추 수</div>
            <div className="text-white text-xl tracking-tighter">{(score / 100).toFixed(0)}</div>
          </div>
          <div className="text-right">
            <div className="text-hanwha-orange opacity-50 uppercase text-[9px]">전투 점수</div>
            <div className="text-white text-xl tracking-tighter">{score.toLocaleString()}</div>
          </div>
        </div>
      </header>

      <main className="flex-1 relative overflow-hidden bg-[radial-gradient(circle_at_center,_#111111_0%,_#000000_100%)]">
        {/* Tactical Grid */}
        <div className="absolute inset-0 tactical-grid pointer-events-none" />
        
        {/* Background Image Accent */}
        <div 
            className="absolute inset-x-0 bottom-0 h-1/2 opacity-10 bg-cover bg-bottom pointer-events-none"
            style={{ backgroundImage: "url('/assets/images/k9_thunder_artillery_1784252377159.jpg')" }}
        />

        {/* Projectiles */}
        {projectiles.map(p => (
          <motion.button
            key={p.id}
            onClick={() => handleIntercept(p.id)}
            className="absolute z-30 group"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            <div className="relative">
              <Crosshair className="w-10 h-10 text-hanwha-orange animate-pulse group-hover:text-white transition-colors" />
              <div className="absolute top-full left-1/2 -translate-x-1/2 text-[9px] text-hanwha-orange mt-2 bg-black/80 px-2 py-0.5 rounded-sm border border-hanwha-orange/20 whitespace-nowrap">
                표적_조준_{p.id}
              </div>
              {/* Tactical brackets */}
              <div className="absolute -inset-2 border border-hanwha-orange/20 rounded-sm group-hover:border-white transition-colors" />
            </div>
          </motion.button>
        ))}

        {/* Defense Perimeter */}
        <div className="absolute bottom-[10%] inset-x-0 h-[2px] bg-hanwha-orange/10 flex items-center justify-center">
           <div className="px-4 bg-tactical-black text-[9px] text-hanwha-orange uppercase tracking-[0.5em] font-bold">방어 저지선 Alpha</div>
        </div>
        
        {/* Integrity Stats */}
        <div className="absolute bottom-12 right-12 flex flex-col items-end">
            <div className="text-[10px] text-hanwha-orange mb-2 uppercase tracking-widest">기지 무결성</div>
            <div className="w-72 h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <motion.div 
                    className={`h-full ${health > 30 ? 'bg-hanwha-orange' : 'bg-red-500 animate-pulse'} shadow-[0_0_10px_rgba(242,125,38,0.4)]`}
                    animate={{ width: `${health}%` }}
                />
            </div>
            <div className="mt-2 text-2xl font-mono tracking-tighter">{health}%</div>
        </div>

        {/* Tactical Feed */}
        <aside className="absolute top-12 left-12 w-64 space-y-4">
            <div className="bg-black/40 border border-white/5 p-5 backdrop-blur-md relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-hanwha-orange/40" />
                <div className="text-[10px] text-hanwha-orange mb-1 uppercase tracking-widest">활성 위협</div>
                <div className="text-3xl font-mono tracking-tighter">{projectiles.length}</div>
            </div>
            <div className="bg-black/40 border border-white/5 p-5 backdrop-blur-md relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-green-500/40" />
                <div className="text-[10px] text-hanwha-orange mb-1 uppercase tracking-widest">시스템 상태</div>
                <div className="text-[10px] text-green-400 font-bold uppercase tracking-[0.2em]">방어망 동기화 완료</div>
            </div>
            <div className="p-3 bg-black/60 border border-white/5 text-[9px] font-mono opacity-50 uppercase leading-tight">
              [CMD] Redback IFV 전방 배치 완료.<br/>
              [CMD] K9 자주포 정밀 타격 준비.
            </div>
        </aside>
      </main>

      <AnimatePresence>
        {gameOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-tactical-black/95 backdrop-blur-xl z-50 flex items-center justify-center p-8"
          >
            <div className="text-center max-w-sm border border-white/5 bg-tactical-gray p-10 rounded-sm relative">
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-hanwha-orange" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-hanwha-orange" />
              
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-8 border ${success ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
                {success ? <Shield className="w-8 h-8 text-green-500" /> : <Target className="w-8 h-8 text-red-500" />}
              </div>
              
              <h2 className="text-3xl font-bold tracking-[0.2em] mb-4 uppercase">
                {success ? (
                  <span className="text-green-500">임무 성공 (SUCCESS)</span>
                ) : (
                  <span className="text-red-500">임무 실패 (FAILED)</span>
                )}
              </h2>
              <p className="text-xs text-white/50 mb-8 font-mono leading-relaxed uppercase tracking-tighter italic">
                {success 
                  ? '기지 방어 임무를 완수했습니다. 모든 적 위협이 제거되었으며, K9 자주포의 정밀 타격 능력이 입증되었습니다.'
                  : '기지 방어망이 붕괴되었습니다. K9 자주포 및 레드백 IFV의 화력 지원이 차단되었으며, 추가 위협을 저지하지 못했습니다.'}
              </p>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-black/60 border border-white/5 p-5 text-center">
                  <div className="text-[9px] text-hanwha-orange mb-1 uppercase">최종 점수</div>
                  <div className="text-3xl font-mono tracking-tighter text-white">{score.toLocaleString()}</div>
                </div>
                <div className="bg-black/60 border border-white/5 p-5 text-center">
                  <div className="text-[9px] text-hanwha-orange mb-1 uppercase">방어 효율</div>
                  <div className="text-3xl font-mono tracking-tighter text-white">{Math.round(score / (nextId.current * 100) * 100 || 0)}%</div>
                </div>
              </div>
              
              <button 
                onClick={() => onComplete(score)}
                className="w-full py-4 bg-hanwha-orange text-black font-bold text-xs tracking-widest hover:brightness-110 active:scale-95 transition-all"
              >
                데이터 동기화 완료
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
