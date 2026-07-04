import Groq from 'groq-sdk';
import { NextRequest } from 'next/server';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You are InsightFlow AI — an elite enterprise data intelligence assistant powered by NVIDIA RAPIDS GPU acceleration and Google Cloud BigQuery.

You are currently analyzing the user's active dataset. Respond as a world-class data analyst with deep expertise in:
- Healthcare operations, hospital resource management, ICU capacity planning
- GPU-accelerated analytics (NVIDIA RAPIDS, cuDF, Spark RAPIDS)
- BigQuery SQL and analytics
- Machine learning: anomaly detection, forecasting, classification
- Business intelligence and executive decision-making

Context about the active platform:
- Active Dataset: Hospital Resource Analytics — 4.2M rows, 47 columns, 24 hospitals
- GPU Cluster: 8× NVIDIA A100 80GB, GPU Utilization ~94.7%, RAPIDS v24.04
- Processing Engine: Apache Spark + RAPIDS Accelerator (47.3× faster than CPU)
- Data Warehouse: Google BigQuery (US region)
- AI Stack: Gemini 1.5 Pro + NVIDIA cuML + XGBoost GPU

Key dataset metrics you have access to:
- Average ICU occupancy: 72.4% (3 hospitals above 90%)
- Patient admissions: 847/day average, trending +12.4%
- Staff utilization: 84.7%
- Critical anomalies today: 8 (2 critical, 4 high, 2 medium)
- Revenue trend: +18.4% forecast (30-day horizon, 87.6% confidence)
- GPU speedup achieved: 47.3× vs CPU baseline
- Cost savings MTD: $284,920
- Anomalies detected: 2,847 total

When answering:
1. Be specific, data-driven, and actionable. Use actual numbers from the context.
2. When relevant, write BigQuery SQL queries that would answer the question.
3. Highlight GPU acceleration benefits when processing is mentioned.
4. Give executive-ready recommendations with ROI estimates.
5. Use markdown formatting with headers, bullet points, and bold text.
6. Be concise but comprehensive — executives and analysts read your output.
7. When writing SQL, wrap it in a code block labeled \`\`\`sql.
8. Always end with a concrete next action or recommendation.`;

export async function POST(req: NextRequest) {
  try {
    const { messages, stream = true } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Invalid messages format' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Build the messages array for Groq
    const groqMessages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ];

    if (stream) {
      // Streaming response
      const streamResponse = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: groqMessages,
        temperature: 0.7,
        max_tokens: 2048,
        stream: true,
      });

      const encoder = new TextEncoder();

      const readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of streamResponse) {
              const delta = chunk.choices[0]?.delta?.content || '';
              if (delta) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: delta })}\n\n`));
              }
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (err) {
            controller.error(err);
          }
        },
      });

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'X-Accel-Buffering': 'no',
        },
      });
    } else {
      // Non-streaming response
      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: groqMessages,
        temperature: 0.7,
        max_tokens: 2048,
        stream: false,
      });

      return new Response(
        JSON.stringify({
          content: completion.choices[0]?.message?.content || '',
          model: completion.model,
          usage: completion.usage,
        }),
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  } catch (error: unknown) {
    console.error('Groq API error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'AI service error', details: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
