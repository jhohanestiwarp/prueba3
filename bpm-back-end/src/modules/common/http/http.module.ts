import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService, ConfigType } from '@nestjs/config';
import htttpConfig from './config/htttp.config';

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigType<typeof htttpConfig>) => ({
        timeout: config.timeout,
        maxRedirects: config.maxRedirects,
      }),
      inject: [htttpConfig.KEY],
    }),
  ],
  exports: [HttpModuleConfig],
})
export class HttpModuleConfig {}
