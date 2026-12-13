export type IssueCategory =
  | "Road & Pothole"
  | "Garbage & Blackspots"
  | "Water & BWSSB"
  | "Streetlight & BESCOM"
  | "Stormwater Drain"
  | "Traffic & Signal"
  | "Footpath & Encroachment"
  | "Tree & Park Hazard";

export type IssueStatus =
  | "Reported"
  | "Crew Dispatched"
  | "In Progress"
  | "Resolved";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  ward: string;
  role: "citizen" | "gov_marshal";
  karma: number;
  passwordHash: string;
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  ward: string;
  lat: number;
  lng: number;
  reportCount: number;
  severity: number;
  status: IssueStatus;
  progress: number;
  eta: string;
  fieldAssociate: string;
  fieldRole: string;
  citizenUpdate: string;
  reportedBy: string;
  createdAt: string;
  lastUpdated: string;
}

export interface DatabaseShape {
  users: UserAccount[];
  issues: CivicIssue[];
}

export const CATEGORIES: IssueCategory[] = [
  "Road & Pothole",
  "Garbage & Blackspots",
  "Water & BWSSB",
  "Streetlight & BESCOM",
  "Stormwater Drain",
  "Traffic & Signal",
  "Footpath & Encroachment",
  "Tree & Park Hazard",
];

export const BENGALURU_WARDS = [
  { name: "Silk Board / BTM (Ward 172)", lat: 12.9177, lng: 77.6238 },
  { name: "Koramangala (Ward 151)", lat: 12.9352, lng: 77.6245 },
  { name: "Indiranagar (Ward 80)", lat: 12.9784, lng: 77.6408 },
  { name: "Whitefield (Ward 84)", lat: 12.9855, lng: 77.7361 },
  { name: "HSR Layout (Ward 174)", lat: 12.9116, lng: 77.6389 },
  { name: "Yelahanka (Ward 4)", lat: 13.0976, lng: 77.5818 },
];