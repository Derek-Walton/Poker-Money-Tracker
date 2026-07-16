'use client';
import { Spade } from 'lucide-react';
import GameStats from '@/components/GameStats';
import PlayerList from '@/components/PlayerList';
import { getTransactions } from '@/utilities/api';
import { useState, useEffect } from 'react';

type Player = {
  name: string;
  amountDeposited: number;
  depositCount: number;
  lastDeposit: number;
};

// Mock data for demonstration
// const mockPlayers: Player[] = [
//   { name: 'Derek W', amountDeposited: 20, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'Jordan DK', amountDeposited: 150, depositCount: 5, lastDeposit: 1767964723585 },
//   { name: 'Sam P', amountDeposited: 30, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'Seamus M', amountDeposited: 60, depositCount: 2, lastDeposit: 1767964723585 },
//   { name: 'Luca B', amountDeposited: 120, depositCount: 4, lastDeposit: 1767964723585 },
//   { name: 'Pat N', amountDeposited: 30, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'Kai G', amountDeposited: 15, depositCount: 1, lastDeposit: 1767964723585 },
//   { name: 'George', amountDeposited: 40, depositCount: 2, lastDeposit: 1767964723585 },
// ];

// const players = mockPlayers;

const date = new Date();
const POLL_INTERVAL_MS = 30_000;

const Home = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [dashboardToken, setDashboardToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const totalDeposited = players.reduce((sum, p) => sum + p.amountDeposited, 0);

  const refreshTransactions = async (token: string) => {
    try {
      const tempPlayers: Player[] = [];
      const transactions = await getTransactions(token);
      const dateNow = Date.now();
      for (const transaction of transactions) {
        const date = new Date(transaction.created).getTime();
        // Check if the transaction was within the last 24 hours
        if (date > dateNow - 1000 * 60 * 60 * 24) {
        // if (date > dateNow - 1000 * 60 * 60 * 48) {
          const name = transaction.counterparty.name;
          const amount = transaction.amount / 100;

          const index = tempPlayers.findIndex((player) => player.name === name);
          if (index !== -1) {
            tempPlayers[index].depositCount++;
            tempPlayers[index].amountDeposited += amount;
            tempPlayers[index].lastDeposit = date;
            
          } else {
            tempPlayers.push({
              name: name,
              amountDeposited: amount,
              depositCount: 1,
              lastDeposit: date
            });
          }
        }
      }
      setPlayers(tempPlayers);
      setErrorMessage('');
    } catch (error) {
      console.error('Error fetching transactions:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to load transactions';
      setErrorMessage(message);

      if (message === 'Incorrect dashboard token') {
        setDashboardToken('');
      }
    }
  };

  useEffect(() => {
    if (!dashboardToken) {
      return;
    }

    const fetchData = async () => {
      if (!document.hidden) {
        await refreshTransactions(dashboardToken);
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
  }, [dashboardToken]);

  const submitDashboardToken = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = tokenInput.trim();

    if (token) {
      setErrorMessage('');
      setDashboardToken(token);
      setTokenInput('');
    }
  };

  const averagePerPlayer = players.length
    ? Math.round((totalDeposited * 100) / players.length) / 100
    : 0;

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
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10 space-y-10">
        {!dashboardToken && (
          <section className="mx-auto max-w-md rounded-lg border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground">
              Unlock dashboard
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter the dashboard token configured in Cloudflare. It is kept in
              this browser tab only.
            </p>
            <form className="mt-4 space-y-3" onSubmit={submitDashboardToken}>
              <input
                aria-label="Dashboard token"
                autoComplete="current-password"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
                onChange={(event) => setTokenInput(event.target.value)}
                required
                type="password"
                value={tokenInput}
              />
              <button
                className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground"
                type="submit"
              >
                View transactions
              </button>
            </form>
          </section>
        )}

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
          <PlayerList players={players} />
        </section>
      </main>

      <footer className="border-t border-border mt-auto">
        <div className="container mx-auto px-6 py-6">
          <p className="text-center text-muted-foreground text-sm">
            Poker Game Tracker • All deposits are tracked in real-time
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
