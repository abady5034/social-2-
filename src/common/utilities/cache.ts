import { createClient, RedisClientType } from "redis";
import { env } from "../../config/env.service.js";

class RedisService {
  private client: RedisClientType;
  constructor() {
    const url: string = env.redisUrl;
    this.client = createClient({ url });
    this.handelError();
  }

  connect() {
    this.client.connect();
    console.log("Redis Connected");
  }

  handelError() {
    this.client.on("error", (err) => console.log("Redis Error", err));
  }

  set = async ({
    key,
    value,
    ttl = undefined,
  }: {
    key: string;
    value: unknown;
    ttl?: number | undefined;
  }) => {
    if (typeof value !== "string") {
      value = JSON.stringify(value);
    }
    await this.client.set(key, value as string, { EX: ttl as number });
  };

  get = async ({ key }: { key: string }) => {
    let data = (await this.client.get(key)) as string;
    try {
      data = JSON.parse(data);
    } catch {
      data = data;
    }
    return data;
  };

  del = async ({ key }: { key: string }) => await this.client.del(key);
  exists = async ({ key }: { key: string }) => await this.client.exists(key);
  ttl = async ({ key }: { key: string }) => await this.client.ttl(key);
  incr = async ({ key }: { key: string }) => await this.client.incr(key);
  prefix = async ({ prefix }: { prefix: string }) =>
    await this.client.keys(`${prefix}*`);

  getUserKey = (userId: string) => `user::${userId.toString()}`;
  getUserOTPKey = (userId: string) => `OTP::${this.getUserKey(userId)}`;
  getUserTriesKey = (userId: string) => `Bloked::${this.getUserKey(userId)}`;
  getUserResetKey = (userId: string) =>
    `Reset Password::${this.getUserKey(userId)}`;
  getNewTokenKey = (userId: string) => `Token::user::${userId.toString()}`
}

export let redis = new RedisService();
