import { GenderEnum, PrivacyAccountEnum, ProviderEnum, RoleEnum, twoStepVerificationEnum } from "../index";

export interface IUser {
  _id?: number;
  name: string;
  email: string;
  age: number;
  bio: string
  password: string;
  role: RoleEnum;
  gender: GenderEnum;
  phoneNumber: string;
  isVerived?: boolean;
  privacyAccount?: PrivacyAccountEnum
  twoStepVerification?: twoStepVerificationEnum
  provider?: ProviderEnum
  profileImage?: string
  coverImage?: string[]
  followers?: string[]
  followersCount?: number
  blocked?: string[]
  createdAt?: string
  updatedAt?: string
}
