// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';


import { JwtAuthGuard } from "../../../../src/modules/auth/guards/jwt-auth.guard";
import { AuthService } from "../../../../src/modules/auth/services/auth.service";
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { extractJwt } from '../../../../src/modules/auth/utils/auth.util';

// Mockear extractJwt
jest.mock('../../../../src/modules/auth/utils/auth.util', () => ({
  extractJwt: jest.fn(),
}));

// Mockear AppLogger dentro del archivo de prueba
jest.mock('@apap/logger', () => {
  return {
    AppLogger: jest.fn().mockImplementation(() => ({
      validateMissingKeys: jest.fn(),
    })),
  };
});

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let authService: AuthService;
  const originalEnv = process.env;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: AuthService,
          useValue: {
            validateToken: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    // Restaurar el estado original de las variables de entorno
    process.env = originalEnv;
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should throw UnauthorizedException if authorization header is missing', async () => {
    const context: ExecutionContext = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {},
        }),
      }),
    } as ExecutionContext;

    await expect(guard.canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('should call authService.validateToken with the extracted JWT', async () => {
    const jwt = 'sample-jwt';
    (extractJwt as jest.Mock).mockReturnValue(jwt);

    const context: ExecutionContext = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {
            authorization: `Bearer ${jwt}`,
          },
        }),
      }),
    } as ExecutionContext;

    const validateTokenSpy = jest.spyOn(authService, 'validateToken').mockResolvedValue(true);

    await guard.canActivate(context);

    expect(validateTokenSpy).toHaveBeenCalledWith(jwt);
  });

  it('should return true if authService.validateToken returns true', async () => {
    const jwt = 'sample-jwt';
    (extractJwt as jest.Mock).mockReturnValue(jwt);

    const context: ExecutionContext = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {
            authorization: `Bearer ${jwt}`,
          },
        }),
      }),
    } as ExecutionContext;

    jest.spyOn(authService, 'validateToken').mockResolvedValue(true);

    const result = await guard.canActivate(context);

    expect(result).toBe(true);
  });

  it('should return false if authService.validateToken returns false', async () => {
    const jwt = 'sample-jwt';
    (extractJwt as jest.Mock).mockReturnValue(jwt);

    const context: ExecutionContext = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: {
            authorization: `Bearer ${jwt}`,
          },
        }),
      }),
    } as ExecutionContext;

    jest.spyOn(authService, 'validateToken').mockResolvedValue(false);

    const result = await guard.canActivate(context);

    expect(result).toBe(false);
  });
});