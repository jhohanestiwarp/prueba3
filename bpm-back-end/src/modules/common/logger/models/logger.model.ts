import { v4 as uuid } from "uuid";
import { ILoggerInstance } from "../interfaces/logger-instance.interface";
/**
 * Model of a logger
 */
export class LoggerModel {
  /**
   * @param serviceName Name of the service to log
   * @param controllerName Name of the controller to log
   * @param description Description of the service or controller to log
   */
  private constructor(
    serviceName?: string,
    controllerName?: string,
    description?: string,
  ) {
    this.serviceName = serviceName;
    this.controller = controllerName;
    this.description = description;
    this.requestId = uuid();
  }
  readonly requestId: string;
  serviceName: string;
  controller?: string;
  ruleName?: string;
  eventName?: string;
  error?: string;
  method?: string;
  description?: string;
  message?: string;

  /**
   * Set the event to log
   * @param name Name of the event to log
   * @returns
   */
  Event(name: string) {
    this.eventName = name;
    return this;
  }

  /**
   * Set the method to log
   * @param name Name of the method to log
   * @returns
   */
  Method(name: string) {
    this.method = name;
    return this;
  }

  /**
   * Set the error to log
   * @param error Error to log in the logger
   * @returns
   */
  Error(error: string) {
    this.error = error;
    return this;
  }

  /**
   * @param message Message to log
   * @returns
   */
  Message(message: string) {
    this.message = message;
    return this;
  }

  /**
   * Instantiate a new logger model
   * @param details Params to make the new instance
   * @returns
   */
  static instance(details: ILoggerInstance) {
    return new LoggerModel(
      details.serviceName,
      details.controllerName,
      details.description,
    );
  }
}
