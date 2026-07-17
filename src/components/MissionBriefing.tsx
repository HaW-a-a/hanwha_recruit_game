import React from 'react';
import { motion } from 'motion/react';
import { Rocket, Shield, Settings, ArrowLeft, Play } from 'lucide-react';
import { MissionType } from '../types';

interface MissionBriefingProps {
  mission: MissionType;
  onStart: () => void;
  onCancel: () => void;
}

export const MissionBriefing: React.FC<MissionBriefingProps> = ({ mission, onStart, onCancel }) => {
  const getBriefingData = () => {
    switch (mission) {
      case 'SPACE':
        return {
          title: '누리호-IV 발사 미션',
          icon: <Rocket className="w-12 h-12 text-hanwha-orange" />,
          objective: '누리호 발사체의 2단 점화를 성공시키고 목표 궤도(1,000KM)에 안착시키십시오.',
          controls: [
            { key: '마우스 드래그', desc: '오른쪽 출력 레버를 조작하여 추진력을 조절합니다.' },
            { key: '유지 영역', desc: '추진력을 주황색 가이드 영역 내로 유지해야 속도가 상승합니다.' },
            { key: '연료 관리', desc: '연료가 0%가 되기 전에 목표 고도에 도달해야 합니다.' }
          ],
          warning: '추진력이 너무 낮으면 추락하며, 너무 높으면 연료 소모가 극심해집니다.'
        };
      case 'DEFENSE':
        return {
          title: 'K9-자주포 지상 방어',
          icon: <Shield className="w-12 h-12 text-hanwha-orange" />,
          objective: '영공을 침범하는 적의 유도탄을 K9 자주포의 정밀 타격으로 요격하십시오.',
          controls: [
            { key: '클릭/터치', desc: '화면에 나타나는 적 표적(Target)을 클릭하여 요격합니다.' },
            { key: '방어선 사수', desc: '표적이 하단의 방어 저지선을 넘지 않도록 신속히 대응하십시오.' },
            { key: '무결성', desc: '기지 무결성이 0%가 되면 작전은 실패로 종료됩니다.' }
          ],
          warning: '동시 다발적인 표적 출현 시 우선순위를 정해 요격하십시오.'
        };
      case 'AVIATION':
        return {
          title: '항공 엔진 정밀 조립',
          icon: <Settings className="w-12 h-12 text-hanwha-orange" />,
          objective: '한화에어로스페이스의 독자 기술인 F404 엔진의 핵심 컴포넌트를 조립하십시오.',
          controls: [
            { key: '스페이스바 / 클릭', desc: '인디케이터가 중앙 동기화 영역에 올 때 버튼을 누릅니다.' },
            { key: '연속 성공', desc: '총 10단계의 조립 과정을 단 한 번의 실수 없이 완수하십시오.' },
            { key: '정밀도', desc: '중앙에 더 정확히 맞출수록 더 높은 동기화 점수를 획득합니다.' }
          ],
          warning: '단 한 번이라도 정렬에 실패하면 엔진 결함으로 작전이 종료됩니다.'
        };
      default:
        return null;
    }
  };

  const data = getBriefingData();
  if (!data) return null;

  return (
    <div className="fixed inset-0 bg-tactical-black text-white flex items-center justify-center p-6 z-40">
      <div className="absolute inset-0 tactical-grid opacity-20 pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl bg-tactical-gray border border-white/10 p-10 relative"
      >
        <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-hanwha-orange" />
        <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-hanwha-orange" />

        <div className="flex items-center gap-6 mb-10">
          <div className="p-4 bg-hanwha-orange/10 border border-hanwha-orange/30 rounded-sm">
            {data.icon}
          </div>
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em] text-hanwha-orange uppercase">{data.title}</h2>
            <div className="text-[10px] text-white/40 mt-1 uppercase tracking-widest font-mono">Mission Briefing // Strategic Command</div>
          </div>
        </div>

        <section className="mb-10">
          <h3 className="text-xs font-bold text-hanwha-orange uppercase tracking-widest mb-3 border-b border-white/5 pb-1">작전 목표 (Objectives)</h3>
          <p className="text-sm text-white/80 leading-relaxed italic">{data.objective}</p>
        </section>

        <section className="mb-10">
          <h3 className="text-xs font-bold text-hanwha-orange uppercase tracking-widest mb-4 border-b border-white/5 pb-1">조작 가이드 (Controls)</h3>
          <div className="grid gap-4">
            {data.controls.map((ctrl, i) => (
              <div key={i} className="flex gap-4 items-center bg-black/40 p-3 border border-white/5">
                <div className="min-w-[100px] text-[10px] font-bold text-hanwha-orange uppercase tracking-tighter bg-hanwha-orange/10 px-2 py-1 text-center">
                  {ctrl.key}
                </div>
                <div className="text-xs text-white/60">{ctrl.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="p-4 bg-red-500/5 border border-red-500/20 mb-10">
          <p className="text-[10px] text-red-400 font-mono flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            CAUTION: {data.warning}
          </p>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={onCancel}
            className="flex-1 py-4 border border-white/10 text-white/50 text-xs tracking-widest hover:bg-white/5 transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            지휘본부 복귀
          </button>
          <button 
            onClick={onStart}
            className="flex-[2] py-4 bg-hanwha-orange text-black font-bold text-xs tracking-[0.3em] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(242,125,38,0.2)]"
          >
            작전 개시 (ENGAGE)
            <Play className="w-4 h-4 fill-current" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
