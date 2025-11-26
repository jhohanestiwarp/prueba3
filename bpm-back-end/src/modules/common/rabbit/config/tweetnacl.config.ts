import { registerAs } from '@nestjs/config';

export default registerAs('tweetnacl', () => ({
  privateKey: process.env.APP_SECRET_KEY,
  publicKey: process.env.APP_PUBLIC_KEY,
  options: {
    bypassToken: process.env.BYPASS_TOKEN === 'true' || false,
    bypassTokenObtain: process.env.BYPASS_TOKEN_OBTAIN === 'true' || false,
  },
}));
