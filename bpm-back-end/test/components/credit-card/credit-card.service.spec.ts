// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { CreditCardService } from 'src/components/credit-card/credit-card.service';
import { Logger } from 'src/modules/common/logger/services/logger.service';
import { RabbitService } from 'src/modules/common/rabbit/services/rabbit/rabbit.service';
import { EmitCreditCardDTO } from 'src/components/credit-card/dto/emit-credit-card.dto';
import { FinishCreditCardDTO } from 'src/components/credit-card/dto/finish-credit-card.dto';
import { events } from 'src/components/credit-card/credit-card.events';

describe('CreditCardService', () => {
    let service: CreditCardService;
    let logger: jest.Mocked<Logger>;
    let rabbitService: jest.Mocked<RabbitService>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CreditCardService,
                {
                    provide: Logger,
                    useValue: {
                        setDetails: jest.fn(),
                        printError: jest.fn(),
                        log: jest.fn(),
                        debug: jest.fn()
                    }
                },
                {
                    provide: RabbitService,
                    useValue: {
                        appEventManager: {
                            emitEncrypt: jest.fn<Promise<void>, any[]>().mockImplementation(() => Promise.resolve()) as jest.Mock
                        }
                    }
                }
            ],
        }).compile();

        service = module.get<CreditCardService>(CreditCardService);
        logger = module.get(Logger);
        rabbitService = module.get(RabbitService);
    });

    describe('emitMessage', () => {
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
                responseAction: "credit.card.response",
                socketId: "socket-123",
                source: "DIGITAL"
            }
        };

        it('should successfully emit a start credit card message', async () => {
            await service.emitMessage(mockEmitData, events.toEmit.emitirInicioTarjetaCredito);

            expect(rabbitService.appEventManager.emitEncrypt).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: mockEmitData.data,
                    action: events.toEmit.emitirInicioTarjetaCredito
                })
            );
        });

        it('should successfully emit a finish credit card message', async () => {
            await service.emitMessage(mockFinishData, events.toEmit.finalizarTarjetaCredito);

            expect(rabbitService.appEventManager.emitEncrypt).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: mockFinishData.data,
                    action: events.toEmit.finalizarTarjetaCredito
                })
            );
        });

        it('should handle errors and log them for any event type', async () => {
            const mockError = new Error('Emission failed');
            (rabbitService.appEventManager.emitEncrypt as jest.Mock).mockRejectedValueOnce(mockError);

            await expect(service.emitMessage(mockEmitData, events.toEmit.emitirInicioTarjetaCredito))
                .rejects.toThrow(mockError);

            expect(logger.printError).toHaveBeenCalledWith({
                source: "File: credit-card.service.ts, Method: emitMessage",
                message: mockError.message,
            });
        });

        it('should create EventManagerMessage with correct parameters for both event types', async () => {
            // Test emit credit card
            await service.emitMessage(mockEmitData, events.toEmit.emitirInicioTarjetaCredito);
            expect(rabbitService.appEventManager.emitEncrypt).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: mockEmitData.data,
                    action: events.toEmit.emitirInicioTarjetaCredito
                })
            );

            // Reset mock
            jest.clearAllMocks();

            // Test finish credit card
            await service.emitMessage(mockFinishData, events.toEmit.finalizarTarjetaCredito);
            expect(rabbitService.appEventManager.emitEncrypt).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: mockFinishData.data,
                    action: events.toEmit.finalizarTarjetaCredito
                })
            );
        });
    });
});