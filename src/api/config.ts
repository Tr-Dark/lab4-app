// src/api/config.ts

const BASES = {
  androidEmulator: "http://10.0.2.2:4000",      // Android Emulator
  iosSimulator: "http://localhost:4000",        // iOS Simulator на Mac
  deviceLAN: "http://192.168.0.15:4000"        // <-- ЗАМІНИ на IP твого комп'ютера
};

export const API_BASE = BASES.androidEmulator;
// export const API_BASE = BASES.iosSimulator;
// export const API_BASE = BASES.deviceLAN;
