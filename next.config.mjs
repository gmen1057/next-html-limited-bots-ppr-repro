/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  // Custom bot list: matches UAs that the built-in HTML_LIMITED_BOT_UA_RE does NOT
  htmlLimitedBots: /GoogleOther|MySpecialBot|Twitterbot/i,
};

export default nextConfig;
