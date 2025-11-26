import { Module } from '@nestjs/common';
import { RouterLoan } from './router-loan';
import { LoanMessageController } from './loan-meassage.controller';
import { LoanController } from './loan.controller';
import { LoanService } from './loan.service';
import { LoggerModule } from 'src/modules/common/logger/logger.module';
import { RabbitModule } from 'src/modules/common/rabbit/rabbit.module';
import { BonitaModule } from 'src/modules/common/bonita/bonita.module';
import { DatabaseModule } from 'src/modules/common/database/database.module';

@Module({
    imports: [
        LoggerModule,
        DatabaseModule,
        RabbitModule,
        BonitaModule
    ],
    controllers: [
        RouterLoan,
        LoanMessageController
    ],
    providers: [
        LoanController,
        LoanService
    ],
})
export class LoanModule { }
