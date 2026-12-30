export interface SimulatedCourier {
  id: string;
  code: string;
  service: string;
  eta: string;
  cost: number;
}

export const SIMULATED_COURIERS: SimulatedCourier[] = [
  {
    id: "jne-reg",
    code: "JNE",
    service: "Reguler",
    eta: "2–3 hari kerja",
    cost: 18000,
  },
  {
    id: "jne-yes",
    code: "JNE",
    service: "YES (Yakin Esok Sampai)",
    eta: "1 hari kerja",
    cost: 32000,
  },
  {
    id: "sicepat-reg",
    code: "SiCepat",
    service: "REG",
    eta: "2–3 hari kerja",
    cost: 16000,
  },
  {
    id: "jnt-ez",
    code: "J&T",
    service: "Express",
    eta: "2–4 hari kerja",
    cost: 17000,
  },
  {
    id: "anteraja-sameday",
    code: "AnterAja",
    service: "Same Day",
    eta: "Hari ini",
    cost: 38000,
  },
];

export function findCourierById(id: string): SimulatedCourier | undefined {
  return SIMULATED_COURIERS.find((c) => c.id === id);
}
