// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { LoanService } from 'src/components/loan/loan.service';
import { Logger } from 'src/modules/common/logger/services/logger.service';
import { RabbitService } from 'src/modules/common/rabbit/services/rabbit/rabbit.service';
import { EmitLoanDTO } from 'src/components/loan/dto/emit-loan.dto';
import { FinishLoanDTO } from 'src/components/loan/dto/finish-loan.dto';
import { events } from 'src/components/loan/loan.events';
import { BonitaService } from 'src/modules/common/bonita/service/bonita.service';

describe('LoanService', () => {
    let service: LoanService;
    let logger: jest.Mocked<Logger>;
    let rabbitService: jest.Mocked<RabbitService>;
    let bonitaService: jest.Mocked<BonitaService>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LoanService,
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
                            emitEncrypt: jest.fn().mockResolvedValue(undefined)
                        }
                    }
                },
                {
                    provide: BonitaService,
                    useValue: {
                        loginBonita: jest.fn().mockResolvedValue('mock-token'),
                        sendMessage: jest.fn().mockResolvedValue(undefined)
                    }
                }
            ],
        }).compile();

        service = module.get<LoanService>(LoanService);
        logger = module.get(Logger);
        rabbitService = module.get(RabbitService);
        bonitaService = module.get(BonitaService);
    });

    describe('emitMessage', () => {
        const mockEmitData: EmitLoanDTO = {
            data: {
                succeded: true,
                message: "Loan process started",
                caseId: 12345,
                subCaseId: 1,
                processName: "LoanProcess",
                processType: "LOAN"
            },
            headers: {
                wf_meta: {
                    applicationNumber: "LN-2025-001",
                    applicationType: "LOAN",
                    personId: 1,
                    document: "123456789",
                    documentType: "CEDULA",
                    branchId: 1
                },
                responseAction: "loan.response",
                socketId: "socket-123",
                source: "DIGITAL"
            }
        };

        const mockFinishData: FinishLoanDTO = {
            data: {
                caseId: "12345",
                subCaseId: "1",
                status: "Se finalizó el proceso de Prestamo",
                processName: "Prestamo",
                processType: "LOAN",
                messageStatus: "",
                isApproved: true
            },
            headers: {
                wf_meta: {
                    applicationNumber: "LN-20250721-0001",
                    applicationType: "LOAN",
                    personId: 101,
                    document: "00123456789",
                    documentType: "53",
                    branchId: 2
                },
                responseAction: "loan.response",
                socketId: "socket-123",
                source: "DIGITAL"
            }
        };

        it('should successfully emit a start loan message', async () => {
            await service.emitMessage(mockEmitData, events.toEmit.emitirInicioPrestamo);

            expect(rabbitService.appEventManager.emitEncrypt).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: mockEmitData.data,
                    action: events.toEmit.emitirInicioPrestamo
                })
            );
        });

        it('should successfully emit a finish loan message', async () => {
            await service.emitMessage(mockFinishData, events.toEmit.finalizarPrestamo);

            expect(rabbitService.appEventManager.emitEncrypt).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: mockFinishData.data,
                    action: events.toEmit.finalizarPrestamo
                })
            );
        });

        it('should handle errors and log them for any event type', async () => {
            const mockError = new Error('Emission failed');
            (rabbitService.appEventManager.emitEncrypt as jest.Mock).mockRejectedValueOnce(mockError);

            await expect(service.emitMessage(mockEmitData, events.toEmit.emitirInicioPrestamo))
                .rejects.toThrow(mockError);

            expect(logger.printError).toHaveBeenCalledWith({
                source: "File: loan.service.ts, Method: emitMessage",
                message: mockError.message,
            });
        });
    });

    describe('processContractSignature', () => {
        const mockContractData = {
            caseId: 123456,
            subCaseId: 789012
        };
        const mockToken = 'test-token';

        const mockHeaders = {
            messageName: 'GE_RespuestaFirma',
            idProcessInstance: mockContractData.subCaseId,
            targetProcess: 'PrestamoConsumo',
        }

        it('should successfully process a signed contract', async () => {
            await service.processContractSignature(mockContractData, mockToken);

            expect(bonitaService.loginBonita).toHaveBeenCalledWith(mockToken);
            expect(bonitaService.sendMessage).toHaveBeenCalledWith(
                'mock-token',
                mockHeaders,
                {
                    "EstadoFirma": {
                        "value": true,
                        "type": "java.lang.Boolean"
                    }
                }
            );
        });

        it('should handle errors during contract signature processing', async () => {
            const mockError = new Error('Failed to process signature');
            bonitaService.loginBonita.mockRejectedValueOnce(mockError);

            await expect(service.processContractSignature(mockContractData, mockToken))
                .rejects.toThrow(mockError);

            expect(logger.printError).toHaveBeenCalledWith({
                source: "File: loan.service.ts, Method: processContractSignature",
                message: mockError.message,
            });
        });
    });

    describe('handleFlowLoanResponse', () => {
        const mockLoanData = {
            subCaseId: 789012,
            status: 'success',
            message: 'Préstamo creado correctamente',
            applicationNumber: '12345',
            loanIdT24: 'LN-98765',
        };

        const mockToken = 'test-token';

        const mockHeaders = {
            messageName: 'GE_RespuestaCreacionPrestamo',
            idProcessInstance: mockLoanData.subCaseId,
            targetProcess: 'PrestamoConsumo',
        };

        it('should successfully process a loan response', async () => {
            await service.handleFlowLoanResponse(
                'GE_RespuestaCreacionPrestamo',
                mockLoanData,
                mockToken
            );

            expect(bonitaService.loginBonita).toHaveBeenCalledWith(mockToken);
            expect(bonitaService.sendMessage).toHaveBeenCalledWith(
                'mock-token',
                mockHeaders,
                {
                    Status: {
                        value: 'success',
                        type: 'java.lang.String',
                    },
                    ApplicationNumber: {
                        value: '12345',
                        type: 'java.lang.String',
                    },
                    LoanIdT24: {
                        value: 'LN-98765',
                        type: 'java.lang.String',
                    },
                    Message: {
                        value: '"Préstamo creado correctamente"',
                        type: 'java.lang.String',
                    },
                }
            );
        });

        it('should handle errors during loan response processing', async () => {
            const mockError = new Error('Failed to process loan response');
            bonitaService.loginBonita.mockRejectedValueOnce(mockError);

            await expect(
                service.handleFlowLoanResponse(
                    'GE_RespuestaCreacionPrestamo',
                    mockLoanData,
                    mockToken
                )
            ).rejects.toThrow(mockError);

            expect(logger.printError).toHaveBeenCalledWith({
                source: 'File: loan.service.ts, Method: handleFlowLoanResponse',
                message: mockError.message,
            });
        });
    });

});