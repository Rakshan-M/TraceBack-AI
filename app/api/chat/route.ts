import { NextResponse } from "next/server";
import OpenAI from "openai";

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = String(body.message || "").trim();
    const contextSummary = String(body.context || "");

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    if (!client) {
      return NextResponse.json({
        reply: `Agnes AI here! For "${message}" — you can file a verified report with a photo & GPS pin under Report, check Red Zones on the map, or track progress and ETAs in Feed. (${contextSummary})`,
        model: "agnes-local-fallback",
      });
    }

    const completion = await client.chat.completions.create({
      model: "gpt-5-nano",
      messages: [
        {
          role: "system",
          content: `You are Agnes AI, the helpful Bengaluru civic assistant inside TRACEBACK AI. Keep answers concise, clear, and practical for citizens and ward marshals. Live grid context: ${contextSummary}`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      "Agnes AI is ready to help you report or track Bengaluru civic issues.";

    return NextResponse.json({ reply, model: "gpt-5-nano" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({
      reply:
        "Agnes AI assistant is temporarily busy — try reporting directly via the Report tab or check Red-Zone Map for live ward updates.",
      model: "fallback",
    });
  }
}
