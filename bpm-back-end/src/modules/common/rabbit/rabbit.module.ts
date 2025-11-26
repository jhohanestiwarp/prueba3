import { Global, Module } from "@nestjs/common";
import { RabbitService } from "./services/rabbit/rabbit.service";

@Global()
@Module({
  providers: [RabbitService],
  exports: [RabbitService],
})
export class RabbitModule {}
