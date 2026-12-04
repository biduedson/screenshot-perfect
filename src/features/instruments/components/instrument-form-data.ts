import type { Instrument } from "@/features/calibration/model";

export const initialInstrumentForm = {
  tag: "",
  description: "",
  manufacturer: "",
  model: "",
  serial_number: "",
  location: "",
  area: "",
  variable: "Pressão" as Instrument["variable"],
  range_min: 0,
  range_max: 10,
  unit: "bar",
  output_signal: "4–20 mA",
  tolerance: 0.5,
  frequency_months: 12,
  technician: "",
};

export type InstrumentForm = typeof initialInstrumentForm;
