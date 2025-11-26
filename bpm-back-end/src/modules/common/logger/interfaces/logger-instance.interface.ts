/**
 * Params to instance a new logger service
 */
export interface ILoggerInstance {
  /**
   * Name of the service
   */
  serviceName?: string;

  /**
   * Name of the controller
   */
  controllerName?: string;

  /**
   * Description of this component
   */
  description?: string;
}
