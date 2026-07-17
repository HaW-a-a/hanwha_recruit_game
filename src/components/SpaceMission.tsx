import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Rocket, AlertTriangle, ArrowLeft } from 'lucide-react';
import { MissionProps } from '../types';

export const SpaceMission: React.FC<MissionProps> = ({ onComplete, onExit }) => {
  const [gameData, setGameData] = useState({
    altitude: 0,
    velocity: 0,
    fuel: 100,
    shake: 0,
    targetCenter: 50
  });
  const [thrust, setThrust] = useState(50);
  const [status, setStatus] = useState<'IDLE' | 'LAUNCHED' | 'FAILED' | 'SUCCESS'>('IDLE');
  const [milestone, setMilestone] = useState<string | null>(null);

  const completedRef = useRef(false);
  
  // Use refs for values that change every frame
  const stateRef = useRef({
    thrust: 50,
    altitude: 0,
    velocity: 0,
    fuel: 100,
    status: 'IDLE' as 'IDLE' | 'LAUNCHED' | 'FAILED' | 'SUCCESS',
    milestonesReached: new Set<string>(),
    targetCenter: 50
  });

  const gameLoopRef = useRef<number>(null!);
  const lastTimeRef = useRef<number>(performance.now());

  // Sync ref with React state for inputs
  useEffect(() => {
    stateRef.current.thrust = thrust;
  }, [thrust]);

  useEffect(() => {
    stateRef.current.status = status;
  }, [status]);

  useEffect(() => {
    const loop = (time: number) => {
      const delta = Math.min((time - lastTimeRef.current) / 1000, 0.1); // Cap delta to avoid huge jumps
      lastTimeRef.current = time;

      if (stateRef.current.status === 'LAUNCHED' && !completedRef.current) {
        const currentThrust = stateRef.current.thrust;
        
        // Calculate Target Area (moving target)
        const noise = Math.sin(time / 500) * 15;
        const targetCenter = 50 + noise;
        stateRef.current.targetCenter = targetCenter;

        const targetMin = targetCenter - 15;
        const targetMax = targetCenter + 15;
        const isStable = currentThrust >= targetMin && currentThrust <= targetMax;

        if (stateRef.current.fuel <= 0) {
          if (stateRef.current.altitude < 1000) {
            completedRef.current = true;
            setStatus('FAILED');
            stateRef.current.status = 'FAILED';
          }
        } else {
          // Physics
          const fuelConsumption = (currentThrust / 10) * delta;
          const newFuel = Math.max(0, stateRef.current.fuel - fuelConsumption);
          
          const accel = isStable ? 85 : -25;
          const newVelocity = Math.max(0, stateRef.current.velocity + accel * delta);
          const newAltitude = stateRef.current.altitude + newVelocity * delta;

          // Update Ref
          stateRef.current.fuel = newFuel;
          stateRef.current.velocity = newVelocity;
          stateRef.current.altitude = newAltitude;

          // Batch update React state
          setGameData({
            fuel: newFuel,
            velocity: newVelocity,
            altitude: newAltitude,
            shake: isStable ? 1 : 10,
            targetCenter: targetCenter
          });

          // Milestones
          if (newAltitude > 12 && !stateRef.current.milestonesReached.has('MAXQ')) {
            stateRef.current.milestonesReached.add('MAXQ');
            setMilestone('MAX Q: 최대 동압 구간 통과');
            setTimeout(() => setMilestone(null), 3000);
          }
          if (newAltitude > 60 && !stateRef.current.milestonesReached.has('STAGE1')) {
            stateRef.current.milestonesReached.add('STAGE1');
            setMilestone('1단 로켓 분리 완료 (Stage 1 Separation)');
            setTimeout(() => setMilestone(null), 3000);
          }
          if (newAltitude > 200 && !stateRef.current.milestonesReached.has('FAIRING')) {
            stateRef.current.milestonesReached.add('FAIRING');
            setMilestone('페어링 분리 완료 (Fairing Separation)');
            setTimeout(() => setMilestone(null), 3000);
          }
          if (newAltitude > 600 && !stateRef.current.milestonesReached.has('STAGE2')) {
            stateRef.current.milestonesReached.add('STAGE2');
            setMilestone('2단 로켓 분리 완료 (Stage 2 Separation)');
            setTimeout(() => setMilestone(null), 3000);
          }

          if (newAltitude >= 1000) {
            completedRef.current = true;
            setStatus('SUCCESS');
            stateRef.current.status = 'SUCCESS';
            onComplete(Math.round(newFuel * 10));
          }
        }
      } else {
        // Even when idle/failed, we might want the target center to move for visual effect if needed
        // but we can skip state updates to save energy
      }

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [onComplete]);

  const handleLaunch = () => {
    setStatus('LAUNCHED');
    stateRef.current.status = 'LAUNCHED';
    lastTimeRef.current = performance.now();
  };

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
            <div className="text-white">T + {Math.floor(gameData.altitude / 10).toString().padStart(2, '0')}:{(gameData.altitude % 10).toFixed(0).padStart(2, '0')}</div>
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
                {gameData.altitude.toFixed(2)}<span className="text-xs text-white/30 ml-2">KM</span>
              </div>
            </div>
            
            <div>
              <label className="text-[10px] font-mono text-hanwha-orange uppercase tracking-widest mb-2 block border-b border-tactical-border pb-1">속도</label>
              <div className="text-5xl font-mono tracking-tighter">
                {gameData.velocity.toFixed(0)}<span className="text-xs text-white/30 ml-2">M/S</span>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-hanwha-orange uppercase tracking-widest mb-3 block border-b border-tactical-border pb-1">추진제 잔량</label>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-hanwha-orange shadow-[0_0_10px_#F27D26]"
                  animate={{ width: `${gameData.fuel}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-[10px] font-mono opacity-50">
                <span>예비 연료</span>
                <span>{gameData.fuel.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="mt-auto p-4 border border-white/5 bg-black/40 rounded-sm">
            <p className="text-[9px] font-mono opacity-50 italic leading-tight">
              비행 컴퓨터가 최적의 궤적을 계산 중입니다. {gameData.altitude > 600 ? '3단 점화 확인.' : gameData.altitude > 60 ? '2단 점화 확인.' : '발사 대기 중.'}
            </p>
          </div>
        </aside>

        {/* Center Launch Stage */}
        <div className="flex-1 relative flex items-center justify-center p-12 bg-[radial-gradient(circle_at_center,_#111111_0%,_#000000_100%)]">
          {/* Atmosphere Animation */}
          <div className="absolute inset-0 overflow-hidden opacity-20 pointer-events-none">
            <motion.div 
                className="absolute inset-x-0 h-[3000px] bottom-0 bg-gradient-to-t from-blue-500/20 via-blue-950/40 to-transparent"
                animate={{ y: gameData.altitude * 3 }}
             />
          </div>

          <motion.div
            animate={{ 
              x: status === 'LAUNCHED' ? [0, -gameData.shake, gameData.shake, 0] : 0,
            }}
            transition={{ repeat: Infinity, duration: 0.1 }}
            className="relative z-20 flex flex-col items-center"
          >
            <div className="relative group">
              <img 
                src="/assets/images/nuri_rocket_launch_1784252364863.jpg" 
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

            {/* Milestone Notification */}
            <AnimatePresence>
              {milestone && (
                <motion.div 
                  initial={{ opacity: 0, y: 50, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.2 }}
                  className="absolute -top-32 left-1/2 -translate-x-1/2 whitespace-nowrap bg-hanwha-orange text-black px-6 py-2 font-bold text-xs tracking-widest shadow-[0_0_30px_rgba(242,125,38,0.4)] z-30"
                >
                  <div className="absolute -top-1 -left-1 w-2 h-2 bg-black" />
                  <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-black" />
                  {milestone}
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="mt-12 text-center">
               <h2 className="text-3xl font-light tracking-[0.5em]">NURI-IV</h2>
               <div className="flex items-center justify-center gap-2 mt-2">
                 <div className="w-2 h-2 bg-hanwha-orange rounded-full animate-pulse" />
                 <p className="text-hanwha-orange text-[10px] uppercase tracking-[0.5em] font-bold">
                   {status === 'IDLE' ? '발사 전 대기' : gameData.altitude < 100 ? '1단 추진 중' : gameData.altitude < 600 ? '2단 추진 중' : '3단 가속 중'}
                 </p>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Right Controller Side */}
        <aside className="w-[300px] border-l border-white/5 flex flex-col p-8 bg-tactical-gray relative z-10">
          <h3 className="text-[10px] text-hanwha-orange uppercase tracking-widest mb-8 border-b border-tactical-border pb-1">추진력 동기화</h3>
          
          <div className="flex-1 flex flex-col items-center justify-center relative">
            {/* Visual Guide Labels */}
            <div className="absolute left-10 top-0 bottom-0 flex flex-col justify-between py-12 text-[8px] font-bold text-white/20 uppercase pointer-events-none select-none">
              <span className="flex items-center gap-2">High <span className="w-4 h-[1px] bg-white/10" /></span>
              <span className="text-hanwha-orange/40 flex items-center gap-2">Sync Zone <span className="w-8 h-[1px] bg-hanwha-orange/20" /></span>
              <span className="flex items-center gap-2">Low <span className="w-4 h-[1px] bg-white/10" /></span>
            </div>
            
            <div className="relative h-80 w-40 flex justify-center items-center group">
              {/* Slider Track Background */}
              <div className="h-full w-4 bg-white/5 rounded-full relative border border-white/5 overflow-hidden">
                {/* Optimal Range Brackets */}
                <motion.div 
                  className="absolute w-full bg-hanwha-orange/20 border-y-2 border-hanwha-orange shadow-[0_0_15px_rgba(242,125,38,0.4)] z-10"
                  animate={{ bottom: `${gameData.targetCenter - 15}%`, height: '30%' }}
                  transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                />
                
                {/* Current Thrust Level */}
                <motion.div 
                   className="absolute bottom-0 w-full bg-blue-500 shadow-[0_0_20px_#3B82F6] z-0"
                   animate={{ height: `${thrust}%` }}
                   transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              </div>
              
              {/* The Actual Controller (Invisible but properly sized) */}
              <input 
                type="range"
                min="0"
                max="100"
                step="1"
                value={thrust}
                onChange={handleThrustChange}
                className="absolute w-80 h-40 -rotate-90 cursor-ns-resize opacity-0 z-30"
                style={{ 
                  WebkitAppearance: 'none',
                  background: 'transparent'
                }}
              />
            </div>
            <div className="mt-12 text-center px-4">
              <p className="text-[10px] font-mono text-hanwha-orange font-bold uppercase tracking-[0.2em] mb-2">
                THRUST 제어 시스템
              </p>
              <p className="text-[9px] font-mono opacity-50 uppercase tracking-widest leading-relaxed">
                중앙 영역을 위아래로 드래그하여<br/>주황색 박스 내에 파란색 바를 유지하십시오
              </p>
            </div>
          </div>

          <div className="mt-auto space-y-4">
             {status === 'IDLE' ? (
                <button 
                  onClick={handleLaunch}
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
              
              <h2 className="text-3xl font-bold tracking-[0.2em] mb-4 uppercase">
                {status === 'SUCCESS' ? (
                  <span className="text-green-500">임무 성공 (SUCCESS)</span>
                ) : (
                  <span className="text-red-500">임무 실패 (FAILED)</span>
                )}
              </h2>
              <p className="text-xs text-white/50 mb-8 font-mono leading-relaxed uppercase tracking-tighter">
                {status === 'SUCCESS' 
                  ? '누리호-IV가 목표 저궤도(LEO)에 진입했습니다. 모든 탑재체 시스템이 정상 작동 중입니다.' 
                  : '심각한 엔진 오류 또는 연료 고갈이 감지되었습니다. 통신이 두절되었습니다.'}
              </p>

              <div className="mb-8 p-6 bg-black/60 border border-white/5">
                <div className="text-[9px] text-hanwha-orange uppercase mb-1">미션 수행 효율</div>
                <div className="text-5xl font-mono tracking-tighter">{status === 'SUCCESS' ? (gameData.fuel * 10).toFixed(0) : '000'}</div>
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
