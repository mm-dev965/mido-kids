import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mido Kids Smart Nursery Platform",
    short_name: "Mido Kids",
    description:
      "Smart Nursery & Kindergarten Management Platform with Live Classroom Cameras, Schedules, and 6-Language Support.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#172554",
    orientation: "portrait",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}