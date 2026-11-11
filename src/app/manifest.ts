import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PostParse",
    short_name: "PostParse",
    description: "Snap any bill. Decode it in seconds.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0f766e",
    theme_color: "#0d9488",
    lang: "en-US",
    icons: [192, 512].flatMap((size) => [
      {
        src: `/icons/postparse-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "any" as const,
      },
      {
        src: `/icons/postparse-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "maskable" as const,
      },
    ]),
  };
}
