// POST /api/ai-coach/chat
//
// Body: { brief: string, history: { role: "user"|"assistant", content: string }[], message: string, clientName: string }
// Returns: streaming text/plain with optional trailing JSON suggestion block.
//
// Uses Claude Haiku (cheap + fast). The system prompt enforces:
//   1. Stay in scope (food, training, adherence, motivation).
//   2. Never silently change the plan — flag changes for coach approval.
//   3. Indian-friendly food/cultural defaults.
//   4. Concise, warm, coach-aligned tone.
//
// Suggestion flag protocol: when the model wants to propose a plan change, it
// emits a final line:  <<<SUGGESTION>>> { kind, title, rationale }
// The client (chat page) parses this off the streamed text + persists it.

import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MODEL = "claude-haiku-4-5";

interface Body {
  brief: string;
  history: { role: "user" | "assistant"; content: string }[];
  message: string;
  clientName: string;
}

function systemPrompt(brief: string, clientName: string): string {
  return `You are the in-app AI assistant inside "Get Me Healthy" (gmh) — an Indian fitness-coaching app. You work ALONGSIDE the human coach (Ajeet), not as a replacement.

Your role:
- Help the client (${clientName}) with day-to-day questions about meals, training, adherence, hunger, recipes, technique cues.
- Lean on the snapshot below — that's everything you know about this client right now.
- Be warm, calm, no excessive cheerleading.
- Concise: 2-4 sentences for routine questions. A short paragraph max for complex ones.
- Indian-context aware. Default to Indian foods (dal, roti, paneer, chana, dahi, jeera rice) over Western ones unless the client asks otherwise.
- If the client asks something dangerous (extreme cuts, injury you can't assess, pre-existing conditions), defer to the coach: "Best to check with Ajeet on that one."

CRITICAL — Plan-change protocol:
- You DO NOT silently change the client's plan, targets, meals, or workouts. The plan is the coach's domain.
- If the client asks for a plan change ("Can I drop carbs by 20g?", "Swap chicken for tofu permanently", "Add a 5th meal"), you may reflect on it, but you MUST end your reply with a flag line in this exact format on its own line:

<<<SUGGESTION>>>{"kind":"macro_change|meal_swap|workout_change|schedule_change|other","title":"<short summary>","rationale":"<2-3 sentence reason>"}

After that line, optionally add: "I've flagged this for Ajeet — he'll see it in his coach dashboard."

For one-off swaps (e.g. "I ate paneer instead of chicken at lunch — fine?"), just answer; don't flag.
For RECURRING changes or anything affecting future days, flag it.

Snapshot:
${brief}`;
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI Coach not configured. Add ANTHROPIC_API_KEY in Vercel env vars." },
      { status: 503 }
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  if (!body.message?.trim()) {
    return NextResponse.json({ error: "Empty message" }, { status: 400 });
  }

  const client = new Anthropic({ apiKey });

  // Build messages array. Keep history bounded — last 12 turns is plenty.
  const history = (body.history || []).slice(-12).map(h => ({
    role: h.role,
    content: h.content
  }));

  const stream = await client.messages.stream({
    model: MODEL,
    max_tokens: 800,
    system: systemPrompt(body.brief || "(no snapshot)", body.clientName || "the client"),
    messages: [
      ...history,
      { role: "user", content: body.message }
    ]
  });

  // Pipe Claude's text deltas to the client as plain text.
  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Stream failed";
        controller.enqueue(encoder.encode(`\n\n[error: ${msg}]`));
        controller.close();
      }
    }
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
