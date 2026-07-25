export type Transaction = {
  amount: number;
  created: string;
  counterparty: {
    name: string;
  };
};

export type TransactionResponse = {
  transactions: Transaction[];
  transactionWindowHours: number;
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

export async function getTransactions(): Promise<TransactionResponse> {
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

  return response.json() as Promise<TransactionResponse>;
}
