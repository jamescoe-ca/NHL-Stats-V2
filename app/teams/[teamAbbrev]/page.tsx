import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TeamRosterClient } from "@/components/team-roster-client";
import { getTeamRoster } from "@/lib/nhl";

type TeamPageProps = {
  params: Promise<{
    teamAbbrev: string;
  }>;
};

export default async function TeamPage({ params }: TeamPageProps) {
  const { teamAbbrev } = await params;
  let roster;

  try {
    roster = await getTeamRoster(teamAbbrev);
  } catch {
    notFound();
  }

  return (
    <main className="page-shell team-page">
      <Link className="back-link" href="/">
        Back to dashboard
      </Link>

      <section className="team-header">
        <div className="team-header-copy">
          <p className="eyebrow">{roster.conferenceName ?? "NHL"} Conference</p>
          <h1>{roster.teamName}</h1>
          <p className="hero-text">
            {roster.teamAbbrev}
            {roster.divisionName ? ` | ${roster.divisionName} Division` : ""}
            {` | ${roster.players.length} players listed`}
          </p>
        </div>
        <div className="team-header-logo">
          {roster.teamLogo ? (
            <Image alt={roster.teamName} height={140} src={roster.teamLogo} width={140} />
          ) : (
            <div className="team-logo-fallback team-logo-large-fallback" />
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Team Roster</p>
            <h2>Full active roster with player metadata.</h2>
          </div>
          <p className="section-copy">Click any player headshot to open a stat summary modal.</p>
        </div>
        <TeamRosterClient players={roster.players} teamAbbrev={roster.teamAbbrev} />
      </section>
    </main>
  );
}
