/**
 * Music Model
 * Định nghĩa cấu trúc dữ liệu cho Music/Song
 */

export interface Music {
  id: string;
  title: string;
  artist: string;
  albumArt?: string;
  duration: number; // in seconds
  fileUrl: string;
  genre?: string;
  createdAt: Date;
  userId: string;
  isPublic: boolean;
  likes: number;
  plays: number;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverImage?: string;
  userId: string;
  musicIds: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MusicMetadata {
  bitrate?: number;
  sampleRate?: number;
  channels?: number;
  format?: string;
}

// DTOs
export interface CreateMusicDTO {
  title: string;
  artist: string;
  genre?: string;
  isPublic?: boolean;
}

export interface UpdateMusicDTO {
  title?: string;
  artist?: string;
  genre?: string;
  isPublic?: boolean;
  albumArt?: string;
}

export interface CreatePlaylistDTO {
  name: string;
  description?: string;
  isPublic?: boolean;
}

export interface UpdatePlaylistDTO {
  name?: string;
  description?: string;
  coverImage?: string;
  isPublic?: boolean;
}

// Type guards
export const isMusic = (obj: any): obj is Music => {
  return (
    obj &&
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.artist === 'string'
  );
};
