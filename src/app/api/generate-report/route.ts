import Groq from 'groq-sdk';
import { NextRequest } from 'next/server';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { dataContext, reportType } = await req.json();

    const prompt = `You are InsightFlow AI's report generation engine. Generate a concise, professional ${reportType || 'executive summary'} based on this data context:

${dataContext || `
Dataset: Hospital Resource Analytics (4.2M rows, 24 hospitals)
- ICU Occupancy: avg 72.4%, 3 hospitals >90% (critical)
- Patient Admissions: 847/day (+12.4% WoW)
- Staff Utilization: 84.7%
- Critical Anomalies: 8 detected today
- Revenue Forecast: +18.4% (30-day, 87.6% confidence)
- GPU Processing: 47.3× speedup via NVIDIA RAPIDS
- Cost Savings MTD: $284,920
- Anomalies: 2,847 total (2 critical, 4 high, 2 medium)
`}

Generate a structured report with:
1. Executive Summary (3-4 sentences)
2. Key Metrics (bullet list with actual numbers)
3. Critical Alerts (prioritized)
4. AI Recommendations (top 3, with ROI estimates)
5. 30-Day Outlook

Keep it sharp, data-driven, and actionable. Use markdown formatting.`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 1500,
      stream: false,
    });

    return new Response(
      JSON.stringify({ content: completion.choices[0]?.message?.content || '' }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
