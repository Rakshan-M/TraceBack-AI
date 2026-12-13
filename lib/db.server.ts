import fs from "fs";
import path from "path";
import { CivicIssue, DatabaseShape } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

const INITIAL_DB: DatabaseShape = {
  users: [
    {
      id: "USR-1",
      name: "Karthik Gowda",
      email: "karthik@nammablr.in",
      ward: "Koramangala (Ward 151)",
      role: "citizen",
      karma: 140,
      passwordHash: "demo123",
    },
    {
      id: "USR-2",
      name: "Inspector Kavitha Rao",
      email: "marshal@bbmp-demo.in",
      ward: "Silk Board / BTM (Ward 172)",
      role: "gov_marshal",
      karma: 320,
      passwordHash: "marshal123",
    },
  ],
  issues: [
    {
      id: "TB-201",
      title: "Silk Board Flyover Ramp Crater Mess",
      description:
        "Deep waterlogged craters right before the ramp slowing two-wheelers and BMTC buses during peak rush.",
      category: "Road & Pothole",
      ward: "Silk Board / BTM (Ward 172)",
      lat: 12.9177,
      lng: 77.6238,
      reportCount: 24,
      severity: 9,
      status: "In Progress",
      progress: 70,
      eta: "2 hrs 45 mins",
      fieldAssociate: "Ramesh K.",
      fieldRole: "Senior Road Foreman • BBMP Rapid Squad #4",
      citizenUpdate:
        "Cold-mix hot patch crew actively compacting outer lane; traffic marshals guiding commuters smooth.",
      reportedBy: "Karthik Gowda",
      createdAt: "Today, 08:15 AM",
      lastUpdated: "6 mins ago",
    },
    {
      id: "TB-202",
      title: "Ejipura Junction Garbage Blackspot",
      description:
        "Mixed waste bags and debris piling up near the bus shelter every morning.",
      category: "Garbage & Blackspots",
      ward: "Koramangala (Ward 151)",
      lat: 12.9385,
      lng: 77.6266,
      reportCount: 16,
      severity: 8,
      status: "Crew Dispatched",
      progress: 35,
      eta: "1 hr 50 mins",
      fieldAssociate: "Anitha S.",
      fieldRole: "SWM Field Supervisor • Zone South-East",
      citizenUpdate:
        "Tipper compactor #KA-01-G-4412 rolled out and clearing priority bags; lime spray next.",
      reportedBy: "Nandini R.",
      createdAt: "Today, 09:40 AM",
      lastUpdated: "14 mins ago",
    },
    {
      id: "TB-203",
      title: "100 Feet Road Pipeline Leak Near Metro Pillar",
      description:
        "Pressurized water seepage bubbling onto asphalt near cafe row.",
      category: "Water & BWSSB",
      ward: "Indiranagar (Ward 80)",
      lat: 12.9784,
      lng: 77.6408,
      reportCount: 12,
      severity: 8,
      status: "In Progress",
      progress: 55,
      eta: "3 hrs 20 mins",
      fieldAssociate: "Suresh M.",
      fieldRole: "Line Technician • BWSSB Emergency Cell",
      citizenUpdate:
        "Main valve throttled safely; technician team replacing faulty coupler joint right now.",
      reportedBy: "Vikram Shenoy",
      createdAt: "Today, 11:05 AM",
      lastUpdated: "19 mins ago",
    },
    {
      id: "TB-204",
      title: "ITPL Service Road Streetlights Dark Stretch",
      description:
        "Five consecutive poles unlit along the evening commuter stretch.",
      category: "Streetlight & BESCOM",
      ward: "Whitefield (Ward 84)",
      lat: 12.9855,
      lng: 77.7361,
      reportCount: 8,
      severity: 7,
      status: "Crew Dispatched",
      progress: 25,
      eta: "4 hrs 15 mins",
      fieldAssociate: "Deepak H.",
      fieldRole: "Electrical Lineman • BESCOM Night Ops",
      citizenUpdate:
        "Bucket lift unit en route to check feeder relay and restore full illumination before dusk peak.",
      reportedBy: "Meghana P.",
      createdAt: "Today, 01:20 PM",
      lastUpdated: "32 mins ago",
    },
    {
      id: "TB-205",
      title: "HSR 27th Main Stormwater Drain Choke",
      description:
        "Dry leaves and plastic wrappers blocking grate inlet ahead of evening showers.",
      category: "Stormwater Drain",
      ward: "HSR Layout (Ward 174)",
      lat: 12.9116,
      lng: 77.6389,
      reportCount: 4,
      severity: 6,
      status: "Resolved",
      progress: 100,
      eta: "Resolved",
      fieldAssociate: "Prakash N.",
      fieldRole: "SWD Desilting Lead • Ward 174",
      citizenUpdate:
        "Drain desilted, flow tested, and photo proof logged. Zero waterlogging risk now.",
      reportedBy: "Aditya Nair",
      createdAt: "Yesterday",
      lastUpdated: "1 hr ago",
    },
  ] as CivicIssue[],
};

export function readDb(): DatabaseShape {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2));
      return INITIAL_DB;
    }
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : INITIAL_DB.users,
      issues: Array.isArray(parsed.issues) ? parsed.issues : INITIAL_DB.issues,
    };
  } catch {
    return INITIAL_DB;
  }
}

export function writeDb(db: DatabaseShape): void {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error("Error writing DB:", err);
  }
}