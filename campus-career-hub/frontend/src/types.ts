export type Application = { id: number; company: string; role: string; location: string; status: string; applied_on: string | null; job_url: string; notes: string };
export type Skill = { id: number; name: string; category: string; proficiency: number };
export type Certificate = { id: number; title: string; issuer: string; issued_on: string | null; credential_url: string };
export type Interview = { id: number; company: string; role: string; scheduled_at: string; mode: string; status: string; notes: string };
export type Project = { id: number; name: string; description: string; tech_stack: string[]; github_url: string; live_url: string };
export type User = { id: number; name: string; email: string };
export type MatchResult = { score: number; matched: string[]; missing: string[]; message: string };
