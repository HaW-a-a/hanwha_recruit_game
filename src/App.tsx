/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { MissionType, GameState } from './types';
import { MissionSelector } from './components/MissionSelector';
import { MissionBriefing } from './components/MissionBriefing';
import { SpaceMission } from './components/SpaceMission';
import { DefenseMission } from './components/DefenseMission';
import { EngineMission } from './components/EngineMission';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    currentMission: 'MENU',
    selectedMission: null,
    score: 0,
    highScores: {
      SPACE: 0,
      DEFENSE: 0,
      AVIATION: 0,
    },
  });

  // Load high scores from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('hanwha_scores');
    if (saved) {
      setGameState(prev => ({
        ...prev,
        highScores: JSON.parse(saved),
      }));
    }
  }, []);

  const handleMissionSelect = (mission: MissionType) => {
    setGameState(prev => ({ 
      ...prev, 
      currentMission: 'PRE_MISSION',
      selectedMission: mission 
    }));
  };

  const handleStartMission = () => {
    if (gameState.selectedMission) {
      setGameState(prev => ({ 
        ...prev, 
        currentMission: gameState.selectedMission! 
      }));
    }
  };

  const handleMissionComplete = (score: number) => {
    const mission = gameState.currentMission;
    const newHighScores = {
      ...gameState.highScores,
      [mission]: Math.max(gameState.highScores[mission] || 0, score),
    };
    
    setGameState(prev => ({
      ...prev,
      currentMission: 'MENU',
      selectedMission: null,
      highScores: newHighScores,
    }));
    
    localStorage.setItem('hanwha_scores', JSON.stringify(newHighScores));
  };

  const handleMissionExit = () => {
    setGameState(prev => ({ 
      ...prev, 
      currentMission: 'MENU',
      selectedMission: null 
    }));
  };

  return (
    <div className="w-full h-screen">
      {gameState.currentMission === 'MENU' && (
        <MissionSelector 
          onSelect={handleMissionSelect} 
          highScores={gameState.highScores} 
        />
      )}

      {gameState.currentMission === 'PRE_MISSION' && gameState.selectedMission && (
        <MissionBriefing 
          mission={gameState.selectedMission}
          onStart={handleStartMission}
          onCancel={handleMissionExit}
        />
      )}

      {gameState.currentMission === 'SPACE' && (
        <SpaceMission 
          onComplete={handleMissionComplete} 
          onExit={handleMissionExit} 
        />
      )}

      {gameState.currentMission === 'DEFENSE' && (
        <DefenseMission 
          onComplete={handleMissionComplete} 
          onExit={handleMissionExit} 
        />
      )}

      {gameState.currentMission === 'AVIATION' && (
        <EngineMission 
          onComplete={handleMissionComplete} 
          onExit={handleMissionExit} 
        />
      )}
    </div>
  );
}
