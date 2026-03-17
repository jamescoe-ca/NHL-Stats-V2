"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { PlayerModalStats, PlayerStatSnapshot, RosterPlayer } from "@/lib/types";

const COUNTRY_NAMES: Record<string, string> = {
  AUT: "Austria",
  CAN: "Canada",
  CZE: "Czechia",
  DEU: "Germany",
  DNK: "Denmark",
  FIN: "Finland",
  FRA: "France",
  GBR: "United Kingdom",
  LVA: "Latvia",
  NOR: "Norway",
  RUS: "Russia",
  SVK: "Slovakia",
  SVN: "Slovenia",
  SWE: "Sweden",
  CHE: "Switzerland",
  USA: "United States"
};

const STAT_ROWS: Array<{
  label: string;
  render: (stats: PlayerStatSnapshot) => string;
}> = [
  { label: "Games", render: (stats) => String(stats.gamesPlayed) },
  { label: "Goals", render: (stats) => String(stats.goals) },
  { label: "Assists", render: (stats) => String(stats.assists) },
  { label: "Points", render: (stats) => String(stats.points) },
  { label: "Shots", render: (stats) => String(stats.shots) },
  { label: "Plus/Minus", render: (stats) => (stats.plusMinus > 0 ? `+${stats.plusMinus}` : String(stats.plusMinus)) },
  { label: "PIM", render: (stats) => String(stats.pim) },
  { label: "PPG", render: (stats) => String(stats.powerPlayGoals) },
  { label: "PPP", render: (stats) => String(stats.powerPlayPoints) },
  { label: "GWG", render: (stats) => String(stats.gameWinningGoals) },
  { label: "SHG", render: (stats) => String(stats.shorthandedGoals) },
  { label: "SHP", render: (stats) => String(stats.shorthandedPoints) },
  { label: "Shooting", render: (stats) => formatPercent(stats.shootingPctg) },
  { label: "Avg TOI", render: (stats) => stats.avgToi ?? "N/A" },
  { label: "FO%", render: (stats) => formatPercent(stats.faceoffWinningPctg) }
];

type TeamRosterClientProps = {
  players: RosterPlayer[];
  teamAbbrev: string;
};

function formatCountry(countryCode?: string): string {
  return countryCode ? COUNTRY_NAMES[countryCode] ?? countryCode : "N/A";
}

function formatBirthplace(city?: string, province?: string, country?: string): string {
  const countryName = country ? formatCountry(country) : undefined;
  return [city, province, countryName].filter(Boolean).join(", ") || "N/A";
}

function formatMeasurements(player: RosterPlayer): string {
  const imperial =
    player.heightInInches && player.weightInPounds ? `${player.heightInInches}" / ${player.weightInPounds} lb` : "";
  const metric =
    player.heightInCentimeters && player.weightInKilograms
      ? `${player.heightInCentimeters} cm / ${player.weightInKilograms} kg`
      : "";

  return [imperial, metric].filter(Boolean).join(" | ") || "N/A";
}

function formatPercent(value: number | undefined, digits = 1): string {
  return typeof value === "number" ? `${(value * 100).toFixed(digits)}%` : "N/A";
}

function formatSeasonLabel(season: number | undefined): string {
  return season ? `${season}-${String(season + 1).slice(-2)}` : "Current";
}

function formatStatValue(
  stats: PlayerStatSnapshot | undefined,
  formatter: (snapshot: PlayerStatSnapshot) => string
): string {
  return stats ? formatter(stats) : "N/A";
}

