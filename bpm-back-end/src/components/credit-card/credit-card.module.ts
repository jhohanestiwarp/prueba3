import { Module } from '@nestjs/common';
import { RouterCreditCard } from './router-credit-card';
import { CreditCardController } from './credit-card.controller';
import { CreditCardService } from './credit-card.service';

import { LoggerModule } from 'src/modules/common/logger/logger.module';

@Module({
    imports: [
        LoggerModule,
    ],
    controllers: [
        RouterCreditCard,
    ],
    providers: [
        CreditCardController,
        CreditCardService
    ],
})
export class CreditCardModule {}
