import type { NextConfig } from "next";

// Fully static: `npm run build` writes plain files to out/, so it hosts anywhere.
const config: NextConfig = { output: "export" };
export default config;
