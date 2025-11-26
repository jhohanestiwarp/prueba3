import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../auth/services/auth.service';

@Injectable()
export class SecurityHeadersMiddleware implements NestMiddleware {

  constructor(
    private readonly auth: AuthService,
  ) {
    //this is intentional
  }
    
  async use(req: Request, res: Response, next: NextFunction) {

    try { 
      const token = await this.getSSOaccessToken();
      req.headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
      };
  } catch (error) {
      console.log({
          source: "SecurityHeadersMiddleware",
          message: error,
      });
  }
    next(); // Continuar con la solicitud
  }

  public async getSSOaccessToken() {
    try {
      const token = await this.auth.getToken();
      return token;
    } catch (error) {
      console.log({
        source: "File: securityHeadersMiddleware, Method: getSSOaccessToken",
        message: error,
      });
    }
  }
}