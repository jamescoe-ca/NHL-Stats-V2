import Image from "next/image";
import Link from "next/link";
import { getTeamDirectory } from "@/lib/nhl";

export default async function HomePage() {
  const teamDirectory = await getTeamDirectory();

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Live NHL Intelligence</p>
          <h1>Pierce&apos;s Player Production and Stats</h1>
          <p className="hero-text">
            This starter app pulls live NHL data and turns it into a web dashboard for team and player exploration.
          </p>
        </div>
      </section>

      <section className="section" id="teams">
        <div className="section-heading">
          <div>
            <p className="eyebrow">All NHL Teams</p>
          </div>
        </div>
        <div className="division-grid">
          {teamDirectory.map((division) => (
            <article className="division-card" key={`${division.conferenceName}-${division.divisionName}`}>
              <div className="division-heading">
                <p className="panel-label">{division.conferenceName} Conference</p>
                <h3>{division.divisionName} Division</h3>
              </div>
              <div className="team-logo-grid">
                {division.teams.map((team) => (
                  <Link
                    aria-label={team.teamName}
                    className="team-logo-button"
                    href={`/teams/${team.teamAbbrev}`}
                    key={team.teamAbbrev}
                  >
                    <div className="team-logo-chip">
                      {team.teamLogo ? (
                        <Image alt={team.teamName} height={72} src={team.teamLogo} width={72} />
                      ) : (
                        <div className="team-logo-fallback team-logo-large-fallback" />
                      )}
                    </div>
                    <span>{team.teamName}</span>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

    </main>
  );
}
