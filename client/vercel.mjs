import process from "node:process";

const apiUrl = URL.parse(process.env.API_ORIGIN ?? "");
if (!apiUrl || apiUrl.protocol !== "https:" || apiUrl.href !== `${apiUrl.origin}/`) {
  throw new Error("Set API_ORIGIN to the HTTPS origin of the Express service.");
}

export const config = {
  framework: "vite",
  buildCommand: "VITE_API_URL=/api VITE_IMAGE_MAX_MIB=4 npm run build",
  rewrites: [
    { source: "/api/:path*", destination: `${apiUrl.origin}/api/:path*` },
    { source: "/(.*)", destination: "/index.html" },
  ],
};
