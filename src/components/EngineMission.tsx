import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, Settings, ArrowLeft, Zap, CheckCircle2 } from 'lucide-react';
import { MissionProps } from '../types';

export const EngineMission: React.FC<MissionProps> = ({ onComplete, onExit }) => {
  const [stage, setStage] = useState(0);
  const [position, setPosition] = useState(0);
  const [direction, setDirection] = useState(1);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [success, setSuccess] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const TOTAL_STAGES = 10;
  const SPEED = 2 + stage * 0.5;

  useEffect(() => {
    if (gameOver || success) return;

    const interval = setInterval(() => {
      setPosition(p => {
        const next = p + direction * SPEED;
        if (next > 100 || next < 0) {
          setDirection(d => -d);
          return p + -direction * SPEED;
        }
        return next;
      });
    }, 16);

    return () => clearInterval(interval);
  }, [direction, stage, gameOver, success, SPEED]);

  const handleAssemble = () => {
    const accuracy = Math.abs(50 - position);
    
    if (accuracy < 10) {
      const stageScore = Math.round((10 - accuracy) * 100);
      setScore(s => s + stageScore);
      setFeedback('PERFECT MATCH');
      
      if (stage + 1 >= TOTAL_STAGES) {
        setSuccess(true);
      } else {
        setStage(s => s + 1);
        setPosition(Math.random() * 100);
      }
    } else {
      setFeedback('ASSEMBLY ERROR');
      setGameOver(true);
    }

    setTimeout(() => setFeedback(null), 1000);
  };

  return (
    <div className="fixed inset-0 bg-tactical-black text-[#E0E0E0] overflow-hidden flex flex-col font-mono border-8 border-[#1A1A1A]">
      {/* HUD Header */}
      <header className="tactical-header">
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="p-2 hover:bg-white/5 rounded-sm transition-colors mr-2">
            <ArrowLeft className="w-5 h-5 text-hanwha-orange" />
          </button>
          <div className="text-lg font-bold tracking-[0.2em] text-hanwha-orange uppercase">항공 엔진 사업부 // 조립실</div>
        </div>
        <div className="flex gap-12 text-[11px] opacity-80">
          <div className="text-right">
            <div className="text-hanwha-orange opacity-50 uppercase text-[9px]">단계</div>
            <div className="text-white text-xl tracking-tighter">{stage + 1} / {TOTAL_STAGES}</div>
          </div>
          <div className="text-right">
            <div className="text-hanwha-orange opacity-50 uppercase text-[9px]">동기화율</div>
            <div className="text-white text-xl tracking-tighter">{score}</div>
          </div>
        </div>
      </header>

      <main className="flex-1 relative flex flex-col items-center justify-center p-8 bg-[radial-gradient(circle_at_center,_#111111_0%,_#000000_100%)]">
        {/* Tactical Grid */}
        <div className="absolute inset-0 tactical-grid pointer-events-none" />

        {/* Progress Stepper */}
        <div className="absolute top-12 flex gap-3">
            {[...Array(TOTAL_STAGES)].map((_, i) => (
                <div 
                    key={i}
                    className={`w-10 h-1 transition-all duration-500 ${i < stage ? 'bg-hanwha-orange glow-orange' : i === stage ? 'bg-white/40 animate-pulse' : 'bg-white/5'}`}
                />
            ))}
        </div>

        {/* Visual Engine Core */}
        <div className="relative mb-24">
            <div className="absolute -inset-12 border border-hanwha-orange/5 rounded-full animate-spin-slow" />
            <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 10 / SPEED, repeat: Infinity, ease: 'linear' }}
                className="w-80 h-80 rounded-full border-2 border-white/5 flex items-center justify-center relative p-8 bg-black/40 backdrop-blur-sm"
            >
                <img 
                    src="/src/assets/images/aviation_jet_engine_1784252387378.jpg" 
                    className="w-full h-full rounded-full object-cover opacity-60"
                    alt="Core"
                    referrerPolicy="no-referrer"
                />
                {/* Center point overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-hanwha-orange/10 to-transparent" />
                <div className="absolute w-4 h-4 bg-hanwha-orange rounded-full glow-orange" />
            </motion.div>
            
            <AnimatePresence>
                {feedback && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`absolute -bottom-20 left-1/2 -translate-x-1/2 text-sm font-bold tracking-[0.5em] uppercase ${feedback.includes('ERROR') ? 'text-red-500' : 'text-hanwha-orange'}`}
                    >
                        {feedback === 'PERFECT MATCH' ? '완벽한 정렬!' : 
                         feedback === 'ASSEMBLY ERROR' ? '조립 오류!' : feedback}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        {/* Synchronization Bar */}
        <div className="w-full max-w-xl p-10 bg-tactical-gray border border-white/5 rounded-sm relative group">
            <div className="absolute -top-1 -left-1 w-3 h-3 border-t border-l border-hanwha-orange/40" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b border-r border-hanwha-orange/40" />
            
            <div className="text-center mb-10">
                <span className="text-[10px] text-hanwha-orange/50 uppercase tracking-[0.5em] font-bold">정렬 컨트롤러 Alpha</span>
            </div>

            <div className="h-1 bg-white/5 w-full relative mb-12">
                {/* Center Sync Target */}
                <div className="absolute left-1/2 -translate-x-1/2 h-8 -top-3.5 w-24 bg-hanwha-orange/5 border-x border-hanwha-orange/30 backdrop-blur-sm" />
                
                {/* Moving Indicator */}
                <motion.div 
                    className="absolute h-10 -top-4.5 w-1 bg-hanwha-orange shadow-[0_0_15px_#F27D26] z-10"
                    animate={{ left: `${position}%` }}
                />
            </div>

            <button 
                onClick={handleAssemble}
                disabled={gameOver || success}
                className="w-full py-6 bg-hanwha-orange text-black font-bold text-xs tracking-[0.4em] hover:brightness-110 active:scale-[0.98] transition-all uppercase shadow-[0_0_20px_rgba(242,125,38,0.2)]"
            >
                컴포넌트 정렬 실행
            </button>
        </div>

        {/* Tactical Feed Side */}
        <div className="absolute bottom-12 left-12 flex gap-12">
            <div className="flex flex-col">
                <span className="text-[9px] text-hanwha-orange/50 mb-1 uppercase tracking-widest font-bold">열 동기화</span>
                <span className="text-2xl tracking-tighter">98.4 K</span>
            </div>
            <div className="flex flex-col">
                <span className="text-[9px] text-hanwha-orange/50 mb-1 uppercase tracking-widest font-bold">압축기 RPM</span>
                <span className="text-2xl tracking-tighter">{(SPEED * 1000).toFixed(0)}</span>
            </div>
        </div>
      </main>

      {/* Overlays */}
      <AnimatePresence>
        {(gameOver || success) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-tactical-black/95 backdrop-blur-xl z-50 flex items-center justify-center p-8"
          >
            <div className="text-center max-w-sm border border-white/5 bg-tactical-gray p-10 rounded-sm relative">
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-hanwha-orange" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-hanwha-orange" />
              
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-8 border ${success ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
                {success ? <CheckCircle2 className="w-8 h-8 text-green-500" /> : <Zap className="w-8 h-8 text-red-500" />}
              </div>
              
              <h2 className="text-3xl font-light tracking-[0.2em] mb-4 uppercase">
                {success ? '조립 인증 완료' : '치명적 결함 발생'}
              </h2>
              <p className="text-xs text-white/50 mb-8 font-mono leading-relaxed uppercase tracking-tighter italic">
                {success 
                  ? '모든 엔진 구성 요소가 완벽하게 동기화되었습니다. 차세대 추진체 프레임에 즉시 배포 가능합니다.' 
                  : '최종 동기화 과정에서 구성 요소 정렬 불량이 감지되었습니다. 구조적 결함으로 인해 조립이 중단되었습니다.'}
              </p>
              
              <div className="mb-8 p-6 bg-black/60 border border-white/5">
                <div className="text-[9px] text-hanwha-orange uppercase mb-1">정밀도 점수</div>
                <div className="text-5xl font-mono tracking-tighter text-white">{score}</div>
              </div>

              <button 
                onClick={() => onComplete(score)}
                className="w-full py-4 bg-hanwha-orange text-black font-bold text-xs tracking-widest hover:brightness-110 active:scale-95 transition-all"
              >
                결과 보고서 제출
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
