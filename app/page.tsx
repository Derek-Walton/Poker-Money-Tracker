'use client';
import { Spade } from 'lucide-react';
import GameStats from '@/components/GameStats';
import PlayerList from '@/components/PlayerList';
import { getAccountId, getTransactions } from '@/utilities/api';
import { useState, useEffect } from 'react';

type Player = {
  name: string;
  amountDeposited: number;
  depositCount: number;
  lastDeposit: number;
};

// Mock data for demonstration
// const mockPlayers: Player[] = [
//   { name: 'Derek W', amountDeposited: 20, depositCount: 1 },
//   { name: 'Jordan DK', amountDeposited: 150, depositCount: 5 },
//   { name: 'Sam P', amountDeposited: 30, depositCount: 1 },
//   { name: 'Seamus M', amountDeposited: 60, depositCount: 2 },
//   { name: 'Luca B', amountDeposited: 120, depositCount: 4 },
//   { name: 'Pat N', amountDeposited: 30, depositCount: 1 },
//   { name: 'Kai G', amountDeposited: 15, depositCount: 1 },
//   { name: 'George', amountDeposited: 40, depositCount: 2 },
// ];

// const players = mockPlayers;

const date = new Date();
const dateNow = Date.now();

const accountId = await getAccountId();

const Home = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const totalDeposited = players.reduce((sum, p) => sum + p.amountDeposited, 0);

  const getTransactionsTest = async () => {
    try {
      const tempPlayers: Player[] = [];
      const transactions = await getTransactions(accountId);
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
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await getTransactionsTest();
    };
    
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const averagePerPlayer =
    Math.round((totalDeposited * 100) / players.length) / 100;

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
