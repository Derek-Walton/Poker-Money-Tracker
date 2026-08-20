'use client';
import { Coins, RefreshCw, Send, TrendingUp } from 'lucide-react';

interface PlayerCardProps {
  name: string;
  amountDeposited: number;
  totalDeposited: number;
  totalSent: number;
  depositCount: number;
  rank: number;
  lastDeposit: number;
}

const PlayerCard = ({
  name,
  amountDeposited,
  totalDeposited,
  totalSent,
  depositCount,
  rank,
  lastDeposit,
}: PlayerCardProps) => {
  const isProfit = amountDeposited < 0;
  const isLoss = amountDeposited > 0;
  const profitLabel = isProfit ? 'Profit' : isLoss ? 'Loss' : 'Break Even';
  const profitColor = isProfit
    ? 'text-poker-emerald'
    : isLoss
      ? 'text-poker-gold'
      : 'text-muted-foreground';
  const profitValue =
    isProfit || isLoss
      ? `${isProfit ? '+' : '-'}£${Math.abs(amountDeposited).toLocaleString()}`
      : '£0';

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
        <div className="flex flex-wrap justify-end gap-4 sm:gap-6">
          <div className="text-right">
            <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
              <TrendingUp className="w-3 h-3" />
              <span>{profitLabel}</span>
            </div>
            <p className={`${profitColor} font-bold text-2xl`}>
              {profitValue}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
              <Coins className="w-3 h-3" />
              <span>Total Deposited</span>
            </div>
            <p className="text-poker-gold font-semibold text-lg">
              £{totalDeposited.toLocaleString()}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
              <Send className="w-3 h-3" />
              <span>Total Sent</span>
            </div>
            <p className="text-poker-emerald font-semibold text-lg">
              £{totalSent.toLocaleString()}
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
