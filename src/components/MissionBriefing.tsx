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
          title: '스페이스 허브: 누리호 기술 고도화',
          icon: <Rocket className="w-12 h-12 text-hanwha-orange" />,
          objective: '한화에어로스페이스가 주관하는 누리호(KSLV-II) 기술 고도화 사업의 일환으로, 안정적인 궤도 진입(Orbit Insertion)을 위한 2단 점화를 제어하십시오.',
          controls: [
            { key: '상하 슬라이더', desc: '오른쪽 끝에 있는 수직 슬라이더를 위아래로 조작하여 엔진 추력을 조절합니다.' },
            { key: '추력 동기화', desc: '실시간으로 움직이는 주황색 가이드 박스 안에 현재 추력(파란색 바)을 위치시키십시오.' },
            { key: '고도 달성', desc: '박스 안에 추력을 유지해야 가속도가 붙으며, 연료 소모 전 1,000KM 도달 시 성공입니다.' }
          ],
          warning: '추력이 너무 낮으면 추락하며, 가이드 박스를 벗어난 상태가 지속되면 궤도 진입에 실패합니다.'
        };
      case 'DEFENSE':
        return {
          title: '토탈 디펜스 솔루션: K9 자주포 운용',
          icon: <Shield className="w-12 h-12 text-hanwha-orange" />,
          objective: '글로벌 No.1 K9 자주포의 압도적인 화력과 정밀도를 바탕으로 적 유도탄으로부터 아군 기지를 방어하십시오.',
          controls: [
            { key: '클릭/터치', desc: '지상 화력 통제 시스템을 통해 감지된 적의 표적을 즉시 클릭하여 요격합니다.' },
            { key: '60초 생존', desc: '적의 공격으로부터 기지 무결성을 유지하며 60초 동안 방어선을 사수하십시오.' },
            { key: '지휘 통제', desc: '기지 무결성이 0%가 되면 방어망이 붕괴되어 임무가 종료됩니다.' }
          ],
          warning: '방어선이 무너질 경우 지상군 전력 손실로 인해 작전이 종료됩니다.'
        };
      case 'AVIATION':
        return {
          title: '항공 엔진 솔루션: F404 정밀 조립',
          icon: <Settings className="w-12 h-12 text-hanwha-orange" />,
          objective: '9,000대 이상의 엔진 생산 노하우를 바탕으로, T-50에 탑재되는 F404 엔진의 핵심 모듈을 정밀 조립하십시오.',
          controls: [
            { key: '스페이스바 / 클릭', desc: '중앙의 주황색 Align 구역에 인디케이터가 일치할 때 버튼이나 스페이스바를 누르십시오.' },
            { key: '단계별 가속', desc: '조립 단계가 올라갈수록 속도가 빨라지며, 10단계를 모두 통과해야 합니다.' },
            { key: '정밀 동기화', desc: '9,000대 생산 기록의 품질을 위해 단 한 번의 오차도 허용되지 않습니다.' }
          ],
          warning: '미세한 오차도 엔진 결함으로 이어지므로 높은 집중력이 요구됩니다.'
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
