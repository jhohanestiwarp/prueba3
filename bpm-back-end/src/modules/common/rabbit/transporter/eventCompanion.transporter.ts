import {
  AppEventManager,
  eventGetterName,
  EventManagerMessage,
  eventPosterName,
} from "@apap/event-decorator-companion";
import {
  CustomTransportStrategy,
  MessageHandler,
  Server,
  Transport,
} from "@nestjs/microservices";
import { isObservable, lastValueFrom } from "rxjs";
import { RedisService } from "nestjs-redis-cluster";
import { PayloadIncorrectException } from "../exceptions/payload-incorrect.exception";

export class EventCompanionTransporter extends Server
  implements CustomTransportStrategy {
  transportId?: symbol | Transport;

  private readonly appEventManager: AppEventManager;
  private readonly redis: RedisService;

  constructor(
    private appName: string,
    params: { eventManager: AppEventManager; redis: RedisService },
  ) {
    super();
    this.appEventManager = params.eventManager;
    this.redis = params.redis;
  }

  listen(callback: () => void) {
    const eventsMap = this.getHandlers();

    eventsMap.forEach((handle, eventKey) => {
      this.appEventManager.eventManager.on(
        eventKey,
        this.prepareHandlerEvent(handle, this.appEventManager),
      );
    });

    callback();
  }
  async close() {
    this.logger.log("Closing all events connections");
    await this.appEventManager.eventManager.close();
  }

  private prepareHandlerEvent(
    handle: MessageHandler,
    appEventManager: AppEventManager,
  ) {
    return (p: any) => {
      let payload = p as EventManagerMessage;
      if (!payload.headers) {
        payload.headers = payload.data.headers;
        payload.token = payload.data.token;
        payload.data = payload.data.data;
        payload = payload;
      }
      return new Promise<any | void | null>(async (resolve, reject) => {
        try {
          if (handle.extras) {
            const cache = this.redis?.getClient();
            const keyName =
              `${this.appName}::${payload.action? payload.action.toUpperCase():''}::${
                JSON.stringify(payload.data)
              }`;

            if (handle.extras["cacheToDeleteList"]) {
              const keys = (handle.extras["cacheToDeleteList"] as
                | eventGetterName[]
                | eventPosterName[]).map((
                  k: eventGetterName | eventPosterName,
                ) => `${this.appName}::${k.toUpperCase()}::*`);

              for (const key of keys) {
                const keyList = await cache.keys(key);

                await cache.del(keyList);
              }
            }

            if (Boolean(handle.extras["isCached"])) {
              const count = await cache.exists(keyName);
              if (count > 0) {
                const dataSrt = await cache.get(keyName);

                const data = JSON.parse(dataSrt);

                const pp = EventManagerMessage.Instance({ ...payload })
                  .Action(`${payload.action}_RESPONSE`)
                  .Send(data);
                const encryptedData = appEventManager.encryptor.encrypt(
                  pp.data,
                );
                pp.data = encryptedData;
                resolve(pp);
              } else {
                const resp = await this.sendEvent(
                  payload,
                  handle,
                  appEventManager,
                );
                resolve(resp);
              }
            } else {
              const resp = await this.sendEvent(
                payload,
                handle,
                appEventManager,
              );
              resolve(resp);
            }
          } else {
            const resp = await this.sendEvent(payload, handle, appEventManager);
            resolve(resp);
          }
        } catch (error: any) {
          if (error instanceof PayloadIncorrectException) {
            reject(error);
          } else {
            reject(error);
          }
        }
      });
    };
  }

  private sendEvent(
    payload: EventManagerMessage,
    handle: MessageHandler,
    appEventManager: AppEventManager,
  ) {
    return new Promise<any | void | null>(async (resolve, reject) => {
      try {
        const obs = await handle(payload);

        if (obs) {
          if (isObservable(obs)) {
            await lastValueFrom(obs)
              .then((r) => resolve(r))
              .catch((err) => reject(err));
          } else {
            if ((obs as any).data && (obs as any).headers) {
              const pp = obs as unknown as EventManagerMessage;
              if (handle.extras) {
                const cache = this.redis?.getClient();
                const keyName =
                  `${this.appName}::${payload.action.toUpperCase()}::${
                    JSON.stringify(payload.data)
                  }`;
                if (Boolean(handle.extras["isCached"])) {
                  const p = this.appEventManager.encryptor.decrypt<
                    EventManagerMessage
                  >(
                    pp.data,
                  );
                  await cache.set(keyName, JSON.stringify(p.data));
                }
              }
              resolve(pp);
            } else {
              if (handle.extras) {
                const cache = this.redis?.getClient();
                const keyName =
                  `${this.appName}::${payload.action.toUpperCase()}::${
                    JSON.stringify(payload.data)
                  }`;
                if (Boolean(handle.extras["isCached"])) {
                  await cache.set(keyName, JSON.stringify(obs));

                  const pp = EventManagerMessage.Instance({ ...payload })
                    .Action("")
                    .Send(obs);
                  const encryptedData = appEventManager.encryptor.encrypt(
                    pp.data,
                  );
                  pp.data = encryptedData;
                  resolve(pp);
                }
              } else {
                const pp = EventManagerMessage.Instance({ ...payload })
                  .Action("")
                  .Send(obs);
                const encryptedData = appEventManager.encryptor.encrypt(
                  pp.data,
                );
                pp.data = encryptedData;
                resolve(pp);
              }
            }
          }
        } else {
          resolve(null);
        }
      } catch (error: any) {
        reject(error);
      }
    });
  }
}
