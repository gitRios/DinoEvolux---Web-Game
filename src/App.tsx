import { useEffect, useState } from 'react';
import { useGameStore } from './state/gameStore';
import { MainMenu } from './components/menu/MainMenu';
import { EraMap } from './components/map/EraMap';
import { BattleScene } from './components/battle/BattleScene';
import { PartyScreen } from './components/menu/PartyScreen';
import { EvolutionScreen } from './components/menu/EvolutionScreen';
import { StarterSelectScreen } from './components/menu/StarterSelectScreen';
import { musicEngine } from './utils/music';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const [muted, setMuted] = useState(musicEngine.isMuted());

  useEffect(() => {
    musicEngine.play(screen);
    return () => {
      /* keep playing across renders; stop only on unmount */
    };
  }, [screen]);

  useEffect(() => {
    return () => musicEngine.stop();
  }, []);

  function toggleMute() {
    const novo = !muted;
    musicEngine.setMuted(novo);
    setMuted(novo);
    if (!novo) musicEngine.play(screen);
  }

  return (
    <div className="min-h-full w-full flex flex-col items-center justify-center bg-stone-900 text-stone-100 relative">
      <button
        onClick={toggleMute}
        className="fixed top-2 right-2 z-50 bg-stone-800/80 hover:bg-stone-700 text-stone-200 text-xs px-2 py-1 rounded border border-stone-600"
        title={muted ? 'Ativar música' : 'Silenciar música'}
      >
        {muted ? '🔇' : '🔊'}
      </button>
      {screen === 'menu' && <MainMenu />}
      {screen === 'starter' && <StarterSelectScreen />}
      {screen === 'map' && <EraMap />}
      {screen === 'battle' && <BattleScene />}
      {screen === 'party' && <PartyScreen />}
      {screen === 'evolution' && <EvolutionScreen />}
    </div>
  );
}
