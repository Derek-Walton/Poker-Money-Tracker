'use client'
import { DollarSign, Users, TrendingUp } from 'lucide-react';

interface GameStatsProps {
  totalDeposited: number;
  averagePerPlayer: number;
  playerCount: number;
}

const GameStats = ({
  totalDeposited,
  averagePerPlayer,
  playerCount,
}: GameStatsProps) => {
  const stats = [
    {
      label: 'Total Pot',
      value: `£${totalDeposited.toLocaleString()}`,
      icon: DollarSign,
      accent: 'text-poker-gold',
    },
    {
      label: 'Average Per Player',
      value: `£${averagePerPlayer.toLocaleString('en-us', {maximumFractionDigits: 2})}`,
      icon: TrendingUp,
      accent: 'text-poker-emerald',
    },
    {
      label: 'Players',
      value: playerCount.toString(),
      icon: Users,
      accent: 'text-poker-silver',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-card border border-border rounded-xl p-6 hover:border-poker-emerald/50 transition-all duration-300 group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-muted-foreground text-sm font-medium uppercase tracking-wider">
              {stat.label}
            </span>
            <stat.icon
              className={`w-5 h-5 ${stat.accent} opacity-80 group-hover:opacity-100 transition-opacity`}
            />
          </div>
          <p className={`text-3xl font-bold ${stat.accent}`}>{stat.value}</p>
        </div>
      ))}
    </div>
  );
};

export default GameStats;
