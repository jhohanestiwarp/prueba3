import { ConfigService, ConfigType } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { setupSwagger } from "./modules/common/swagger/swagger.module";
import { JwtAuthGuard } from "./modules/auth/guards/jwt-auth.guard";
import { AuthService } from "./modules/auth/services/auth.service";
import { RabbitService } from "./modules/common/rabbit/services/rabbit/rabbit.service";
import { HttpExceptionFilter } from "./modules/common/filters/exception.filter";
import { Logger } from "./modules/common/logger/services/logger.service";
import { PayloadIncorrectExceptionFilter } from "./modules/common/rabbit/filters/rabbit-exception.filter";
import loggerConfig from "./modules/common/logger/config/logger.config"
import { MicroserviceOptions } from "@nestjs/microservices";
import { EventCompanionTransporter } from "./modules/common/rabbit/transporter/eventCompanion.transporter";
import { RedisService } from "nestjs-redis-cluster"
import { SecurityHeadersMiddleware } from "./modules/common/middleware/SecurityHeadersMiddleware";
import { ResponseDecryptInterceptor } from "./modules/common/interceptor/response-decrypt-interceptor";


async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = await app.resolve(Logger);
  app.useLogger(logger);

  if (configService.get("ENABLE_DOCUMENTATION") === "true") {
    setupSwagger(app);
  }
  
  app.useGlobalFilters(new HttpExceptionFilter());

  if (configService.get<string>("USE_AUTH") === "true") {
    const authService = app.get(AuthService);
    app.useGlobalGuards(new JwtAuthGuard(authService));
  } else {
    logger.warn(`Application working without authorization enable`);
  }
  const appPort = configService.get<number>("PORT");
  app.use(helmet());

  if (configService.get<string>("USE_AMPQ") === "true") {
    const rabbit = app.get(RabbitService);
    const config = configService.get<ConfigType<typeof loggerConfig>>(loggerConfig.KEY)
    app.connectMicroservice<MicroserviceOptions>({
      strategy: new EventCompanionTransporter('APP_NAME', {
        eventManager: rabbit.appEventManager,
        redis: (configService.get<string>('USE_CACHE') === 'true') ? app.get(RedisService) : null
      }),
    });

    app.useGlobalFilters(new PayloadIncorrectExceptionFilter(rabbit));
    await app.startAllMicroservices();
  }

  await app.listen(appPort, () => {
    logger.log(`listening on port ${appPort}`);
  });
 
  
  app.use(SecurityHeadersMiddleware);
  app.use(ResponseDecryptInterceptor);

  //Bloque de manejo de errores y señales de terminación
  process.on('SIGTERM', () => {
    logger.log('Proceso terminado, cerrando conexiones...');    
    process.exit(0);  
  });

  process.on('SIGINT', () => {
    logger.log('Proceso terminado, cerrando conexiones...');    
    process.exit(0);  
  });


  process.on("unhandledRejection", (reason: any, promise: any) => {
    logger.log(`timestamp: ${new Date().toISOString()}, process unhandled promise-rejection: ${promise} reason: ${reason} stack: ${reason?.stack}`);        
    return;
  });  

  // Listener to handle uncaughtException event (global process-Error catch)
  process.on('uncaughtException', (error: any, origin: any) => {
    if (/timeout|etimedout/.test(error?.message?.toLowerCase()) || 
        /timeout|etimedout/.test(String(error).toLowerCase()) ) {
      
      logger.log(`timestamp: ${new Date().toISOString()}, catch and ignore timeout exception: ${error} origin: ${origin}`);           
      process.exit(1);      
    }
    else if (/econnreset|channelmodel/.test(error?.message?.toLowerCase()) || 
        /econnreset|channelmodel/.test(String(error).toLowerCase()) ) {
        
        logger.log(`timestamp: ${new Date().toISOString()}, catch and ignore econnreset | channelmodel exception: ${error} origin: ${origin}`);           
        process.exit(1);
    }
    else if (/eventmanagererror/.test(error?.message?.toLowerCase()) ||
            /eventmanagererror/.test(String(error).toLowerCase()) ) {
        
        logger.log(`timestamp: ${new Date().toISOString()}, catch and ignore EventManagerError : ${error} origin: ${origin}`);        
        return;
    }
    else 
    {
        logger.log(`timestamp: ${new Date().toISOString()}, process uncaught exception: ${error} origin: ${origin}`);        
        process.exit(1);
    }
  });
  
}
bootstrap();