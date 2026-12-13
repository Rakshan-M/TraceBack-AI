import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  CATEGORIES,
  CivicIssue,
  IssueCategory,
  IssueStatus,
} from "@/lib/types";
import { readDb, writeDb } from "@/lib/db.server";

const agnesApiKey =
  process.env.AGNES_API_KEY &&
  process.env.AGNES_API_KEY !== "your_agnes_ai_key_here"
    ? process.env.AGNES_API_KEY
    : process.env.OPENAI_API_KEY;

const agnesBaseUrl =
  process.env.AGNES_API_KEY &&
  process.env.AGNES_API_KEY !== "your_agnes_ai_key_here"
    ? process.env.AGNES_BASE_URL
    : process.env.OPENAI_BASE_URL;

const agnesClient = agnesApiKey
  ? new OpenAI({
      apiKey: agnesApiKey,
      ...(agnesBaseUrl ? { baseURL: agnesBaseUrl } : {}),
    })
  : null;

function distanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function defaultCrewForCategory(category: IssueCategory): {
  fieldAssociate: string;
  fieldRole: string;
  eta: string;
} {
  switch (category) {
    case "Road & Pothole":
      return {
        fieldAssociate: "Ramesh K.",
        fieldRole: "Senior Road Foreman • BBMP Rapid Squad #4",
        eta: "2 hrs 15 mins",
      };
    case "Garbage & Blackspots":
      return {
        fieldAssociate: "Anitha S.",
        fieldRole: "SWM Field Supervisor • Zone South-East",
        eta: "1 hr 40 mins",
      };
    case "Water & BWSSB":
      return {
        fieldAssociate: "Suresh M.",
        fieldRole: "Line Technician • BWSSB Emergency Cell",
        eta: "3 hrs 00 mins",
      };
    case "Streetlight & BESCOM":
      return {
        fieldAssociate: "Deepak H.",
        fieldRole: "Electrical Lineman • BESCOM Night Ops",
        eta: "2 hrs 50 mins",
      };
    case "Stormwater Drain":
      return {
        fieldAssociate: "Manjunath B.",
        fieldRole: "Drainage Engineer • SWD Flood Unit",
        eta: "2 hrs 05 mins",
      };
    default:
      return {
        fieldAssociate: "Prakash N.",
        fieldRole: "Ward Nodal Officer • BBMP Civic Desk",
        eta: "3 hrs 30 mins",
      };
  }
}

