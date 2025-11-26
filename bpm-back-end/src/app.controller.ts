import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import {  BonitaService } from './modules/common/bonita/service/bonita.service';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
@ApiTags('app')
@Controller()
export class AppController {

  constructor(private readonly appService: AppService,
              private readonly BonitaService: BonitaService) { }
  @Post()
    create(@Body() payload){
      console.log(this.BonitaService.loginBonita(payload.token));
    }

  @Get()
  @ApiOperation({ summary: 'gets hello World message' })
  @ApiResponse({ status: 200, description: 'Hello World!' })
  getHello(): string {
    return this.appService.getHello();
  }

}
