export type FeaturedStatLine = {
  assists: number;
  gamesPlayed: number;
  goals: number;
  plusMinus: number;
  points: number;
  powerPlayPoints: number;
  shots: number;
};

export type PlayerCard = {
  id: number;
  fullName: string;
  teamAbbrev: string;
  teamName: string;
  position: string;
  sweaterNumber?: number;
  headshot: string;
  heroImage?: string;
  featuredStats: FeaturedStatLine;
};

export type StandingsTeam = {
  teamName: string;
  teamAbbrev: string;
  teamLogo: string;
  wins: number;
  losses: number;
  otLosses: number;
  points: number;
  goalDifferential: number;
};

export type TeamDirectoryEntry = {
  teamName: string;
  teamAbbrev: string;
  teamLogo: string;
};

export type DivisionGroup = {
  conferenceName: string;
  divisionName: string;
  teams: TeamDirectoryEntry[];
};

export type RosterPlayer = {
  id: number;
  fullName: string;
  firstName: string;
  lastName: string;
  headshot: string;
  sweaterNumber?: number;
  position: string;
  positionCode: string;
  nationality: string;
  shootsCatches?: string;
  birthDate?: string;
  birthCity?: string;
  birthProvince?: string;
  birthCountry?: string;
  heightInInches?: number;
  weightInPounds?: number;
  heightInCentimeters?: number;
  weightInKilograms?: number;
};

export type TeamRoster = {
  teamName: string;
  teamAbbrev: string;
  teamLogo: string;
  conferenceName?: string;
  divisionName?: string;
  players: RosterPlayer[];
};

export type PlayerStatSnapshot = {
  gamesPlayed: number;
  goals: number;
  assists: number;
  points: number;
  plusMinus: number;
  shots: number;
  pim: number;
  powerPlayGoals: number;
  powerPlayPoints: number;
  gameWinningGoals: number;
  shootingPctg: number;
  shorthandedGoals: number;
  shorthandedPoints: number;
  avgToi?: string;
  faceoffWinningPctg?: number;
};

export type PlayerModalStats = {
  playerId: number;
  fullName: string;
  teamName: string;
  teamAbbrev: string;
  headshot: string;
  position: string;
  sweaterNumber?: number;
  currentSeason?: number;
  regularSeason: PlayerStatSnapshot;
  careerRegularSeason?: PlayerStatSnapshot;
  playoffs?: PlayerStatSnapshot;
};

export type PlayerGameLog = {
  gameDate: string;
  opponentAbbrev: string;
  goals: number;
  assists: number;
  points: number;
  plusMinus: number;
  toi: string;
};

export type PlayerDetail = PlayerCard & {
  last5Games: PlayerGameLog[];
  birthDate?: string;
  birthCity?: string;
  birthProvince?: string;
  shootsCatches?: string;
  draftYear?: number;
};
