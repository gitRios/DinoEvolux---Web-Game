import { useGameStore } from '../../state/gameStore';

export function MainMenu() {
  const setScreen = useGameStore((s) => s.setScreen);
  const startBattle = useGameStore((s) => s.startBattle);
  const eraAtual = useGameStore((s) => s.eraAtual);
  const party = useGameStore((s) => s.party);
  const dna = useGameStore((s) => s.dna);
  const podeContinuar = party.length > 0;
  const podeBatalhar = party.some((d) => d.hpAtual > 0);

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <h1 className="text-4xl font-bold text-amber-300 tracking-wider">
        DinoEvolux
      </h1>
      <p className="text-stone-400 text-sm">RPG de turnos pré-histórico</p>
      {podeContinuar && (
        <p className="text-stone-500 text-xs">DNA: {dna} · Era: {eraAtual}</p>
      )}
      <div className="flex flex-col gap-3 mt-6 w-64">
        <MenuButton label="Novo Jogo" onClick={() => setScreen('starter')} />
        <MenuButton
          label="Batalhar"
          onClick={() => {
            if (startBattle(eraAtual)) setScreen('battle');
          }}
          disabled={!podeBatalhar}
        />
        <MenuButton
          label="Continuar"
          onClick={() => setScreen('map')}
          disabled={!podeContinuar}
        />
        <MenuButton label="Equipe" onClick={() => setScreen('party')} />
        <MenuButton
          label="Evolução"
          onClick={() => setScreen('evolution')}
          disabled={!podeContinuar}
        />
      </div>
    </div>
  );
}

function MenuButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="bg-amber-700 hover:bg-amber-600 disabled:bg-stone-700 disabled:text-stone-500 disabled:cursor-not-allowed text-white py-3 px-6 rounded shadow-lg transition-colors"
    >
      {label}
    </button>
  );
}
