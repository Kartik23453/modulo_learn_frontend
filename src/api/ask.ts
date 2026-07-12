import { request } from "./client";

export interface Timestamp {
  start_seconds: number;
  title: string;
}

export interface VideoAskResponse {
  type: "video";
  title: string;
  url: string;
  thumbnail: string;
  timestamps: Timestamp[];
}

export interface PlaylistVideo {
  title: string;
  url: string;
  thumbnail: string;
  timestamps: Timestamp[];
}

export interface PlaylistAskResponse {
  type: "playlist";
  title: string;
  url: string;
  videos: PlaylistVideo[];
}

export type AskResponse = VideoAskResponse | PlaylistAskResponse;

export const ask = {
  fromUrl: (url: string) =>
    request<AskResponse>("/ask", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),
};
