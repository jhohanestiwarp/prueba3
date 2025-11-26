import { Body, Controller, Post, Res } from "@nestjs/common";
import { NotificationServices } from "./ms-notification.service";
import { Response } from 'express';

@Controller('/api/v1')
export class RouterMicroServices {

  constructor(
    private notificationServices: NotificationServices
  ) {
  }

  @Post('Notification/enviarNotificacion/')
  async notification(@Res() res: Response, @Body() data: any) {
    const result = await this.notificationServices.enviarNotification(data, res)
    return result;
  }

}