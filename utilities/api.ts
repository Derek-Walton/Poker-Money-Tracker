export type Transaction = {
  amount: number;
  created: string;
  counterparty: {
    name: string;
  };
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getTransactions(): Promise<Transaction[]> {
  if (!apiUrl) {
    throw new Error('NEXT_PUBLIC_API_URL is not configured');
  }

  const response = await fetch(`${apiUrl.replace(/\/$/, '')}/transactions`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new ApiError(
      `API request failed with status ${response.status}`,
      response.status,
    );
  }

  const body = (await response.json()) as { transactions: Transaction[] };
  return body.transactions;
}
