import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import { Logger } from "../logger/services/logger.service";

@Injectable()
export class HttpRequestMiddleware implements NestMiddleware {
  constructor(private readonly logger: Logger) {
    logger.setDetails({ serviceName: "http-middleware" });
  }
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`Request Middleware, ${req.url}`);
    if (req.headers["requestId"] == null) {
      req.headers["requestId"] = this.logger.model.requestId;
    }
    next();
  }
}
