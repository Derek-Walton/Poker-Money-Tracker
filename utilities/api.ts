export type Transaction = {
  amount: number;
  created: string;
  counterparty: {
    name: string;
  };
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function getTransactions(
  dashboardToken: string,
): Promise<Transaction[]> {
  if (!apiUrl) {
    throw new Error('NEXT_PUBLIC_API_URL is not configured');
  }

  const response = await fetch(`${apiUrl.replace(/\/$/, '')}/transactions`, {
    headers: { Authorization: `Bearer ${dashboardToken}` },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? 'Incorrect dashboard token'
        : `API request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as { transactions: Transaction[] };
  return body.transactions;
}
