import { Global, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { CacheManagerModule } from "./cache/cache.module";
import { DatabaseModule } from "./database/database.module";
import { HttpModuleConfig } from "./http/http.module";
import { LoggerModule } from "./logger/logger.module";
import { HttpRequestMiddleware } from "./middleware/RequestMiddleware";
import { RabbitModule } from "./rabbit/rabbit.module";
import { MicroServiceModule } from "./micro-services/micro-services.module"
import { SecurityHeadersMiddleware } from "./middleware/SecurityHeadersMiddleware";
import { AuthModule } from "../auth/auth.module";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { ResponseDecryptInterceptor } from "./interceptor/response-decrypt-interceptor";



@Global()
@Module({
  imports: [
    DatabaseModule,
    CacheManagerModule,
    HttpModuleConfig,
    LoggerModule,
    RabbitModule,
    MicroServiceModule,
    AuthModule
  ],
  exports: [CommonModule],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseDecryptInterceptor
    }
  ]

})
export class CommonModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(HttpRequestMiddleware).forRoutes("/");
    consumer.apply(SecurityHeadersMiddleware).forRoutes("/api/v1/ExternalAPIs");
  }
}
