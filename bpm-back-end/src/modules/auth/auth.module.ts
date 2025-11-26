import { Module } from "@nestjs/common";
import { RabbitModule } from "../common/rabbit/rabbit.module";
import { AuthService } from "./services/auth.service";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";

@Module({
  imports: [RabbitModule],
  providers: [
    AuthService,
    JwtAuthGuard,
  ],
  exports: [AuthService],
})
export class AuthModule {}
