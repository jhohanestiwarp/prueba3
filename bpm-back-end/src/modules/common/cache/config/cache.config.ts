import { registerAs } from "@nestjs/config";
export default registerAs("cache", () => {
  if (process.env.CACHE_USE_TLS === "true") {
    return {
      host: process.env.CACHE_HOST,
      port: Number(process.env.CACHE_PORT),
      password: process.env.CACHE_PASSWORD || null,
      tls: {
        servername: process.env.CACHE_HOST,
      },
      expiration: Number(process.env.CACHE_EXP) || 8600,
    };
  } else {
    return {
      host: process.env.CACHE_HOST,
      port: Number(process.env.CACHE_PORT),
      password: process.env.CACHE_PASSWORD || null,
      expiration: Number(process.env.CACHE_EXP) || 8600,
    };
  }
});
