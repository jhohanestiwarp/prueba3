import { AppEventManager } from "@apap/event-decorator-companion";
import { Inject, Injectable } from "@nestjs/common";
import { ConfigType } from "@nestjs/config";
import keycloakConfig from "../../../../../modules/auth/config/keycloak.config";
import cacheConfig from "../../../../../modules/common/cache/config/cache.config";
import rabbitConfig from "../../config/rabbit.config";
import tweetnaclConfig from "../../config/tweetnacl.config";

@Injectable()
export class RabbitService {
  public readonly appEventManager: AppEventManager;

  constructor(
    @Inject(rabbitConfig.KEY) rabbitConf: ConfigType<typeof rabbitConfig>,
    @Inject(tweetnaclConfig.KEY) tweetnaclConf: ConfigType<
      typeof tweetnaclConfig
    >,
    @Inject(cacheConfig.KEY) cacheConf: ConfigType<typeof cacheConfig>,
    @Inject(keycloakConfig.KEY) keycloakConf: ConfigType<typeof keycloakConfig>,
  ) {
    this.appEventManager = AppEventManager.Instance({
      connection: {
        parameters: {
          url: rabbitConf.url,
          application: rabbitConf.application,
          emitAndWaitTimeout: rabbitConf.emitAndWaitTimeout,
        },
      },
      encryption: {
        parameters: {
          PRIVATE_KEY: tweetnaclConf.privateKey,
          PUBLIC_KEY: tweetnaclConf.publicKey,
        },
      },
      sso: {
        parameters: {
          realm: keycloakConf.realm,
          username: keycloakConf.user,
          password: keycloakConf.password,
          clientId: keycloakConf.client,
          clientSecret: keycloakConf.clientSecret,
          publicKey: keycloakConf.publicKey,
        },
      },
      options: {
        bypass: {
          token: tweetnaclConf.options.bypassToken,
          obtain: tweetnaclConf.options.bypassTokenObtain,
        },
      },
    });
  }

}
