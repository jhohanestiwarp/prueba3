import { RabbitService } from './../../common/rabbit/services/rabbit/rabbit.service';
import { Inject, Injectable } from '@nestjs/common';
@Injectable()
export class AuthService {
  constructor(private readonly rabbitService: RabbitService) {}
  public async validateToken(token: string): Promise<boolean> {
    return this.rabbitService.appEventManager.tokenManager.validateToken(token);
  }

  public async getToken(){
    return await this.rabbitService.appEventManager.tokenManager.getToken();
  }

  public async encryptMessage(payload: any) : Promise<any> {
    return await this.rabbitService.appEventManager.encryptor.encrypt(payload);
  }

  public async decryptMessage(payload: any) : Promise<any> {
    return await this.rabbitService.appEventManager.encryptor.decrypt(payload);
  }
}
