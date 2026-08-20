'use client'
import PlayerCard from "./PlayerCard";

interface Player {
  name: string;
  amountDeposited: number;
  totalDeposited: number;
  totalSent: number;
  depositCount: number;
  lastDeposit: number
}

interface PlayerListProps {
  players: Player[];
  expandedPlayers: Set<string>;
  onTogglePlayer: (name: string) => void;
}

const PlayerList = ({
  players,
  expandedPlayers,
  onTogglePlayer,
}: PlayerListProps) => {
  // Sort players by amount of times deposited (ascending)
  const sortedPlayers = [...players].sort((a, b) => b.lastDeposit - a.lastDeposit);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Player Leaderboard</h2>
        <span className="text-muted-foreground text-sm">
          {players.length} {players.length === 1 ? "player" : "players"}
        </span>
      </div>
      <div className="space-y-3">
        {sortedPlayers.map((player, index) => (
          <PlayerCard
            key={player.name}
            name={player.name}
            amountDeposited={player.amountDeposited}
            totalDeposited={player.totalDeposited}
            totalSent={player.totalSent}
            depositCount={player.depositCount}
            rank={sortedPlayers.length - index}
            lastDeposit={player.lastDeposit}
            expanded={expandedPlayers.has(player.name)}
            onToggle={() => onTogglePlayer(player.name)}
          />
        ))}
      </div>
    </div>
  );
};

export default PlayerList;