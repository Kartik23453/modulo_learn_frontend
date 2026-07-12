import { request } from "./client";

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

export interface SignupResponse {
  message: string;
  user: { name: string; email: string; uid: string };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  uid: string;
  email: string;
  name: string;
  token: string;
}

export interface MeResponse extends Record<string, unknown> {
  name: string;
  email: string;
  createdAt?: string;
  token: string;
}

export const auth = {
  signup: (data: SignupRequest) =>
    request<SignupResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: LoginRequest) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: (token: string, uid: string) =>
    request<MeResponse>(`/auth/me?uid=${encodeURIComponent(uid)}`, {}, token),
};
