import { box, randomBytes } from "tweetnacl";
import {
  decodeUTF8,
  encodeUTF8,
  encodeBase64,
  decodeBase64
} from "tweetnacl-util";



let PUBLIC_KEY = process.env.CLIENT_PUBLIC_KEY;
let PRIVATE_KEY = process.env.SERVER_SECRET_KEY;


class TweetNaclHelper {
  newNonce = () => randomBytes(box.nonceLength);
  constructor() {
  }
  public generateKeyPair() {
    return box.keyPair()

  }
  public binArrayToJson = function (obj) {
    let arr = []
    arr = Object.values(obj).map(x => x)
    return new Uint8Array(arr)
  }
  public encrypt(json: any, pbkey:string=PUBLIC_KEY, pvkey:string=PRIVATE_KEY) {
    let public_key = decodeBase64(pbkey);
    let secret_key = decodeBase64(pvkey);
    let shared = this.sharedFromPair(public_key, secret_key);

    return this._encrypt(shared, json);
  }
  public encryptNacl(json: any, pbkey:string=PUBLIC_KEY, pvkey:string=PRIVATE_KEY) {
    let public_key = decodeBase64(pbkey);
    let secret_key = decodeBase64(pvkey);
    let shared = this.sharedFromPair(public_key, secret_key);

    return this._encrypt(shared, json);
  }
  private _encrypt = (
    secretOrSharedKey: Uint8Array,
    json: any,
    key?: Uint8Array
    ) => {
      const nonce = this.newNonce();
      const messageUint8 = decodeUTF8(JSON.stringify(json));
      const encrypted = key
        ? box(messageUint8, nonce, key, secretOrSharedKey)
        : box.after(messageUint8, nonce, secretOrSharedKey);
      const fullMessage = new Uint8Array(nonce.length + encrypted.length);
      fullMessage.set(nonce);
      fullMessage.set(encrypted, nonce.length);
      return encodeBase64(fullMessage);
    
  };
  public decryptNacl(message: string, pbkey:string=PUBLIC_KEY, pvkey:string=PRIVATE_KEY) {

    let public_key = decodeBase64(pbkey);
    let secret_key = decodeBase64(pvkey);

    let shared = this.sharedFromPair(public_key, secret_key);

    return this._decrypt(shared, message);
  }
  private _decrypt = (
    secretOrSharedKey: Uint8Array,
    messageWithNonce: string,
    key?: Uint8Array
  ) => {
    const messageWithNonceAsUint8Array = decodeBase64(messageWithNonce);
    const nonce = messageWithNonceAsUint8Array.slice(0, box.nonceLength);
    const message = messageWithNonceAsUint8Array.slice(
      box.nonceLength,
      messageWithNonce.length
    );
    const decrypted = key
      ? box.open(message, nonce, key, secretOrSharedKey)
      : box.open.after(message, nonce, secretOrSharedKey);
    if (!decrypted) {
      return null
    }
    const base64DecryptedMessage = encodeUTF8(decrypted);
    return JSON.parse(base64DecryptedMessage);
  };
  public sharedFromPair(secretOrSharedKey: Uint8Array,
    key?: Uint8Array) {
    return box.before(secretOrSharedKey, key)
  }
}
export default new TweetNaclHelper();
