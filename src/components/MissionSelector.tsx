import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Rocket, Shield, Plane, Trophy, Settings } from 'lucide-react';
import { MissionType } from '../types';

interface MissionSelectorProps {
  onSelect: (mission: MissionType) => void;
  highScores: Record<string, number>;
}

export const MissionSelector: React.FC<MissionSelectorProps> = ({ onSelect, highScores }) => {
  const [showGuide, setShowGuide] = React.useState(false);

  const missions = [
    {
      id: 'SPACE' as MissionType,
      title: '스페이스 허브 (Space Hub)',
      description: '누리호(Nuri) 기술 고도화와 독자적 우주 수송 능력을 확보하여 내일의 우주를 선도합니다.',
      icon: <Rocket className="w-6 h-6 text-hanwha-orange" />,
      image: '/assets/images/nuri_rocket_launch_1784252364863.jpg',
      status: '상태: 발사체 기술 고도화 진행 중',
    },
    {
      id: 'DEFENSE' as MissionType,
      title: '토탈 디펜스 솔루션',
      description: '세계 시장을 석권한 K9 자주포와 레드백 IFV를 통해 압도적인 지상 화력을 구축합니다.',
      icon: <Shield className="w-6 h-6 text-hanwha-orange" />,
      image: '/assets/images/k9_thunder_artillery_1784252377159.jpg',
      status: '상태: K9 글로벌 점유율 1위 유지',
    },
    {
      id: 'AVIATION' as MissionType,
      title: '항공 엔진 엔진 솔루션',
      description: '9,000대 이상의 엔진 생산 기록과 글로벌 파트너십을 바탕으로 차세대 추진 시스템을 구축합니다.',
      icon: <Plane className="w-6 h-6 text-hanwha-orange" />,
      image: '/assets/images/aviation_jet_engine_1784252387378.jpg',
      status: '상태: 9,000대 생산 마일스톤 달성',
    },
  ];

  return (
    <div className="min-h-screen bg-tactical-black text-[#E0E0E0] font-sans flex flex-col overflow-hidden border-8 border-[#1A1A1A]">
      {/* Top Header */}
      <header className="tactical-header">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-hanwha-orange flex items-center justify-center rounded-sm font-bold text-black shadow-[0_0_10px_rgba(242,125,38,0.3)]">H</div>
          <div className="text-lg font-bold tracking-[0.2em] text-hanwha-orange">한화 에어로-디펜스 지휘 본부</div>
        </div>
        <div className="flex gap-8 text-[11px] font-mono tracking-tighter opacity-80">
          <button 
            onClick={() => setShowGuide(true)}
            className="flex flex-col items-end group cursor-pointer"
          >
            <span className="text-hanwha-orange opacity-50 uppercase text-[9px] group-hover:opacity-100 transition-opacity">Tactical Guide</span>
            <span className="text-white border-b border-white/20 group-hover:border-hanwha-orange transition-colors">도움말 확인</span>
          </button>
          <div className="flex flex-col">
            <span className="text-hanwha-orange opacity-50 uppercase text-[9px]">미션 상태</span>
            <span className="text-green-500 uppercase">입력 대기 중...</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        {/* Tactical Grid Overlay */}
        <div className="absolute inset-0 tactical-grid pointer-events-none" />
        
        {/* Left Stats/Objectives */}
        <aside className="w-[300px] border-r border-white/5 flex flex-col p-6 bg-tactical-gray relative z-10">
          <div className="mb-8">
            <h3 className="text-[10px] text-hanwha-orange uppercase tracking-widest mb-4 border-b border-tactical-border pb-1">핵심 작전 지침</h3>
            <ul className="space-y-4">
              {missions.map((m, i) => (
                <li key={i} className="flex gap-3 items-start group">
                  <div className={`w-2 h-2 rounded-full mt-1.5 transition-all ${highScores[m.id] ? 'bg-hanwha-orange glow-orange' : 'border border-white/20'}`}></div>
                  <div className="text-[11px] leading-tight opacity-70 group-hover:opacity-100 transition-opacity uppercase font-mono">
                    {m.title}: {highScores[m.id] ? '작전 수행 완료' : '대기 중'}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex-1">
            <h3 className="text-[10px] text-hanwha-orange uppercase tracking-widest mb-4 border-b border-tactical-border pb-1">전술 로그</h3>
            <div className="font-mono text-[10px] space-y-2 opacity-50 overflow-hidden">
              <p className="text-green-400">[14:00:01] 지휘 통제 링크 수립됨</p>
              <p>[14:00:15] 시스템 진단 완료: 100%</p>
              <p>[14:01:44] 추진 시스템 준비 완료</p>
              <p className="text-hanwha-orange">[14:02:10] 미션 선택 대기 중</p>
              <div className="h-0.5 w-full bg-white/5 mt-4">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '66%' }}
                  className="h-full bg-hanwha-orange"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Center Grid Selection */}
        <section className="flex-1 p-8 overflow-y-auto relative z-10 bg-[radial-gradient(circle_at_center,_#111111_0%,_#000000_100%)]">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full items-center">
            {missions.map((mission, index) => (
              <motion.button
                key={mission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                onClick={() => onSelect(mission.id)}
                className="group relative h-[400px] bg-tactical-gray border border-white/5 hover:border-hanwha-orange/40 transition-all flex flex-col text-left overflow-hidden rounded-sm"
              >
                <div className="h-48 overflow-hidden relative border-b border-white/5">
                  <img 
                    src={mission.image} 
                    alt={mission.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-tactical-gray via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 p-2 bg-black/80 border border-white/10 backdrop-blur-md rounded-sm">
                    {mission.icon}
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[9px] font-mono text-hanwha-orange uppercase tracking-[0.2em] mb-1">{mission.status}</div>
                    <h3 className="text-2xl font-light tracking-[0.1em] mb-2">{mission.title}</h3>
                    <p className="text-xs text-white/50 leading-relaxed font-light">
                      {mission.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-3 h-3 text-hanwha-orange" />
                      <span className="text-xl font-mono tracking-tighter">{highScores[mission.id] || 0}</span>
                    </div>
                    <div className="text-[10px] font-mono text-white/30 uppercase">최고 작전 효율</div>
                  </div>
                </div>

                {/* Animated selection indicator */}
                <div className="absolute bottom-0 left-0 h-1 bg-hanwha-orange w-0 group-hover:w-full transition-all duration-300 shadow-[0_0_10px_#F27D26]" />
              </motion.button>
            ))}
          </div>
        </section>
      </main>

      {/* Guide Modal */}
      <AnimatePresence>
        {showGuide && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/90 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="w-full max-w-4xl bg-tactical-gray border border-white/10 rounded-sm p-10 relative overflow-hidden"
            >
              <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-hanwha-orange" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-hanwha-orange" />
              
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-light tracking-[0.2em] text-hanwha-orange">TACTICAL GUIDE // 전술 지침서</h2>
                <button onClick={() => setShowGuide(false)} className="text-xs font-mono opacity-50 hover:opacity-100 transition-opacity">CLOSE [ESC]</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-6 bg-black/40 border border-white/5">
                  <Rocket className="w-8 h-8 text-hanwha-orange mb-4" />
                  <h4 className="text-lg font-bold mb-3 uppercase tracking-wider">우주 발사체</h4>
                  <p className="text-xs text-white/50 leading-relaxed font-mono">
                    오른쪽 슬라이더를 조작하여 추진력을 조절하세요. 추진력 게이지(파란색)를 목표 구역(주황색 테두리) 내로 유지해야 가속도가 붙습니다. 연료가 소진되기 전에 목표 고도 1000KM를 달성하세요.
                  </p>
                </div>
                <div className="p-6 bg-black/40 border border-white/5">
                  <Shield className="w-8 h-8 text-hanwha-orange mb-4" />
                  <h4 className="text-lg font-bold mb-3 uppercase tracking-wider">지상 방산</h4>
                  <p className="text-xs text-white/50 leading-relaxed font-mono">
                    화면에 나타나는 적의 표적(Target Lock)을 신속하게 클릭하여 격추하세요. 표적이 방어 저지선을 넘어가면 기지 무결성이 손상됩니다. 모든 위협을 제거하여 높은 전투 효율을 기록하세요.
                  </p>
                </div>
                <div className="p-6 bg-black/40 border border-white/5">
                  <Settings className="w-8 h-8 text-hanwha-orange mb-4" />
                  <h4 className="text-lg font-bold mb-3 uppercase tracking-wider">항공 엔진</h4>
                  <p className="text-xs text-white/50 leading-relaxed font-mono">
                    움직이는 인디케이터가 중앙의 정렬 구역(주황색 테두리)에 위치했을 때 '정렬 실행' 버튼을 누르세요. 총 10단계의 정밀 조립을 완수해야 하며, 한 번의 실수는 임무 실패로 이어집니다.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setShowGuide(false)}
                className="w-full mt-10 py-4 bg-hanwha-orange text-black font-bold text-xs tracking-widest hover:brightness-110 transition-all"
              >
                지침 숙지 완료
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      <footer className="h-16 bg-[#0D0D0D] border-t border-tactical-border px-8 flex items-center justify-between">
        <div className="text-[10px] font-mono text-white/30 tracking-[0.3em] uppercase">
          내일의 우주와 방산을 선도합니다 // 한화에어로스페이스
        </div>
        <div className="flex gap-4">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_5px_green]"></div>
          <div className="w-1.5 h-1.5 bg-white/20 rounded-full"></div>
          <div className="w-1.5 h-1.5 bg-white/20 rounded-full"></div>
        </div>
      </footer>
    </div>
  );
};
