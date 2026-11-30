/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ensure node built-ins can be handled gracefully
  serverExternalPackages: ["xlsx"],
};

export default nextConfig;
