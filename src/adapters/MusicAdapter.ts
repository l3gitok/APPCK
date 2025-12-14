/**
 * Music Adapter
 * Chuyển đổi dữ liệu Music từ API/Firebase sang model và ngược lại
 */

import { Music, Playlist, CreateMusicDTO, UpdateMusicDTO, CreatePlaylistDTO, UpdatePlaylistDTO } from '../models';

export class MusicAdapter {
  /**
   * Chuyển đổi API response sang Music Model
   */
  static fromApiResponse(apiData: any): Music {
    return {
      id: apiData.id || apiData._id,
      title: apiData.title,
      artist: apiData.artist,
      albumArt: apiData.albumArt || apiData.album_art,
      duration: apiData.duration,
      fileUrl: apiData.fileUrl || apiData.file_url,
      genre: apiData.genre,
      createdAt: new Date(apiData.createdAt || apiData.created_at),
      userId: apiData.userId || apiData.user_id,
      isPublic: apiData.isPublic !== undefined ? apiData.isPublic : apiData.is_public !== undefined ? apiData.is_public : false,
      likes: apiData.likes || 0,
      plays: apiData.plays || 0,
    };
  }

  /**
   * Chuyển đổi Music Model sang API request format
   */
  static toApiRequest(music: CreateMusicDTO | UpdateMusicDTO): any {
    const apiData: any = {};

    if ('title' in music && music.title !== undefined) {
      apiData.title = music.title;
    }

    if ('artist' in music && music.artist !== undefined) {
      apiData.artist = music.artist;
    }

    if (music.genre !== undefined) {
      apiData.genre = music.genre;
    }

    if (music.isPublic !== undefined) {
      apiData.is_public = music.isPublic;
    }

    if ('albumArt' in music && music.albumArt !== undefined) {
      apiData.album_art = music.albumArt;
    }

    return apiData;
  }

  /**
   * Chuyển đổi API response sang Playlist Model
   */
  static playlistFromApiResponse(apiData: any): Playlist {
    return {
      id: apiData.id || apiData._id,
      name: apiData.name,
      description: apiData.description,
      coverImage: apiData.coverImage || apiData.cover_image,
      userId: apiData.userId || apiData.user_id,
      musicIds: apiData.musicIds || apiData.music_ids || [],
      isPublic: apiData.isPublic !== undefined ? apiData.isPublic : apiData.is_public !== undefined ? apiData.is_public : false,
      createdAt: new Date(apiData.createdAt || apiData.created_at),
      updatedAt: new Date(apiData.updatedAt || apiData.updated_at),
    };
  }

  /**
   * Chuyển đổi Playlist sang API request format
   */
  static playlistToApiRequest(playlist: CreatePlaylistDTO | UpdatePlaylistDTO): any {
    const apiData: any = {};

    if ('name' in playlist && playlist.name !== undefined) {
      apiData.name = playlist.name;
    }

    if (playlist.description !== undefined) {
      apiData.description = playlist.description;
    }

    if ('coverImage' in playlist && playlist.coverImage !== undefined) {
      apiData.cover_image = playlist.coverImage;
    }

    if (playlist.isPublic !== undefined) {
      apiData.is_public = playlist.isPublic;
    }

    return apiData;
  }

  /**
   * Format duration từ seconds sang MM:SS
   */
  static formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Parse duration từ MM:SS sang seconds
   */
  static parseDuration(duration: string): number {
    const [mins, secs] = duration.split(':').map(Number);
    return mins * 60 + secs;
  }
}
