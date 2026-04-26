// Seed data for the coach dashboard until Supabase is wired up.

import type { ClientSummary, ClientDetail } from "./types";

export const MOCK_CLIENTS: ClientSummary[] = [
  { id: "amandeep", name: "Amandeep Kainth", avatarColor: "#22d3a5", adherence: 82, streak: 4, status: "green", lastActive: "2h ago" },
  { id: "priya", name: "Priya Shah", avatarColor: "#f59e0b", adherence: 54, streak: 0, status: "yellow", lastActive: "1d ago" },
  { id: "rohan", name: "Rohan Mehta", avatarColor: "#ef4444", adherence: 21, streak: 0, status: "red", lastActive: "5d ago" },
  { id: "neha", name: "Neha Kapoor", avatarColor: "#a78bfa", adherence: 91, streak: 12, status: "green", lastActive: "20m ago" },
  { id: "arjun", name: "Arjun Sharma", avatarColor: "#60a5fa", adherence: 67, streak: 3, status: "yellow", lastActive: "6h ago" }
];

export const MOCK_DETAIL: Record<string, ClientDetail> = {
  amandeep: {
    ...MOCK_CLIENTS[0],
    weightSeries: [
      { date: "Mon", kg: 83.0 },
      { date: "Tue", kg: 82.7 },
      { date: "Wed", kg: 82.5 },
      { date: "Thu", kg: 82.0 },
      { date: "Fri", kg: 81.7 },
      { date: "Sat", kg: 81.5 },
      { date: "Sun", kg: 81.2 }
    ],
    proteinAvg: 67,
    proteinTarget: 70,
    proteinHits: 6,
    kcalAvg: 1560,
    kcalTarget: 1600,
    workoutsCompleted: 4,
    workoutsPlanned: 4,
    stepsAvg: 7800,
    newPhotos: 3,
    lastNote: { text: "Feeling stronger this week. Sleep is better.", at: "2d ago" }
  },
  priya: {
    ...MOCK_CLIENTS[1],
    weightSeries: [
      { date: "Mon", kg: 64.0 },
      { date: "Tue", kg: 64.1 },
      { date: "Wed", kg: 64.0 },
      { date: "Thu", kg: 63.9 },
      { date: "Fri", kg: 64.0 },
      { date: "Sat", kg: 63.8 },
      { date: "Sun", kg: 63.7 }
    ],
    proteinAvg: 48,
    proteinTarget: 65,
    proteinHits: 3,
    kcalAvg: 1820,
    kcalTarget: 1500,
    workoutsCompleted: 2,
    workoutsPlanned: 4,
    stepsAvg: 5400,
    newPhotos: 0,
    lastNote: { text: "Travel week, struggled with meal prep.", at: "5d ago" }
  },
  rohan: {
    ...MOCK_CLIENTS[2],
    weightSeries: [
      { date: "Mon", kg: 92.0 },
      { date: "Tue", kg: 92.4 },
      { date: "Wed", kg: 92.6 },
      { date: "Thu", kg: 92.5 },
      { date: "Fri", kg: 92.7 },
      { date: "Sat", kg: 92.9 },
      { date: "Sun", kg: 93.0 }
    ],
    proteinAvg: 32,
    proteinTarget: 90,
    proteinHits: 1,
    kcalAvg: 2400,
    kcalTarget: 2000,
    workoutsCompleted: 0,
    workoutsPlanned: 4,
    stepsAvg: 3200,
    newPhotos: 0,
    lastNote: { text: "—", at: "—" }
  },
  neha: {
    ...MOCK_CLIENTS[3],
    weightSeries: [
      { date: "Mon", kg: 58.5 },
      { date: "Tue", kg: 58.3 },
      { date: "Wed", kg: 58.0 },
      { date: "Thu", kg: 57.8 },
      { date: "Fri", kg: 57.7 },
      { date: "Sat", kg: 57.5 },
      { date: "Sun", kg: 57.4 }
    ],
    proteinAvg: 72,
    proteinTarget: 65,
    proteinHits: 7,
    kcalAvg: 1450,
    kcalTarget: 1500,
    workoutsCompleted: 5,
    workoutsPlanned: 5,
    stepsAvg: 11200,
    newPhotos: 2,
    lastNote: { text: "On fire this week! Loved the new dinner option.", at: "1d ago" }
  },
  arjun: {
    ...MOCK_CLIENTS[4],
    weightSeries: [
      { date: "Mon", kg: 78.0 },
      { date: "Tue", kg: 77.8 },
      { date: "Wed", kg: 77.9 },
      { date: "Thu", kg: 77.6 },
      { date: "Fri", kg: 77.5 },
      { date: "Sat", kg: 77.7 },
      { date: "Sun", kg: 77.4 }
    ],
    proteinAvg: 60,
    proteinTarget: 75,
    proteinHits: 4,
    kcalAvg: 1750,
    kcalTarget: 1800,
    workoutsCompleted: 3,
    workoutsPlanned: 4,
    stepsAvg: 8200,
    newPhotos: 1,
    lastNote: { text: "Hit a PR on incline press!", at: "3d ago" }
  }
};
