import { registerAs } from "@nestjs/config";

export default registerAs("database", () => {
    return {
      type: process.env.DATABASE_TYPE as any,
      host: process.env.DATABASE_HOST,
      port: process.env.DATABASE_PORT,
      username: process.env.DATABASE_USERNAME,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      pool: {
        max: +process.env.DATABASE_POOL_MAX || 50,
        min: +process.env.DATABASE_POOL_MIN || 10,
        idleTimeoutMillis: +process.env.DATABASE_POOL_CONN_TIMEOUT_MS || 2000,
        connectionTimeoutMillis: +process.env.DATABASE_POOL_IDLE_TIMEOUT_MS || 30000,
        acquireTimeoutMillis: +process.env.DATABASE_POOL_ACQ_TIMEOUT_MS || 5000,
      },
      extra:{
        application_name: process.env.DATABASE_POOL_APP_NAME || 'sistema-bpm-backend',
      },
      entities: ['dist/**/*.entity{.ts,.js}'],
      autoLoadEntities:true,
      synchronize: (process.env.DATABASE_SYNCHRONIZE === 'true'),
      ssl: process.env.DATABASE_USE_SSL === 'true'
        ? { rejectUnauthorized: false }
        : false,
    };
});
