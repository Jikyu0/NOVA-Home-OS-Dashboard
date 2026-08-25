export const ENERGY_DATA = {
  todayKwh: 7.4,
  changePercent: -12,
  weekly: [6.1, 7.8, 6.9, 8.2, 7.1, 6.5, 7.4],
  hourly: [0.32, 0.41, 0.38, 0.52, 0.71, 0.64, 0.83, 0.76, 0.58, 0.62, 0.45, 0.35],
  rooms: [
    { label: "Living Room", value: 2.4, color: "var(--accent)" },
    { label: "Climate", value: 1.9, color: "#7eb5a5" },
    { label: "Kitchen", value: 1.5, color: "#d4a27f" },
    { label: "Other", value: 1.6, color: "#8d91b9" },
  ],
  devices: [
    { label: "Climate system", value: 1.9 },
    { label: "Kitchen appliances", value: 1.2 },
    { label: "Living Room lights", value: 0.8 },
    { label: "Media system", value: 0.6 },
  ],
  solar: { generatedKwh: 3.8, contributionPercent: 51 },
  battery: { chargePercent: 74, reserveHours: 8.5 },
} as const;
