import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import loggerConfig from "./config/logger.config";
import { Logger } from "./services/logger.service";

@Global()
@Module({
  imports: [ConfigModule.forFeature(loggerConfig)],
  providers: [Logger],
  exports: [Logger],
})
export class LoggerModule {}
