// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { RouterCreditCard } from 'src/components/credit-card/router-credit-card';
import { CreditCardController } from 'src/components/credit-card/credit-card.controller';
import { EmitCreditCardDTO } from 'src/components/credit-card/dto/emit-credit-card.dto';
import { FinishCreditCardDTO } from 'src/components/credit-card/dto/finish-credit-card.dto';
import { Response } from 'express';

describe('RouterCreditCard', () => {
    let router: RouterCreditCard;
    let creditCardController: jest.Mocked<CreditCardController>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [RouterCreditCard],
            providers: [
                {
                    provide: CreditCardController,
                    useValue: {
                        emitStartCreditCard: jest.fn(),
                        finishCreditCard: jest.fn()
                    }
                }
            ],
        }).compile();

        router = module.get<RouterCreditCard>(RouterCreditCard);
        creditCardController = module.get(CreditCardController);
    });

    const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
    } as unknown as Response;

    describe('emitStartCreditCard', () => {
        const mockEmitData: EmitCreditCardDTO = {
            data: {
                succeded: true,
                message: "Credit card process started",
                caseId: 12345,
                subCaseId: 1,
                processName: "CreditCardProcess",
                processType: "CREDIT_CARD"
            },
            headers: {
                wf_meta: {
                    applicationNumber: "CC-2025-001",
                    applicationType: "CREDIT_CARD",
                    personId: 1,
                    document: "123456789",
                    documentType: "CEDULA",
                    branchId: 1
                },
                responseAction: "credit.card.response",
                socketId: "socket-123",
                source: "DIGITAL"
            }
        };

        it('should call controller emitStartCreditCard with correct parameters', async () => {
            await router.emitStartCreditCard(mockResponse, mockEmitData);
            expect(creditCardController.emitStartCreditCard).toHaveBeenCalledWith(
                mockEmitData,
                mockResponse
            );
        });

        it('should handle controller errors', async () => {
            const mockError = new Error('Controller error');
            creditCardController.emitStartCreditCard.mockRejectedValue(mockError);
            await expect(router.emitStartCreditCard(mockResponse, mockEmitData))
                .rejects
                .toThrow(mockError);
        });
    });

    describe('finishCreditCard', () => {
        const mockFinishData: FinishCreditCardDTO = {
            data: {
                caseId: "12345",
                subCaseId: "1",
                status: "Se finalizó el proceso de Tarjeta Credito",
                processName: "Tarjeta Credito",
                processType: "TC",
                messageStatus: "",
                isApproved: true
            },
            headers: {
                wf_meta: {
                    applicationNumber: "TC-20250721-0001",
                    applicationType: "TC",
                    personId: 101,
                    document: "00123456789",
                    documentType: "53",
                    branchId: 2
                },
                responseAction: "credit.card.finish",
                socketId: "socket-123",
                source: "DIGITAL"
            }
        };

        it('should call controller finishCreditCard with correct parameters', async () => {
            await router.finishCreditCard(mockResponse, mockFinishData);
            expect(creditCardController.finishCreditCard).toHaveBeenCalledWith(
                mockFinishData,
                mockResponse
            );
        });

        it('should handle controller errors', async () => {
            const mockError = new Error('Controller error');
            creditCardController.finishCreditCard.mockRejectedValue(mockError);
            await expect(router.finishCreditCard(mockResponse, mockFinishData))
                .rejects
                .toThrow(mockError);
        });
    });
});