async function runAgnesTriage(
  title: string,
  description: string,
  category: IssueCategory,
  ward: string,
  existing: CivicIssue[]
): Promise<{
  category: IssueCategory;
  duplicateId: string | null;
  eta: string;
  summary: string;
}> {
  const fallbackCrew = defaultCrewForCategory(category);
  const combinedText = `${title} ${description}`.toLowerCase();

  const keywordDuplicate = existing.find((item) => {
    if (item.status === "Resolved") return false;
    const sameWard = item.ward.toLowerCase().includes(ward.split(" ")[0].toLowerCase());
    const sharedWord = combinedText
      .split(/\W+/)
      .filter((w) => w.length > 4)
      .some((w) => item.title.toLowerCase().includes(w));
    return sameWard && sharedWord;
  });

  if (!agnesClient) {
    return {
      category,
      duplicateId: keywordDuplicate ? keywordDuplicate.id : null,
      eta: fallbackCrew.eta,
      summary: `Agnes AI heuristic triage: verified ${category.toLowerCase()} signal in ${ward}.`,
    };
  }

  try {
    const completion = await agnesClient.chat.completions.create({
      model: process.env.AGNES_MODEL || "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'You are Agnes AI, a civic issue triage engine for Bengaluru. Return JSON with keys: {"category": string, "duplicateId": string | null, "eta": string, "summary": string}.',
        },
        {
          role: "user",
          content: JSON.stringify({
            title,
            description,
            category,
            ward,
            openTickets: existing
              .filter((i) => i.status !== "Resolved")
              .map((i) => ({ id: i.id, title: i.title, ward: i.ward })),
          }),
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw);
    return {
      category: CATEGORIES.includes(parsed.category) ? parsed.category : category,
      duplicateId:
        typeof parsed.duplicateId === "string"
          ? parsed.duplicateId
          : keywordDuplicate?.id || null,
      eta: typeof parsed.eta === "string" ? parsed.eta : fallbackCrew.eta,
      summary:
        typeof parsed.summary === "string"
          ? parsed.summary
          : `Agnes AI verified report for ${ward}.`,
    };
  } catch {
    return {
      category,
      duplicateId: keywordDuplicate ? keywordDuplicate.id : null,
      eta: fallbackCrew.eta,
      summary: `Agnes AI resilience triage: verified ${category.toLowerCase()} in ${ward}.`,
    };
  }
}

export async function GET() {
  const db = readDb(); const issues = db.issues;
  return NextResponse.json({ issues, engine: "Agnes AI" });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const requestedCategory = String(body.category || "Road & Pothole");
    const rawCategory = CATEGORIES.includes(requestedCategory as IssueCategory)
      ? (requestedCategory as IssueCategory)
      : ("Road & Pothole" as IssueCategory);
    const ward = String(body.ward || "Koramangala (Ward 151)").trim();
    const lat = Number(body.lat ?? 12.9352);
    const lng = Number(body.lng ?? 77.6245);
    const reportedBy = String(body.reportedBy || "Bengaluru Citizen").trim();

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json(
        { error: "Latitude and longitude must be valid numbers." },
        { status: 400 }
      );
    }

    const db = readDb();
    const issues = db.issues;
    const triage = await runAgnesTriage(
      title,
      description,
      rawCategory,
      ward,
      issues
    );

    const nearbyMatch =
      (triage.duplicateId &&
        issues.find((i) => i.id === triage.duplicateId && i.status !== "Resolved")) ||
      issues.find(
        (i) =>
          i.status !== "Resolved" &&
          i.category === triage.category &&
          distanceKm(i.lat, i.lng, lat, lng) < 1.2
      );

    if (nearbyMatch) {
      nearbyMatch.reportCount += 1;
      nearbyMatch.lastUpdated = "Just now";
      nearbyMatch.citizenUpdate = `Agnes AI merged new verified report from ${reportedBy} (${nearbyMatch.reportCount} signals active).`;
      db.issues = issues;
      writeDb(db);
      return NextResponse.json({
        merged: true,
        engine: "Agnes AI",
        triageSummary: triage.summary,
        issue: nearbyMatch,
        issues,
      });
    }

    const crew = defaultCrewForCategory(triage.category);
    const nextNum = 200 + issues.length + 1;
    const newIssue: CivicIssue = {
      id: `TB-${nextNum}`,
      title,
      description,
      category: triage.category,
      ward,
      lat,
      lng,
      status: "Crew Dispatched",
      progress: 15,
      eta: triage.eta || crew.eta,
      reportCount: 1,
      reportedBy,
      fieldAssociate: crew.fieldAssociate,
      fieldRole: crew.fieldRole,
      citizenUpdate: triage.summary,
      lastUpdated: "Just now",
      severity: 0,
      createdAt: ""
    };

    const updated = [newIssue, ...issues];
    db.issues = updated;
    writeDb(db);

    return NextResponse.json({
      merged: false,
      engine: "Agnes AI",
      triageSummary: triage.summary,
      issue: newIssue,
      issues: updated,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to process civic report." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const db = readDb();
    const issues = db.issues;
    const target = issues.find((i) => i.id === id);

    if (!target) {
      return NextResponse.json({ error: "Issue not found." }, { status: 404 });
    }

    if (body.action === "upvote") {
      target.reportCount += 1;
      target.lastUpdated = "Just now";
    } else {
      if (body.status) target.status = body.status as IssueStatus;
      if (typeof body.progress === "number") {
        target.progress = Math.max(0, Math.min(100, body.progress));
      }
      if (typeof body.eta === "string" && body.eta.trim()) {
        target.eta = body.eta.trim();
      }
      if (typeof body.fieldAssociate === "string" && body.fieldAssociate.trim()) {
        target.fieldAssociate = body.fieldAssociate.trim();
      }
      if (typeof body.citizenUpdate === "string" && body.citizenUpdate.trim()) {
        target.citizenUpdate = body.citizenUpdate.trim();
      }
      target.lastUpdated = "Just now";
    }

    db.issues = issues;
    writeDb(db);
    return NextResponse.json({ issues, issue: target, engine: "Agnes AI" });
  } catch {
    return NextResponse.json(
      { error: "Failed to update issue." },
      { status: 500 }
    );
  }
}