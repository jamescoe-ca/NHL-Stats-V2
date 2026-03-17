import { cache } from "react";
import type {
  DivisionGroup,
  PlayerCard,
  PlayerDetail,
  PlayerGameLog,
  PlayerModalStats,
  PlayerStatSnapshot,
  RosterPlayer,
  StandingsTeam,
  TeamRoster
} from "@/lib/types";

const API_ROOT = "https://api-web.nhle.com/v1";
const FEATURED_PLAYER_IDS = [8478402, 8477492, 8483512, 8479318];

type NhlName = {
  default?: string;
};

type PlayerLandingResponse = {
  playerId: number;
  currentTeamAbbrev?: string;
  fullTeamName?: NhlName;
  firstName?: NhlName;
  lastName?: NhlName;
  position?: string;
  sweaterNumber?: number;
  headshot?: string;
  heroImage?: string;
  birthDate?: string;
  birthCity?: NhlName;
  birthStateProvince?: NhlName;
  shootsCatches?: string;
  draftDetails?: {
    year?: number;
  };
  featuredStats?: {
    season?: number;
    regularSeason?: {
      subSeason?: {
        assists?: number;
        gamesPlayed?: number;
        goals?: number;
        plusMinus?: number;
        points?: number;
        powerPlayPoints?: number;
        shots?: number;
      };
    };
  };
  careerTotals?: {
    regularSeason?: PlayerStatBlock;
    playoffs?: PlayerStatBlock;
  };
  last5Games?: Array<{
    gameDate?: string;
    opponentAbbrev?: string;
    goals?: number;
    assists?: number;
    points?: number;
    plusMinus?: number;
    toi?: string;
  }>;
};

type PlayerStatBlock = {
  assists?: number;
  avgToi?: string;
  faceoffWinningPctg?: number;
  gameWinningGoals?: number;
  gamesPlayed?: number;
  goals?: number;
  pim?: number;
  plusMinus?: number;
  points?: number;
  powerPlayGoals?: number;
  powerPlayPoints?: number;
  shootingPctg?: number;
  shorthandedGoals?: number;
  shorthandedPoints?: number;
  shots?: number;
};

type StandingsResponse = {
  standings?: Array<{
    conferenceName?: string;
    conferenceSequence?: number;
    divisionName?: string;
    divisionSequence?: number;
    teamName?: NhlName;
    teamAbbrev?: NhlName;
    teamLogo?: string;
    wins?: number;
    losses?: number;
    otLosses?: number;
    points?: number;
    goalDifferential?: number;
  }>;
};

type RosterApiPlayer = {
  id: number;
  headshot?: string;
  firstName?: NhlName;
  lastName?: NhlName;
  sweaterNumber?: number;
  positionCode?: string;
  shootsCatches?: string;
  heightInInches?: number;
  weightInPounds?: number;
  heightInCentimeters?: number;
  weightInKilograms?: number;
  birthDate?: string;
  birthCity?: NhlName;
  birthCountry?: string;
  birthStateProvince?: NhlName;
};

type TeamRosterResponse = {
  forwards?: RosterApiPlayer[];
  defensemen?: RosterApiPlayer[];
  goalies?: RosterApiPlayer[];
};