function PlayerStatsTable({ stats }: { stats: PlayerModalStats }) {
  const columns = [
    { label: `${formatSeasonLabel(stats.currentSeason)} Season`, stats: stats.regularSeason, toneClassName: "is-current" },
    { label: "Career Regular", stats: stats.careerRegularSeason, toneClassName: "is-career" },
    { label: "Career Playoffs", stats: stats.playoffs, toneClassName: "is-playoffs" }
  ];

  return (
    <section className="modal-stats-section">
      <div className="modal-section-heading">
        <div>
          <p className="panel-label">Cross-Tab Comparison</p>
          <h3>One table, full stat context.</h3>
        </div>
        <p className="section-copy">Current season, career regular season, and playoff totals lined up side by side.</p>
      </div>

      <div className="modal-crosstab-wrap">
        <table className="modal-crosstab">
          <thead>
            <tr>
              <th scope="col">Stat</th>
              {columns.map((column) => (
                <th className={column.toneClassName} key={column.label} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STAT_ROWS.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {columns.map((column) => (
                  <td className={column.toneClassName} key={`${column.label}-${row.label}`}>
                    {formatStatValue(column.stats, row.render)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function TeamRosterClient({ players, teamAbbrev }: TeamRosterClientProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<RosterPlayer | null>(null);
  const [stats, setStats] = useState<PlayerModalStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPlayer) {
      return;
    }

    const activePlayer = selectedPlayer;
    let isActive = true;
    const controller = new AbortController();

    async function loadStats() {
      setIsLoading(true);
      setError(null);
      setStats(null);

      try {
        const response = await fetch(`/api/players/${activePlayer.id}/stats`, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("Unable to load player stats.");
        }

        const payload = (await response.json()) as PlayerModalStats;

        if (isActive) {
          setStats(payload);
        }
      } catch (fetchError) {
        if (controller.signal.aborted) {
          return;
        }

        if (isActive) {
          setError(fetchError instanceof Error ? fetchError.message : "Unable to load player stats.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadStats();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [selectedPlayer]);

  return (
    <>
      <div className="roster-grid">
        {players.map((player) => (
          <article className="roster-card" key={player.id}>
            <div className="roster-card-top">
              <button className="roster-photo-button" onClick={() => setSelectedPlayer(player)} type="button">
                <div className="roster-headshot-wrap">
                  {player.headshot ? (
                    <Image alt={player.fullName} className="roster-headshot" height={128} src={player.headshot} width={128} />
                  ) : (
                    <div className="player-photo player-photo-fallback" />
                  )}
                </div>
              </button>
              <div>
                <p className="player-team">{teamAbbrev}</p>
                <button className="roster-name-button" onClick={() => setSelectedPlayer(player)} type="button">
                  <h3>{player.fullName}</h3>
                </button>
                <p className="player-meta">
                  {player.position}
                  {player.sweaterNumber ? ` | #${player.sweaterNumber}` : ""}
                </p>
              </div>
            </div>
            <div className="roster-meta">
              <p>
                <strong>Nationality:</strong> {formatCountry(player.nationality)}
              </p>
              <p>
                <strong>Shoots/Catches:</strong> {player.shootsCatches ?? "N/A"}
              </p>
              <p>
                <strong>Birth date:</strong> {player.birthDate ?? "N/A"}
              </p>
              <p>
                <strong>Birthplace:</strong> {formatBirthplace(player.birthCity, player.birthProvince, player.birthCountry)}
              </p>
              <p>
                <strong>Measurements:</strong> {formatMeasurements(player)}
              </p>
            </div>
          </article>
        ))}
      </div>

      {selectedPlayer ? (
        <dialog aria-labelledby="player-stats-title" className="player-modal" open>
          <div className="player-modal-backdrop" onClick={() => setSelectedPlayer(null)} />
          <div className="player-modal-panel" role="document">
            <div className="player-modal-ornament player-modal-ornament-a" />
            <div className="player-modal-ornament player-modal-ornament-b" />

            <button aria-label="Close player stats" className="player-modal-close" onClick={() => setSelectedPlayer(null)} type="button">
              &times;
            </button>

            <div className="player-modal-header">
              <div className="player-modal-identity">
                <div className="roster-headshot-wrap modal-headshot-wrap">
                  {selectedPlayer.headshot ? (
                    <Image alt={selectedPlayer.fullName} className="roster-headshot" height={128} src={selectedPlayer.headshot} width={128} />
                  ) : (
                    <div className="player-photo player-photo-fallback" />
                  )}
                </div>
                <div>
                  <p className="player-team">{teamAbbrev}</p>
                  <h2 id="player-stats-title">{selectedPlayer.fullName}</h2>
                  <p className="player-meta">
                    {selectedPlayer.position}
                    {selectedPlayer.sweaterNumber ? ` | #${selectedPlayer.sweaterNumber}` : ""}
                  </p>
                </div>
              </div>
            </div>

            {isLoading ? <p className="modal-status">Loading player stats...</p> : null}
            {error ? <p className="modal-status">{error}</p> : null}

            {stats ? (
              <div className="player-modal-content">
                <PlayerStatsTable stats={stats} />
              </div>
            ) : null}
          </div>
        </dialog>
      ) : null}
    </>
  );
}
