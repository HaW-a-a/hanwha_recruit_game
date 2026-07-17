export type MissionType = 'SPACE' | 'DEFENSE' | 'AVIATION' | 'MENU' | 'PRE_MISSION';

export interface GameState {
  currentMission: MissionType;
  selectedMission: MissionType | null;
  score: number;
  highScores: Record<string, number>;
}

export interface MissionProps {
  onComplete: (score: number) => void;
  onExit: () => void;
}
