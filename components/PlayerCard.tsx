'use client';
import { Coins, RefreshCw } from 'lucide-react';

interface PlayerCardProps {
  name: string;
  amountDeposited: number;
  depositCount: number;
  rank: number;
  lastDeposit: number;
}

const PlayerCard = ({
  name,
  amountDeposited,
  depositCount,
  rank,
  lastDeposit,
}: PlayerCardProps) => {
  const isWithdrawal = amountDeposited < 0;
  const transactionLabel = isWithdrawal ? 'Withdrawn' : 'Deposited';

  const getRankStyle = (rank: number) => {
    if (rank === 1)
      return 'bg-poker-gold/20 text-poker-gold border-poker-gold/30';
    if (rank === 2)
      return 'bg-poker-silver/20 text-poker-silver border-poker-silver/30';
    if (rank === 3)
      return 'bg-poker-bronze/20 text-poker-bronze border-poker-bronze/30';
    return 'bg-muted text-muted-foreground border-border';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:border-poker-emerald/40 transition-all duration-300 hover:shadow-lg hover:shadow-poker-emerald/5">
      <div className="flex items-center gap-4">
        {/* Rank Badge */}
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border ${getRankStyle(
            rank
          )}`}
        >
          #{rank}
        </div>

        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-poker-emerald to-poker-emerald-dark flex items-center justify-center text-white font-semibold text-lg">
          {getInitials(name)}
        </div>

        {/* Player Info */}
        <div className="flex-1">
          <h3 className="text-foreground font-semibold text-xl">
            {name}
          </h3>
          <p className="text-muted-foreground text-sm">
            {new Date(lastDeposit).toLocaleTimeString('en-us', {
              hour: 'numeric',
              minute: 'numeric',
            })}
          </p>
        </div>

        {/* Stats */}
        <div className="flex gap-6">
          <div className="text-right">
            <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
              <Coins className="w-3 h-3" />
              <span>{transactionLabel}</span>
            </div>
            <p
              className={`${isWithdrawal ? 'text-poker-emerald' : 'text-poker-gold'} font-bold text-xl`}
            >
              £{Math.abs(amountDeposited).toLocaleString()}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
              <RefreshCw className="w-3 h-3" />
              <span>Deposits</span>
            </div>
            <p
              className="text-poker-emerald font-bold text-xl"
            >
              {depositCount}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;
