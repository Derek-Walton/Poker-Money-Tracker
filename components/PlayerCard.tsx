'use client';
import { useState, type ComponentType } from 'react';
import { ChevronDown, ChevronUp, Coins, RefreshCw, Send, TrendingUp } from 'lucide-react';

interface PlayerCardProps {
  name: string;
  amountDeposited: number;
  totalDeposited: number;
  totalSent: number;
  depositCount: number;
  rank: number;
  lastDeposit: number;
}

type StatBlockProps = {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  valueClassName: string;
};

const StatBlock = ({ icon: Icon, label, value, valueClassName }: StatBlockProps) => (
  <div className="text-right">
    <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mb-1">
      <Icon className="w-3 h-3" />
      <span>{label}</span>
    </div>
    <p className={valueClassName}>{value}</p>
  </div>
);

const PlayerCard = ({
  name,
  amountDeposited,
  totalDeposited,
  totalSent,
  depositCount,
  rank,
  lastDeposit,
}: PlayerCardProps) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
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
        <div className="flex-1 min-w-0">
          <h3 className="text-foreground font-semibold text-lg sm:text-xl truncate">
            {name}
          </h3>
          <p className="text-muted-foreground text-sm">
            {new Date(lastDeposit).toLocaleTimeString('en-us', {
              hour: 'numeric',
              minute: 'numeric',
            })}
          </p>
        </div>

        {/* Stats - Desktop */}
        <div className="hidden sm:flex gap-6">
          <StatBlock
            icon={TrendingUp}
            label={profitLabel}
            value={profitValue}
            valueClassName={`${profitColor} font-bold text-2xl`}
          />
          <StatBlock
            icon={Coins}
            label="Total Deposited"
            value={`£${totalDeposited.toLocaleString()}`}
            valueClassName="text-poker-gold font-semibold text-lg"
          />
          <StatBlock
            icon={Send}
            label="Total Sent"
            value={`£${totalSent.toLocaleString()}`}
            valueClassName="text-poker-emerald font-semibold text-lg"
          />
          <StatBlock
            icon={RefreshCw}
            label="Deposits"
            value={depositCount.toString()}
            valueClassName="text-poker-emerald font-bold text-xl"
          />
        </div>

        {/* Summary - Mobile */}
        <div className="flex sm:hidden items-center gap-3">
          <div className="text-right">
            <div className="flex items-center justify-end gap-1.5 text-muted-foreground text-[10px] uppercase tracking-wider mb-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>{profitLabel}</span>
            </div>
            <p className={`${profitColor} font-bold text-xl`}>
              {profitValue}
            </p>
          </div>
          <button
            aria-controls="deposit-breakdown"
            aria-expanded={showBreakdown}
            aria-label={showBreakdown ? 'Hide deposit breakdown' : 'Show deposit breakdown'}
            className="flex items-center justify-center w-9 h-9 rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            onClick={() => setShowBreakdown((open) => !open)}
            type="button"
          >
            {showBreakdown ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Breakdown - Mobile expandable */}
      {showBreakdown && (
        <div
          id="deposit-breakdown"
          className="sm:hidden mt-4 border-t border-border pt-4 space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-poker-gold/15 text-poker-gold">
                <Coins className="w-4 h-4" />
              </div>
              <div>
                <p className="text-muted-foreground text-[10px] uppercase tracking-wider">
                  Total Deposited
                </p>
                <p className="text-poker-gold font-semibold text-lg">
                  £{totalDeposited.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-poker-emerald/15 text-poker-emerald">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <p className="text-muted-foreground text-[10px] uppercase tracking-wider">
                  Total Sent
                </p>
                <p className="text-poker-emerald font-semibold text-lg">
                  £{totalSent.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-poker-emerald/15 text-poker-emerald">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase tracking-wider">
                Deposits
              </p>
              <p className="text-poker-emerald font-bold text-lg">
                {depositCount}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerCard;
