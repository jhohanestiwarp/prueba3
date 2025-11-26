import { ConfigModule } from "@nestjs/config";
import { Module } from "@nestjs/common";
import { HttpModule } from '@nestjs/axios';
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { CommonModule } from "./modules/common/common.module";
import keycloakConfig from "./modules/auth/config/keycloak.config";
import cacheConfig from "./modules/common/cache/config/cache.config";
import enviroment from "./modules/common/config/config.module";
import { DatabaseModule } from "./modules/common/database/database.module";
import { AuthModule } from "./modules/auth/auth.module";
import htttpConfig from "./modules/common/http/config/htttp.config";
import loggerConfig from "./modules/common/logger/config/logger.config";
import rabbitConfig from "./modules/common/rabbit/config/rabbit.config";
import bonitaConfig from "./modules/common/bonita/config/bonita.config";
import componentsConfig from "./components/config/components.config";
import tweetnaclConfig from "./modules/common/rabbit/config/tweetnacl.config";
import { RabbitModule } from "./modules/common/rabbit/rabbit.module";
import { BonitaModule } from './modules/common/bonita/bonita.module';
import {ComponentsModule} from "./components/components.module";



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [
        keycloakConfig,
        cacheConfig,
        rabbitConfig,
        tweetnaclConfig,
        htttpConfig,
        loggerConfig,
        bonitaConfig,
        componentsConfig,
      ],
      validate: enviroment,
      validationOptions: {
        abortEarly: true,
      },
      envFilePath: ".env",
    }),
    DatabaseModule,
    CommonModule,
    AuthModule,
    RabbitModule,
    BonitaModule,
    ComponentsModule,
    HttpModule
   // TypeOrmModule.forFeature([ProcessVersions]) 
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
