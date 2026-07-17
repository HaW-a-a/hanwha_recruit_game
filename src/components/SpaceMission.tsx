import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Rocket, AlertTriangle, ArrowLeft } from 'lucide-react';
import { MissionProps } from '../types';

export const SpaceMission: React.FC<MissionProps> = ({ onComplete, onExit }) => {
  const [altitude, setAltitude] = useState(0);
  const [thrust, setThrust] = useState(50);
  const [targetThrust, setTargetThrust] = useState(50);
  const [velocity, setVelocity] = useState(0);
  const [fuel, setFuel] = useState(100);
  const [status, setStatus] = useState<'IDLE' | 'LAUNCHED' | 'FAILED' | 'SUCCESS'>('IDLE');
  const [shake, setShake] = useState(0);
  
  const gameLoopRef = useRef<number>(null!);
  const lastTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    if (status === 'LAUNCHED') {
      const loop = (time: number) => {
        const delta = (time - lastTimeRef.current) / 1000;
        lastTimeRef.current = time;

        setTargetThrust(t => {
          const noise = Math.sin(time / 500) * 10;
          return 50 + noise;
        });

        const thrustDiff = Math.abs(thrust - targetThrust);
        const isStable = thrustDiff < 10;

        if (fuel <= 0) {
          setStatus('FAILED');
          return;
        }

        setFuel(f => Math.max(0, f - delta * 5));
        setVelocity(v => {
          const accel = isStable ? 50 : -20;
          return Math.max(0, v + accel * delta);
        });

        setAltitude(a => {
          const nextA = a + velocity * delta;
          if (nextA >= 1000) {
            setStatus('SUCCESS');
            onComplete(Math.round(fuel * 10));
            return 1000;
          }
          return nextA;
        });

        setShake(isStable ? 1 : 5);

        gameLoopRef.current = requestAnimationFrame(loop);
      };
      gameLoopRef.current = requestAnimationFrame(loop);
    } else {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    }

    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [status, thrust, targetThrust, velocity, fuel, onComplete]);

  const handleThrustChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setThrust(parseInt(e.target.value));
  };

  return (
    <div className="fixed inset-0 bg-tactical-black text-[#E0E0E0] flex flex-col overflow-hidden border-8 border-[#1A1A1A]">
      {/* HUD Header */}
      <header className="tactical-header">
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="p-2 hover:bg-white/5 rounded-sm transition-colors mr-2">
            <ArrowLeft className="w-5 h-5 text-hanwha-orange" />
          </button>
          <div className="text-lg font-bold tracking-[0.2em] text-hanwha-orange uppercase">누리호-IV 발사 통제소</div>
        </div>
        <div className="flex gap-12 font-mono text-[11px] opacity-80">
          <div className="text-right">
            <div className="text-hanwha-orange opacity-50 uppercase text-[9px]">미션 타이머</div>
            <div className="text-white">T + {Math.floor(altitude / 10).toString().padStart(2, '0')}:{(altitude % 10).toFixed(0).padStart(2, '0')}</div>
          </div>
          <div className="text-right">
            <div className="text-hanwha-orange opacity-50 uppercase text-[9px]">원격 측정</div>
            <div className={status === 'LAUNCHED' ? 'text-green-500' : 'text-yellow-500'}>{status === 'LAUNCHED' ? '활성화' : '대기중'}</div>
          </div>
        </div>
      </header>

      <div className="flex-1 relative flex overflow-hidden">
        {/* Tactical Grid */}
        <div className="absolute inset-0 tactical-grid pointer-events-none" />
        
        {/* Left Data Side */}
        <aside className="w-[300px] border-r border-white/5 flex flex-col p-8 bg-tactical-gray relative z-10">
          <div className="space-y-10">
            <div>
              <label className="text-[10px] font-mono text-hanwha-orange uppercase tracking-widest mb-2 block border-b border-tactical-border pb-1">고도</label>
              <div className="text-5xl font-mono tracking-tighter">
                {altitude.toFixed(2)}<span className="text-xs text-white/30 ml-2">KM</span>
              </div>
            </div>
            
            <div>
              <label className="text-[10px] font-mono text-hanwha-orange uppercase tracking-widest mb-2 block border-b border-tactical-border pb-1">속도</label>
              <div className="text-5xl font-mono tracking-tighter">
                {velocity.toFixed(0)}<span className="text-xs text-white/30 ml-2">M/S</span>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-hanwha-orange uppercase tracking-widest mb-3 block border-b border-tactical-border pb-1">추진제 잔량</label>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-hanwha-orange shadow-[0_0_10px_#F27D26]"
                  animate={{ width: `${fuel}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-[10px] font-mono opacity-50">
                <span>예비 연료</span>
                <span>{fuel.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="mt-auto p-4 border border-white/5 bg-black/40 rounded-sm">
            <p className="text-[9px] font-mono opacity-50 italic leading-tight">
              비행 컴퓨터가 최적의 궤적을 계산 중입니다. 2단 점화가 확인되었습니다.
            </p>
          </div>
        </aside>

        {/* Center Launch Stage */}
        <div className="flex-1 relative flex items-center justify-center p-12 bg-[radial-gradient(circle_at_center,_#111111_0%,_#000000_100%)]">
          {/* Atmosphere Animation */}
          <div className="absolute inset-0 overflow-hidden opacity-20 pointer-events-none">
            <motion.div 
                className="absolute inset-x-0 h-[3000px] bottom-0 bg-gradient-to-t from-blue-500/20 via-blue-950/40 to-transparent"
                animate={{ y: altitude * 3 }}
             />
          </div>

          <motion.div
            animate={{ 
              x: status === 'LAUNCHED' ? [0, -shake, shake, 0] : 0,
            }}
            transition={{ repeat: Infinity, duration: 0.1 }}
            className="relative z-20 flex flex-col items-center"
          >
            <div className="relative group">
              <img 
                src="/src/assets/images/nuri_rocket_launch_1784252364863.jpg" 
                alt="Nuri Rocket" 
                className="w-48 h-64 object-cover rounded-sm border border-white/10 group-hover:border-hanwha-orange/50 transition-colors shadow-2xl"
                referrerPolicy="no-referrer"
              />
              {status === 'LAUNCHED' && (
                <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-12 flex flex-col items-center">
                  <motion.div 
                    className="w-full bg-gradient-to-b from-hanwha-orange to-transparent blur-sm"
                    animate={{ height: [60, 120, 60] }}
                    transition={{ repeat: Infinity, duration: 0.2 }}
                  />
                  <div className="w-24 h-24 rounded-full bg-hanwha-orange/10 blur-xl animate-pulse" />
                </div>
              )}
              {/* Tactical Brackets */}
              <div className="absolute -top-4 -left-4 w-8 h-8 border-t-2 border-l-2 border-hanwha-orange/40" />
              <div className="absolute -bottom-4 -right-4 w-8 h-8 border-b-2 border-r-2 border-hanwha-orange/40" />
            </div>
            
            <div className="mt-12 text-center">
               <h2 className="text-3xl font-light tracking-[0.5em]">NURI-IV</h2>
               <p className="text-hanwha-orange text-[10px] mt-2 uppercase tracking-[0.5em] font-bold">
                 {status === 'IDLE' ? '발사 전 대기' : '동력 상승 중'}
               </p>
            </div>
          </motion.div>
        </div>

        {/* Right Controller Side */}
        <aside className="w-[300px] border-l border-white/5 flex flex-col p-8 bg-tactical-gray relative z-10">
          <h3 className="text-[10px] text-hanwha-orange uppercase tracking-widest mb-8 border-b border-tactical-border pb-1">추진력 동기화</h3>
          
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative h-80 flex justify-center items-center group">
              <div className="h-full w-2 bg-white/5 rounded-full relative">
                {/* Visual Glow */}
                <motion.div 
                   className="absolute bottom-0 w-full bg-hanwha-orange shadow-[0_0_20px_#F27D26]"
                   animate={{ height: `${thrust}%` }}
                />
                {/* Optimal Range Brackets */}
                <motion.div 
                  className="absolute w-12 -left-5 bg-hanwha-orange/10 border-y border-hanwha-orange shadow-[0_0_10px_rgba(242,125,38,0.2)]"
                  animate={{ bottom: `${targetThrust - 5}%`, height: '10%' }}
                />
              </div>
              
              <input 
                type="range"
                min="0"
                max="100"
                value={thrust}
                onChange={handleThrustChange}
                className="absolute -rotate-90 w-80 translate-x-12 h-2 opacity-0 cursor-pointer z-20"
              />
            </div>
            <p className="text-[9px] font-mono opacity-50 mt-12 text-center uppercase tracking-widest leading-relaxed">
              추진력을 동기화 구역 내로<br/>유지하여 가속하십시오
            </p>
          </div>

          <div className="mt-auto space-y-4">
             {status === 'IDLE' ? (
                <button 
                  onClick={() => setStatus('LAUNCHED')}
                  className="w-full py-4 bg-hanwha-orange text-black font-bold text-xs tracking-[0.2em] hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(242,125,38,0.2)]"
                >
                  엔진 점화 시작
                </button>
             ) : (
                <div className="p-4 border border-hanwha-orange/20 bg-hanwha-orange/5 text-center">
                  <div className="text-[10px] text-hanwha-orange mb-1 uppercase tracking-widest">현재 출력</div>
                  <div className="text-2xl font-mono">{thrust}%</div>
                </div>
             )}
             <button 
                onClick={onExit}
                className="w-full py-3 border border-hanwha-orange/40 text-hanwha-orange font-bold text-[10px] tracking-widest hover:bg-hanwha-orange/5 transition-all"
              >
                비상 중단 (ABORT)
              </button>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {(status === 'SUCCESS' || status === 'FAILED') && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-tactical-black/95 backdrop-blur-xl z-50 flex items-center justify-center p-8"
          >
            <div className="text-center max-w-sm border border-white/5 bg-tactical-gray p-10 rounded-sm relative">
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-hanwha-orange" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-hanwha-orange" />
              
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-8 border ${status === 'SUCCESS' ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
                {status === 'SUCCESS' ? <Rocket className="w-8 h-8 text-green-500" /> : <AlertTriangle className="w-8 h-8 text-red-500" />}
              </div>
              
              <h2 className="text-3xl font-light tracking-[0.2em] mb-4 uppercase">
                {status === 'SUCCESS' ? '궤도 진입 성공' : '미션 실패'}
              </h2>
              <p className="text-xs text-white/50 mb-8 font-mono leading-relaxed uppercase tracking-tighter">
                {status === 'SUCCESS' 
                  ? '누리호-IV가 목표 저궤도(LEO)에 진입했습니다. 모든 탑재체 시스템이 정상 작동 중입니다.' 
                  : '심각한 엔진 오류 또는 연료 고갈이 감지되었습니다. 통신이 두절되었습니다.'}
              </p>

              <div className="mb-8 p-6 bg-black/60 border border-white/5">
                <div className="text-[9px] text-hanwha-orange uppercase mb-1">미션 수행 효율</div>
                <div className="text-5xl font-mono tracking-tighter">{status === 'SUCCESS' ? (fuel * 10).toFixed(0) : '000'}</div>
              </div>

              <button 
                onClick={onExit}
                className="w-full py-4 bg-hanwha-orange text-black font-bold text-xs tracking-widest hover:brightness-110 transition-all"
              >
                지휘 본부로 복귀
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