async function fetchNhl<T>(path: string): Promise<T> {
  const response = await fetch(`${API_ROOT}${path}`, {
    next: { revalidate: 3600 }
  });

  if (!response.ok) {
    throw new Error(`NHL API request failed for ${path} with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function numberOrZero(value: number | undefined): number {
  return typeof value === "number" ? value : 0;
}

function formatPosition(positionCode: string | undefined): string {
  switch (positionCode) {
    case "L":
      return "Left Wing";
    case "R":
      return "Right Wing";
    case "C":
      return "Center";
    case "D":
      return "Defense";
    case "G":
      return "Goalie";
    default:
      return "Unknown Position";
  }
}

function mapPlayerCard(player: PlayerLandingResponse): PlayerCard {
  const statLine = player.featuredStats?.regularSeason?.subSeason;

  return {
    id: player.playerId,
    fullName: `${player.firstName?.default ?? ""} ${player.lastName?.default ?? ""}`.trim() || "Unknown Player",
    teamAbbrev: player.currentTeamAbbrev ?? "NHL",
    teamName: player.fullTeamName?.default ?? "National Hockey League",
    position: player.position ?? "N/A",
    sweaterNumber: player.sweaterNumber,
    headshot: player.headshot ?? "",
    heroImage: player.heroImage,
    featuredStats: {
      assists: numberOrZero(statLine?.assists),
      gamesPlayed: numberOrZero(statLine?.gamesPlayed),
      goals: numberOrZero(statLine?.goals),
      plusMinus: numberOrZero(statLine?.plusMinus),
      points: numberOrZero(statLine?.points),
      powerPlayPoints: numberOrZero(statLine?.powerPlayPoints),
      shots: numberOrZero(statLine?.shots)
    }
  };
}

function mapGameLog(game: NonNullable<PlayerLandingResponse["last5Games"]>[number]): PlayerGameLog {
  return {
    gameDate: game.gameDate ?? "",
    opponentAbbrev: game.opponentAbbrev ?? "NHL",
    goals: numberOrZero(game.goals),
    assists: numberOrZero(game.assists),
    points: numberOrZero(game.points),
    plusMinus: numberOrZero(game.plusMinus),
    toi: game.toi ?? "0:00"
  };
}

function mapPlayerStatSnapshot(statBlock: PlayerStatBlock | undefined): PlayerStatSnapshot {
  return {
    gamesPlayed: numberOrZero(statBlock?.gamesPlayed),
    goals: numberOrZero(statBlock?.goals),
    assists: numberOrZero(statBlock?.assists),
    points: numberOrZero(statBlock?.points),
    plusMinus: numberOrZero(statBlock?.plusMinus),
    shots: numberOrZero(statBlock?.shots),
    pim: numberOrZero(statBlock?.pim),
    powerPlayGoals: numberOrZero(statBlock?.powerPlayGoals),
    powerPlayPoints: numberOrZero(statBlock?.powerPlayPoints),
    gameWinningGoals: numberOrZero(statBlock?.gameWinningGoals),
    shootingPctg: typeof statBlock?.shootingPctg === "number" ? statBlock.shootingPctg : 0,
    shorthandedGoals: numberOrZero(statBlock?.shorthandedGoals),
    shorthandedPoints: numberOrZero(statBlock?.shorthandedPoints),
    avgToi: statBlock?.avgToi,
    faceoffWinningPctg: statBlock?.faceoffWinningPctg
  };
}

function mapRosterPlayer(player: RosterApiPlayer): RosterPlayer {
  return {
    id: player.id,
    fullName: `${player.firstName?.default ?? ""} ${player.lastName?.default ?? ""}`.trim() || "Unknown Player",
    firstName: player.firstName?.default ?? "",
    lastName: player.lastName?.default ?? "",
    headshot: player.headshot ?? "",
    sweaterNumber: player.sweaterNumber,
    position: formatPosition(player.positionCode),
    positionCode: player.positionCode ?? "",
    nationality: player.birthCountry ?? "N/A",
    shootsCatches: player.shootsCatches,
    birthDate: player.birthDate,
    birthCity: player.birthCity?.default,
    birthProvince: player.birthStateProvince?.default,
    birthCountry: player.birthCountry,
    heightInInches: player.heightInInches,
    weightInPounds: player.weightInPounds,
    heightInCentimeters: player.heightInCentimeters,
    weightInKilograms: player.weightInKilograms
  };
}

export const getFeaturedPlayers = cache(async (): Promise<PlayerCard[]> => {
  const players = await Promise.all(
    FEATURED_PLAYER_IDS.map((playerId) => fetchNhl<PlayerLandingResponse>(`/player/${playerId}/landing`))
  );

  return players.map(mapPlayerCard).sort((left, right) => right.featuredStats.points - left.featuredStats.points);
});

export const getPlayerDetail = cache(async (playerId: number): Promise<PlayerDetail> => {
  const player = await fetchNhl<PlayerLandingResponse>(`/player/${playerId}/landing`);
  const playerCard = mapPlayerCard(player);

  return {
    ...playerCard,
    last5Games: (player.last5Games ?? []).map(mapGameLog),
    birthDate: player.birthDate,
    birthCity: player.birthCity?.default,
    birthProvince: player.birthStateProvince?.default,
    shootsCatches: player.shootsCatches,
    draftYear: player.draftDetails?.year
  };
});

export const getStandingsSnapshot = cache(async (): Promise<StandingsTeam[]> => {
  const response = await fetchNhl<StandingsResponse>("/standings/now");
  const standings = response.standings ?? [];

  return standings
    .map((team) => ({
      teamName: team.teamName?.default ?? "Unknown Team",
      teamAbbrev: team.teamAbbrev?.default ?? "NHL",
      teamLogo: team.teamLogo ?? "",
      wins: numberOrZero(team.wins),
      losses: numberOrZero(team.losses),
      otLosses: numberOrZero(team.otLosses),
      points: numberOrZero(team.points),
      goalDifferential: numberOrZero(team.goalDifferential)
    }))
    .sort((left, right) => right.points - left.points)
    .slice(0, 8);
});

export const getTeamDirectory = cache(async (): Promise<DivisionGroup[]> => {
  const response = await fetchNhl<StandingsResponse>("/standings/now");
  const standings = response.standings ?? [];

  const divisionMap = new Map<
    string,
    DivisionGroup & {
      conferenceSequence: number;
      divisionSequence: number;
    }
  >();

  for (const team of standings) {
    const conferenceName = team.conferenceName ?? "Unknown Conference";
    const divisionName = team.divisionName ?? "Unknown Division";
    const key = `${conferenceName}:${divisionName}`;

    if (!divisionMap.has(key)) {
      divisionMap.set(key, {
        conferenceName,
        divisionName,
        conferenceSequence: numberOrZero(team.conferenceSequence),
        divisionSequence: numberOrZero(team.divisionSequence),
        teams: []
      });
    }

    divisionMap.get(key)?.teams.push({
      teamName: team.teamName?.default ?? "Unknown Team",
      teamAbbrev: team.teamAbbrev?.default ?? "NHL",
      teamLogo: team.teamLogo ?? ""
    });
  }

  return [...divisionMap.values()]
    .sort((left, right) => {
      if (left.conferenceSequence !== right.conferenceSequence) {
        return left.conferenceSequence - right.conferenceSequence;
      }

      return left.divisionSequence - right.divisionSequence;
    })
    .map((division) => ({
      conferenceName: division.conferenceName,
      divisionName: division.divisionName,
      teams: division.teams.sort((left, right) => left.teamName.localeCompare(right.teamName))
    }));
});

export const getTeamRoster = cache(async (teamAbbrev: string): Promise<TeamRoster> => {
  const normalizedTeamAbbrev = teamAbbrev.toUpperCase();
  const [rosterResponse, standingsResponse] = await Promise.all([
    fetchNhl<TeamRosterResponse>(`/roster/${normalizedTeamAbbrev}/current`),
    fetchNhl<StandingsResponse>("/standings/now")
  ]);

  const teamInfo = (standingsResponse.standings ?? []).find(
    (team) => team.teamAbbrev?.default?.toUpperCase() === normalizedTeamAbbrev
  );

  const players = [
    ...(rosterResponse.forwards ?? []).map(mapRosterPlayer),
    ...(rosterResponse.defensemen ?? []).map(mapRosterPlayer),
    ...(rosterResponse.goalies ?? []).map(mapRosterPlayer)
  ].sort((left, right) => {
    if ((left.sweaterNumber ?? Number.MAX_SAFE_INTEGER) !== (right.sweaterNumber ?? Number.MAX_SAFE_INTEGER)) {
      return (left.sweaterNumber ?? Number.MAX_SAFE_INTEGER) - (right.sweaterNumber ?? Number.MAX_SAFE_INTEGER);
    }

    return left.fullName.localeCompare(right.fullName);
  });

  return {
    teamName: teamInfo?.teamName?.default ?? normalizedTeamAbbrev,
    teamAbbrev: normalizedTeamAbbrev,
    teamLogo: teamInfo?.teamLogo ?? "",
    conferenceName: teamInfo?.conferenceName,
    divisionName: teamInfo?.divisionName,
    players
  };
});

export const getPlayerModalStats = cache(async (playerId: number): Promise<PlayerModalStats> => {
  const player = await fetchNhl<PlayerLandingResponse>(`/player/${playerId}/landing`);
  const regularSeason = mapPlayerStatSnapshot(player.featuredStats?.regularSeason?.subSeason);

  return {
    playerId: player.playerId,
    fullName: `${player.firstName?.default ?? ""} ${player.lastName?.default ?? ""}`.trim() || "Unknown Player",
    teamName: player.fullTeamName?.default ?? "National Hockey League",
    teamAbbrev: player.currentTeamAbbrev ?? "NHL",
    headshot: player.headshot ?? "",
    position: player.position ?? "N/A",
    sweaterNumber: player.sweaterNumber,
    currentSeason: player.featuredStats?.season,
    regularSeason,
    careerRegularSeason: player.careerTotals?.regularSeason
      ? mapPlayerStatSnapshot(player.careerTotals.regularSeason)
      : undefined,
    playoffs: player.careerTotals?.playoffs ? mapPlayerStatSnapshot(player.careerTotals.playoffs) : undefined
  };
});
