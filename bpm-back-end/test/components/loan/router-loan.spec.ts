// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { RouterLoan } from 'src/components/loan/router-loan';
import { LoanController } from 'src/components/loan/loan.controller';
import { EmitLoanDTO } from 'src/components/loan/dto/emit-loan.dto';
import { FinishLoanDTO } from 'src/components/loan/dto/finish-loan.dto';
import { Response } from 'express';

describe('RouterLoan', () => {
    let router: RouterLoan;
    let loanController: jest.Mocked<LoanController>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [RouterLoan],
            providers: [
                {
                    provide: LoanController,
                    useValue: {
                        emitStartLoan: jest.fn(),
                        finishLoan: jest.fn()
                    }
                }
            ],
        }).compile();

        router = module.get<RouterLoan>(RouterLoan);
        loanController = module.get(LoanController);
    });

    const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
    } as unknown as Response;

    describe('emitStartLoan', () => {
        const mockData: EmitLoanDTO = {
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

        it('should call controller emitStartLoan with correct parameters', async () => {
            await router.emitStartLoan(mockResponse, mockData);

            expect(loanController.emitStartLoan).toHaveBeenCalledWith(
                mockData,
                mockResponse
            );
        });

        it('should handle controller errors', async () => {
            const mockError = new Error('Controller error');
            loanController.emitStartLoan.mockRejectedValue(mockError);

            await expect(router.emitStartLoan(mockResponse, mockData))
                .rejects
                .toThrow(mockError);
        });
    });

    describe('finishLoan', () => {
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

        it('should call controller finishLoan with correct parameters', async () => {
            await router.finishLoan(mockResponse, mockFinishData);
            expect(loanController.finishLoan).toHaveBeenCalledWith(
                mockFinishData,
                mockResponse
            );
        });

        it('should handle controller errors', async () => {
            const mockError = new Error('Controller error');
            loanController.finishLoan.mockRejectedValue(mockError);
            await expect(router.finishLoan(mockResponse, mockFinishData))
                .rejects
                .toThrow(mockError);
        });
    });
});