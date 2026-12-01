import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../../config/env.service.js";
import { RoleEnum } from "../Enum/role.enum.js";
import { BadRequestException, IUser, redis } from "../index.js";

export const generateToken = ({
  user,
  issuer,
}: {
  user: IUser;
  issuer: string;
}) => {
  let signature: string;
  let refreshSignature: string;
  let aud: string;
  switch (user.role) {
    case RoleEnum.admin:
      signature = env.adminAccessSign;
      refreshSignature = env.adminRefreshSign;
      aud = "user";
      break;
    default:
      signature = env.userAccessSign;
      refreshSignature = env.userRefreshSign;
      aud = "admin";
      break;
  }
  let accessToken = jwt.sign({ id: user._id }, signature, {
    expiresIn: env.accessExpire,
    audience: aud,
    issuer,
  });
  let refreshToken = jwt.sign({ id: user._id }, refreshSignature, {
    expiresIn: env.refreshExpire,
    audience: aud,
    issuer,
  });
  return { accessToken, refreshToken };
};

export const rotateToken = ({
  refreshToken,
  issuer,
}: {
  refreshToken: string;
  issuer: string;
}): string => {
  let decoded = jwt.decode(refreshToken) as JwtPayload;
  let signature: string;
  let aud: string;
  switch (decoded.aud) {
    case RoleEnum.admin:
      signature = env.adminAccessSign;
      aud = "admin";
      break;
    default:
      signature = env.userAccessSign;
      aud = "user";
      break;
  }
  let accessToken = jwt.sign({ id: decoded.id }, signature, {
    expiresIn: env.accessExpire,
    audience: aud,
    issuer,
  });

  return accessToken;
};

export const newToken = async ({ user, issuer, sub }: { user: IUser, issuer?: string, sub?: string }) => {
  let token = jwt.sign({ id: user._id }, env.newTokenSign, {
    subject: sub,
    expiresIn: env.newTokenExpire,
    issuer,
  }) as string
  await redis.set({ key: redis.getNewTokenKey(String(user._id)), value: token, ttl: 10 * 60 })
  return token
}

export const confirmNewToken = async ({ user, token }: { user: IUser, token: string }) => {
  if (!(await redis.exists({ key: redis.getNewTokenKey(String(user._id)) }))) throw new BadRequestException({ message: "Token Expire" })
  try {
    let decoded = jwt.verify(token, env.newTokenSign)
    return decoded
  } catch (error) {
    throw new BadRequestException({ message: `Error : ${error}` })
  }
}