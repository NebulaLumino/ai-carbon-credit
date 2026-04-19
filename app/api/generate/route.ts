import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { entityType, country, annualEmissions, energyMix, offsetGoal, carbonPrice, budget, description } = await req.json();

    const prompt = `You are an AI expert in carbon credits and carbon market mechanisms. Analyze the following carbon credit scenario and provide a comprehensive marketplace strategy.

Carbon Profile:
- Entity Type: ${entityType}
- Country/Region: ${country}
- Annual CO2 Emissions: ${annualEmissions} metric tons
- Energy Mix: ${energyMix}
- Offset Goal: ${offsetGoal}% of emissions
- Estimated Carbon Price: $${carbonPrice}/ton
- Budget: $${budget}
- Additional Notes: ${description}

Please provide a detailed analysis including:
1. **Carbon Credit Market Overview** for the specified region (current prices, trends, key registries)
2. **Emissions Breakdown** (Scope 1, 2, 3 sources)
3. **Recommended Offset Portfolio** (types of credits: reforestation, renewable, direct capture, etc.)
4. **Carbon Credit Calculator** — how many tons can be offset with the budget
5. **Credit Vintage & Quality Analysis** (VCS, Gold Standard, ACR, etc.)
6. **Cost Optimization Strategy** — maximize offset value per dollar
7. **Timeline** for purchasing and retiring credits
8. **Compliance vs. Voluntary Market Recommendations**
9. **Annual Savings/Investment Breakdown**

Format with clear markdown, tables where helpful, and specific dollar/numerical figures.`;

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json({ error: 'DeepSeek API error', details: error }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ result: content });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Server error', details: message }, { status: 500 });
  }
}
