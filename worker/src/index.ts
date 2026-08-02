interface Env {
  ALLOWED_ORIGIN: string;
  MONZO_ACCESS_TOKEN: string;
  TRANSACTION_WINDOW_HOURS: string;
}

interface MonzoAccount {
  id: string;
  closed?: boolean;
}

interface MonzoTransaction {
  amount: number;
  created: string;
  counterparty?: {
    name?: string;
  };
}

const MONZO_API_URL = 'https://api.monzo.com';
const TRANSACTION_PAGE_SIZE = 100;

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const corsHeaders = getCorsHeaders(origin, env.ALLOWED_ORIGIN);

    if (request.method === 'OPTIONS') {
      if (!corsHeaders) {
        return new Response(null, { status: 403 });
      }

      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET') {
      return json({ error: 'Method not allowed' }, 405, corsHeaders);
    }

    if (!corsHeaders) {
      return json({ error: 'Origin not allowed' }, 403);
    }

    const url = new URL(request.url);
    if (url.pathname !== '/transactions') {
      return json({ error: 'Not found' }, 404, corsHeaders);
    }

    try {
      const transactionWindowHours = Number(env.TRANSACTION_WINDOW_HOURS);
      if (!Number.isFinite(transactionWindowHours) || transactionWindowHours <= 0) {
        throw new Error('TRANSACTION_WINDOW_HOURS must be a positive number');
      }

      const transactionWindowMs = transactionWindowHours * 60 * 60 * 1000;
      const transactionWindowStart = new Date(
        Date.now() - transactionWindowMs,
      ).toISOString();
      const accountId = await getAccountId(env.MONZO_ACCESS_TOKEN);
      const transactions = await getTransactions(
        env.MONZO_ACCESS_TOKEN,
        accountId,
        transactionWindowStart,
      );

      return json(
        {
          transactionWindowHours,
          transactions: transactions
            .filter(
              (transaction) =>
                new Date(transaction.created).getTime() >
                Date.now() - transactionWindowMs,
            )
            .map((transaction) => ({
              amount: transaction.amount,
              created: transaction.created,
              counterparty: {
                name: transaction.counterparty?.name ?? 'Unknown',
              },
            })),
        },
        200,
        corsHeaders,
      );
    } catch (error) {
      console.error('Monzo proxy request failed', error);
      return json({ error: 'Unable to retrieve transactions' }, 502, corsHeaders);
    }
  },
};

export default worker;

async function getAccountId(accessToken: string): Promise<string> {
  const body = await monzoRequest<{ accounts: MonzoAccount[] }>(
    '/accounts',
    accessToken,
  );
  const account = body.accounts.find((candidate) => !candidate.closed);

  if (!account) {
    throw new Error('No active Monzo account found');
  }

  return account.id;
}

async function getTransactions(
  accessToken: string,
  accountId: string,
  since: string,
): Promise<MonzoTransaction[]> {
  const query = new URLSearchParams({
    account_id: accountId,
    limit: String(TRANSACTION_PAGE_SIZE),
    since,
  });
  const body = await monzoRequest<{ transactions: MonzoTransaction[] }>(
    `/transactions?${query}`,
    accessToken,
  );

  return body.transactions;
}

async function monzoRequest<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch(`${MONZO_API_URL}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error(`Monzo returned ${response.status}`);
  }

  return (await response.json()) as T;
}

function getCorsHeaders(
  origin: string | null,
  allowedOrigin: string,
): Headers | null {
  if (origin !== allowedOrigin && !isLocalOrigin(origin)) {
    return null;
  }

  return new Headers({
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  });
}

function isLocalOrigin(origin: string | null): origin is string {
  if (!origin) {
    return false;
  }

  const url = new URL(origin);
  return (
    (url.hostname === 'localhost' || url.hostname === '127.0.0.1') &&
    (url.protocol === 'http:' || url.protocol === 'https:')
  );
}

function json(
  body: unknown,
  status: number,
  headers: Headers | null = null,
): Response {
  const responseHeaders = new Headers(headers ?? undefined);
  responseHeaders.set('Content-Type', 'application/json');
  responseHeaders.set('Cache-Control', 'no-store');

  return Response.json(body, { status, headers: responseHeaders });
}
