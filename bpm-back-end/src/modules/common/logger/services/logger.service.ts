import { LoggerModel } from "../models/logger.model";
import { Inject, Injectable, LoggerService } from "@nestjs/common";
import { AppLogger } from "@apap/logger";
import loggerConfig from "../config/logger.config";
import { ConfigType } from "@nestjs/config";
import { Scope } from "@nestjs/common/interfaces/scope-options.interface";
import { ILoggerInstance } from "../interfaces/logger-instance.interface";
import {IParametersError} from "../interfaces/parameter_error"
import {IParametersLog} from "../interfaces/parameter_log"

/**
 * Function for set values in the logger
 */
type LoggerFunc = (model: LoggerModel) => LoggerModel;

@Injectable({ scope: Scope.TRANSIENT })
export class Logger implements LoggerService {
  private readonly logger: AppLogger;
  private _model: LoggerModel;

  constructor(
    @Inject(loggerConfig.KEY) private readonly config: ConfigType<
      typeof loggerConfig
    >,
  ) {
    this.logger = new AppLogger({
      // applicationInsightId: this.config.appInsightsId,
      appMode: this.config.appMode,
      description: this.config.appDescription,
      appName: this.config.appName,
      appVersion: this.config.appVersion,
    });

    this._model = LoggerModel.instance({});
  }

  get model() {
    return this._model;
  }

  setDetails(details: ILoggerInstance) {
    this._model = LoggerModel.instance(details);
  }

  setParams(func: LoggerFunc) {
    const m = func(this._model);
    this._model = m;
  }

  log(...args: [message: string] | [func: LoggerFunc]) {
    if (typeof args[0] === "string") {
      this._model.Message(args[0]);
      this.logger.logInfo(this._model as any);
    } else {
      this.logger.logInfo(args[0](this._model) as any);
    }
  }

  error(...args: [message: string] | [func: LoggerFunc]) {
    if (typeof args[0] === "string") {
      this._model.Error(args[0]);
      this.logger.logError(this._model as any);
    } else {
      this.logger.logError(args[0](this._model) as any);
    }
  }

  warn(...args: [message: string] | [func: LoggerFunc]) {
    if (typeof args[0] === "string") {
      this._model.Message(args[0]);
      this.logger.logWarn(this._model as any);
    } else {
      this.logger.logWarn(args[0](this._model) as any);
    }
  }

  debug?(...args: [message: string] | [func: LoggerFunc]) {
    if (typeof args[0] === "string") {
      this._model.Message(args[0]);
      this.logger.logDebug(this._model as any);
    } else {
      this.logger.logDebug(args[0](this._model) as any);
    }
  }

  public printError(parameters: IParametersError): void{
    this.logger.logError( `:( Ha ocurrido un error en ${parameters.source.toUpperCase()}, detalles a continuación: ${parameters.message}`)
  }
}
