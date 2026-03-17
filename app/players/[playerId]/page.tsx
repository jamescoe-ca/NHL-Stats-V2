import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlayerDetail } from "@/lib/nhl";

type PlayerPageProps = {
  params: Promise<{
    playerId: string;
  }>;
};

export default async function PlayerPage({ params }: PlayerPageProps) {
  const { playerId } = await params;
  const numericPlayerId = Number(playerId);

  if (!Number.isInteger(numericPlayerId)) {
    notFound();
  }

  const player = await getPlayerDetail(numericPlayerId);

  return (
    <main className="page-shell player-page">
      <Link className="back-link" href="/">
        Back to dashboard
      </Link>

      <section className="player-detail-hero">
        <div className="player-detail-copy">
          <p className="eyebrow">{player.teamName}</p>
          <h1>{player.fullName}</h1>
          <p className="hero-text">
            {player.position}
            {player.sweaterNumber ? ` • #${player.sweaterNumber}` : ""}
            {player.shootsCatches ? ` • Shoots/Catches ${player.shootsCatches}` : ""}
          </p>
          <div className="detail-metadata">
            {player.birthDate ? <p>Born: {player.birthDate}</p> : null}
            {player.birthCity ? <p>Hometown: {[player.birthCity, player.birthProvince].filter(Boolean).join(", ")}</p> : null}
            {player.draftYear ? <p>Draft year: {player.draftYear}</p> : null}
          </div>
        </div>
        {player.headshot ? (
          <Image alt={player.fullName} className="detail-headshot" height={220} src={player.headshot} width={220} />
        ) : null}
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Season Snapshot</p>
            <h2>Regular-season production.</h2>
          </div>
        </div>
        <div className="detail-stat-grid">
          <div className="detail-stat-card">
            <span>Points</span>
            <strong>{player.featuredStats.points}</strong>
          </div>
          <div className="detail-stat-card">
            <span>Goals</span>
            <strong>{player.featuredStats.goals}</strong>
          </div>
          <div className="detail-stat-card">
            <span>Assists</span>
            <strong>{player.featuredStats.assists}</strong>
          </div>
          <div className="detail-stat-card">
            <span>Games Played</span>
            <strong>{player.featuredStats.gamesPlayed}</strong>
          </div>
          <div className="detail-stat-card">
            <span>Shots</span>
            <strong>{player.featuredStats.shots}</strong>
          </div>
          <div className="detail-stat-card">
            <span>Power-Play Points</span>
            <strong>{player.featuredStats.powerPlayPoints}</strong>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Recent Form</p>
            <h2>Last five games.</h2>
          </div>
        </div>
        <div className="standings-table">
          <div className="table-head">
            <span>Date</span>
            <span>Opponent</span>
            <span>Line</span>
            <span>TOI</span>
          </div>
          {player.last5Games.map((game) => (
            <div className="table-row" key={`${game.gameDate}-${game.opponentAbbrev}`}>
              <span>{game.gameDate}</span>
              <span>{game.opponentAbbrev}</span>
              <span>
                {game.goals}G {game.assists}A {game.points}P
              </span>
              <span>{game.toi}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
