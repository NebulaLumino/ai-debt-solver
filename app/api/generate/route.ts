import { NextRequest, NextResponse } from 'next/server';

let _clientPromise: Promise<any> | null = null;

async function getClient() {
  if (!_clientPromise) {
    _clientPromise = (async () => {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: 'https://api.deepseek.com/v1',
      });
    })();
  }
  return _clientPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();
    const debts = inputs?.debts || '';
    const monthlyIncome = inputs?.monthlyIncome || '';
    const extraPayment = inputs?.extraPayment || '';
    const strategy = inputs?.strategy || '';

    const prompt = `You are a certified financial planner specializing in debt elimination. Create a comprehensive debt payoff strategy based on:

Debts (balances, rates, minimums): ${debts}
Monthly Take-Home Income: $${monthlyIncome}
Extra Monthly Payment Available: $${extraPayment || '0'}
Preferred Strategy: ${strategy || 'Not specified'}

Provide:
1. Complete debt summary sorted by priority (interest rate or balance)
2. Recommended debt payoff strategy (Avalanche vs Snowball vs Hybrid)
3. Month-by-month payoff timeline for each debt
4. Total interest saved compared to minimum payments only
5. Specific payment allocation instructions (which debt to attack first)
6. Signs of debt relief progress and milestones
7. Warning about predatory debt traps to avoid
8. Budget adjustments to find more debt-payoff money

Use concrete numbers. Calculate total interest and payoff dates.`;

    const client = await getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });
    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
