import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    const cleanText = String(text || "").slice(0, 260);
    const apiKey = process.env.SMALLEST_API_KEY;

    if (!apiKey || !cleanText) {
      return NextResponse.json({ fallback: true });
    }

    const res = await fetch(
      "https://waves-api.smallest.ai/api/v1/lightning/get_speech",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: cleanText,
          voice_id: "emily",
          sample_rate: 24000,
          speed: 1.05,
          add_wav_header: true,
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json({ fallback: true });
    }

    const arrayBuffer = await res.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");
    return NextResponse.json({
      fallback: false,
      audioUrl: `data:audio/wav;base64,${base64Audio}`,
    });
  } catch {
    return NextResponse.json({ fallback: true });
  }
}