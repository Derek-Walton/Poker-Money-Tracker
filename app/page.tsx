'use client';
import { ChevronDown, ChevronUp, ExternalLink, Spade, TriangleAlert, X } from 'lucide-react';
import GameStats from '@/components/GameStats';
import PlayerList from '@/components/PlayerList';
import { ApiError, getTransactions } from '@/utilities/api';
import { getPlayerName } from '@/utilities/playerNames';
import { useState, useEffect } from 'react';

type Player = {
  name: string;
  amountDeposited: number;
  totalDeposited: number;
  totalSent: number;
  depositCount: number;
  lastDeposit: number;
};

// Mock data for demonstration
// const mockPlayers: Player[] = [
//   { name: 'Derek W', amountDeposited: 20, totalDeposited: 50, totalSent: 30, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'Jordan DK', amountDeposited: 150, totalDeposited: 150, totalSent: 0, depositCount: 5, lastDeposit: 1767964723585 },
//   { name: 'Sam P', amountDeposited: 30, totalDeposited: 30, totalSent: 0, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'Seamus M', amountDeposited: 60, totalDeposited: 60, totalSent: 0, depositCount: 2, lastDeposit: 1767964723585 },
//   { name: 'Luca B', amountDeposited: 120, totalDeposited: 120, totalSent: 0, depositCount: 4, lastDeposit: 1767964723585 },
//   { name: 'Pat N', amountDeposited: 30, totalDeposited: 30, totalSent: 0, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'Kai G', amountDeposited: 15, totalDeposited: 15, totalSent: 0, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'George', amountDeposited: 40, totalDeposited: 40, totalSent: 0, depositCount: 2, lastDeposit: 1767964723585 },
// ];

// const players = mockPlayers;

const date = new Date();
const POLL_INTERVAL_MS = 30_000;

const Home = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [transactionWindowHours, setTransactionWindowHours] = useState<
    number | null
  >(null);
  const [expandedPlayers, setExpandedPlayers] = useState<Set<string>>(
    () => new Set(),
  );
  const totalDeposited =
    Math.round(
      players.reduce((sum, player) => sum + player.amountDeposited, 0) * 100,
    ) / 100 || 0;

  const allExpanded =
    players.length > 0 && expandedPlayers.size === players.length;

  const togglePlayer = (name: string) => {
    setExpandedPlayers((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  const setAllExpanded = (expanded: boolean) => {
    setExpandedPlayers(expanded ? new Set(players.map((p) => p.name)) : new Set());
  };

  const refreshTransactions = async () => {
    try {
      const tempPlayers: Player[] = [];
      const response = await getTransactions();
      const transactions = response.transactions;
      for (const transaction of transactions) {
        const date = new Date(transaction.created).getTime();
        const name = getPlayerName(transaction.counterparty.name);
        const amount = transaction.amount / 100;
        const isDeposit = amount > 0;

        const index = tempPlayers.findIndex((player) => player.name === name);
        if (index !== -1) {
          if (isDeposit) {
            tempPlayers[index].depositCount++;
            tempPlayers[index].totalDeposited += amount;
          } else {
            tempPlayers[index].totalSent += Math.abs(amount);
          }
          tempPlayers[index].amountDeposited += amount;
          tempPlayers[index].lastDeposit = date;
        } else {
          tempPlayers.push({
            name: name,
            amountDeposited: amount,
            totalDeposited: isDeposit ? amount : 0,
            totalSent: isDeposit ? 0 : Math.abs(amount),
            depositCount: isDeposit ? 1 : 0,
            lastDeposit: date,
          });
        }
      }
      setPlayers(tempPlayers);
      setTransactionWindowHours(response.transactionWindowHours);
      setErrorMessage('');
      setShowRecoveryModal(false);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      if (error instanceof ApiError && error.status === 502) {
        setShowRecoveryModal(true);
      }
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to load transactions',
      );
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!document.hidden) {
        await refreshTransactions();
      }
    };

    fetchData();
    const interval = window.setInterval(fetchData, POLL_INTERVAL_MS);
    const handleVisibilityChange = () => fetchData();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const averagePerPlayer = players.length
    ? Math.round((totalDeposited * 100) / players.length) / 100 || 0
    : 0;
  const transactionWindowLabel = transactionWindowHours
    ? transactionWindowHours % 24 === 0
      ? `${transactionWindowHours / 24} ${transactionWindowHours === 24 ? 'day' : 'days'}`
      : `${transactionWindowHours} ${transactionWindowHours === 1 ? 'hour' : 'hours'}`
    : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <Spade className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {date.toLocaleDateString('en-us', { weekday: 'long' })} Night
                Poker
              </h1>
              <p className="text-muted-foreground text-sm">
                Game Session •{' '}
                {date.toLocaleDateString('en-us', {
                  month: 'long',
                  day: 'numeric',
                })}
                {transactionWindowLabel && ` • ${transactionWindowLabel}`}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10 space-y-10">
        {errorMessage && (
          <p className="text-center text-sm text-red-500" role="alert">
            {errorMessage}
          </p>
        )}

        <section>
          <GameStats
            totalDeposited={totalDeposited}
            averagePerPlayer={averagePerPlayer}
            playerCount={players.length}
          />
        </section>

        <section>
          <PlayerList
            players={players}
            expandedPlayers={expandedPlayers}
            onTogglePlayer={togglePlayer}
          />
        </section>
      </main>

      <footer className="border-t border-border mt-auto">
        <div className="container mx-auto px-6 py-6 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 sm:hidden">
            <button
              className="flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-poker-emerald/60"
              disabled={allExpanded}
              onClick={() => setAllExpanded(true)}
              type="button"
            >
              <ChevronDown className="w-4 h-4" />
              Expand all
            </button>
            <button
              className="flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-poker-emerald/60"
              disabled={expandedPlayers.size === 0}
              onClick={() => setAllExpanded(false)}
              type="button"
            >
              <ChevronUp className="w-4 h-4" />
              Collapse all
            </button>
          </div>
          <p className="text-center text-muted-foreground text-sm">
            Poker Game Tracker • All deposits are tracked in real-time
          </p>
        </div>
      </footer>

      {showRecoveryModal && (
        <div
          aria-labelledby="recovery-title"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
        >
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <button
              aria-label="Close recovery dialog"
              className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => setShowRecoveryModal(false)}
              type="button"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-poker-gold/15 text-poker-gold">
              <TriangleAlert className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold" id="recovery-title">
              Transaction service unavailable
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              The Worker could not retrieve transactions from Monzo. Check that
              the Monzo access token is active, then update the Worker secret if
              necessary.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 font-medium transition-colors hover:border-poker-emerald/60"
                href="https://developers.monzo.com/"
                rel="noreferrer"
                target="_blank"
              >
                Monzo Developer Tools
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </a>
              <a
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 font-medium transition-colors hover:border-poker-emerald/60"
                href="https://dash.cloudflare.com/"
                rel="noreferrer"
                target="_blank"
              >
                Cloudflare Dashboard
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </a>
            </div>

            <button
              className="mt-4 w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              onClick={() => setShowRecoveryModal(false)}
              type="button"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
