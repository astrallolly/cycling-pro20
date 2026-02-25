export interface GeneralClassificationRow {
  rank: number;
  rider: string;
  team: string;
  /** Écart au vainqueur, au format PCS (0:14, 1:03, 2:25, etc.) */
  gap: string;
}

export interface RaceResult {
  id: string;
  year: number;
  name: string;
  countryFlag: string;
  totalDistance: string;
  uciClass: string;
  /** Temps final du vainqueur au format PCS */
  winnerTime: string;
  pcsUrl: {
    /** Page résumé PCS */
    summary: string;
    /** Page classement général PCS (gc) */
    gc: string;
  };
  generalClassification: GeneralClassificationRow[];
}

export const raceResults: RaceResult[] = [
  {
    id: "tour-down-under-2026",
    year: 2026,
    name: "Tour Down Under",
    countryFlag: "🇦🇺",
    totalDistance: "713.7 km",
    uciClass: "2.UWT",
    winnerTime: "16:44:54",
    pcsUrl: {
      summary: "https://www.procyclingstats.com/race/tour-down-under/2026",
      gc: "https://www.procyclingstats.com/race/tour-down-under/2026/gc",
    },
    generalClassification: [
      {
        rank: 1,
        rider: "VINE Jay",
        team: "UAE Team Emirates - XRG",
        gap: "0",
      },
      {
        rank: 2,
        rider: "SCHMID Mauro",
        team: "Team Jayco AlUla",
        gap: "1:03",
      },
      {
        rank: 3,
        rider: "SWEENY Harry",
        team: "EF Education - EasyPost",
        gap: "1:12",
      },
      {
        rank: 4,
        rider: "BRENNER Marco",
        team: "Tudor Pro Cycling Team",
        gap: "1:14",
      },
      {
        rank: 5,
        rider: "KRON Andreas",
        team: "Uno-X Mobility",
        gap: "1:16",
      },
      {
        rank: 6,
        rider: "RACCAGNI NOVIERO Andrea",
        team: "Soudal Quick-Step",
        gap: "1:19",
      },
      {
        rank: 7,
        rider: "CHARMIG Anthon",
        team: "Uno-X Mobility",
        gap: "1:23",
      },
      {
        rank: 8,
        rider: "ZANA Filippo",
        team: "Soudal Quick-Step",
        gap: "1:23",
      },
      {
        rank: 9,
        rider: "SOBRERO Matteo",
        team: "Lidl - Trek",
        gap: "1:27",
      },
      {
        rank: 10,
        rider: "O'CONNOR Ben",
        team: "Team Jayco AlUla",
        gap: "1:28",
      },
    ],
  },
  {
    id: "uae-tour-2026",
    year: 2026,
    name: "UAE Tour",
    countryFlag: "🇦🇪",
    totalDistance: "980.2 km",
    uciClass: "2.UWT",
    winnerTime: "21:10:30",
    pcsUrl: {
      summary: "https://www.procyclingstats.com/race/uae-tour/2026",
      gc: "https://www.procyclingstats.com/race/uae-tour/2026/gc",
    },
    generalClassification: [
      {
        rank: 1,
        rider: "DEL TORO Isaac",
        team: "UAE Team Emirates - XRG",
        gap: "0",
      },
      {
        rank: 2,
        rider: "TIBERI Antonio",
        team: "Bahrain - Victorious",
        gap: "0:20",
      },
      {
        rank: 3,
        rider: "PLAPP Luke",
        team: "Team Jayco AlUla",
        gap: "1:14",
      },
      {
        rank: 4,
        rider: "TEJADA Harold",
        team: "XDS Astana Team",
        gap: "1:25",
      },
      {
        rank: 5,
        rider: "GALL Felix",
        team: "Decathlon CMA CGM Team",
        gap: "1:34",
      },
      {
        rank: 6,
        rider: "VAN EETVELT Lennert",
        team: "Lotto Intermarché",
        gap: "1:44",
      },
      {
        rank: 7,
        rider: "GEE-WEST Derek",
        team: "Lidl - Trek",
        gap: "1:47",
      },
      {
        rank: 8,
        rider: "NORDHAGEN Jørgen",
        team: "Team Visma | Lease a Bike",
        gap: "1:55",
      },
      {
        rank: 9,
        rider: "JOHANNESSEN Tobias Halland",
        team: "Uno-X Mobility",
        gap: "2:08",
      },
      {
        rank: 10,
        rider: "EVENEPOEL Remco",
        team: "Red Bull - BORA - hansgrohe",
        gap: "2:25",
      },
    ],
  },
  {
    id: "volta-ao-algarve-2026",
    year: 2026,
    name: "Volta ao Algarve em Bicicleta",
    countryFlag: "🇵🇹",
    totalDistance: "673.7 km",
    uciClass: "2.Pro",
    winnerTime: "15:51:12",
    pcsUrl: {
      summary: "https://www.procyclingstats.com/race/volta-ao-algarve/2026",
      gc: "https://www.procyclingstats.com/race/volta-ao-algarve/2026/gc",
    },
    generalClassification: [
      {
        rank: 1,
        rider: "AYUSO Juan",
        team: "Lidl - Trek",
        gap: "0",
      },
      {
        rank: 2,
        rider: "SEIXAS Paul",
        team: "Decathlon CMA CGM Team",
        gap: "0:14",
      },
      {
        rank: 3,
        rider: "ALMEIDA João",
        team: "UAE Team Emirates - XRG",
        gap: "0:59",
      },
      {
        rank: 4,
        rider: "ONLEY Oscar",
        team: "INEOS Grenadiers",
        gap: "1:22",
      },
      {
        rank: 5,
        rider: "VAUQUELIN Kévin",
        team: "INEOS Grenadiers",
        gap: "1:40",
      },
      {
        rank: 6,
        rider: "RICCITELLO Matthew",
        team: "Decathlon CMA CGM Team",
        gap: "1:53",
      },
      {
        rank: 7,
        rider: "MARTÍNEZ Daniel Felipe",
        team: "Red Bull - BORA - hansgrohe",
        gap: "1:53",
      },
      {
        rank: 8,
        rider: "LIPOWITZ Florian",
        team: "Red Bull - BORA - hansgrohe",
        gap: "2:15",
      },
      {
        rank: 9,
        rider: "ARENSMAN Thymen",
        team: "INEOS Grenadiers",
        gap: "2:18",
      },
      {
        rank: 10,
        rider: "VOISARD Yannis",
        team: "Tudor Pro Cycling Team",
        gap: "2:35",
      },
    ],
  },
];