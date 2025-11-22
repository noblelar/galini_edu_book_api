import jwt from 'jsonwebtoken';
import { appConfig } from '../config/env';

export interface JWTPayload {
  id: string;
  email: string;
  roles: string[];
}

export const generateAccessToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, appConfig.jwt.accessSecret, {
    expiresIn: appConfig.jwt.accessExpiresIn,
    algorithm: 'HS256',
  });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ id: userId }, appConfig.jwt.refreshSecret, {
    expiresIn: appConfig.jwt.refreshExpiresIn,
    algorithm: 'HS256',
  });
};

export const verifyAccessToken = (token: string): JWTPayload => {
  return jwt.verify(token, appConfig.jwt.accessSecret) as JWTPayload;
};

export const verifyRefreshToken = (token: string): { id: string } => {
  return jwt.verify(token, appConfig.jwt.refreshSecret) as { id: string };
};
