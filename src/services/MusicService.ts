/**
 * Music Service
 * Xử lý tất cả logic liên quan đến Music
 */

import api from './api';
import { Music, Playlist, CreateMusicDTO, UpdateMusicDTO, CreatePlaylistDTO, UpdatePlaylistDTO, ApiResponse, PaginatedResponse, PaginationParams } from '../models';
import { MusicAdapter } from '../adapters';

class MusicService {
  /**
   * Lấy danh sách music với pagination
   */
  async getMusicList(params?: PaginationParams): Promise<ApiResponse<PaginatedResponse<Music>>> {
    try {
      const response = await api.get('/music', { params });
      const musicList = response.data.data.map((item: any) => MusicAdapter.fromApiResponse(item));
      
      return {
        success: true,
        data: {
          data: musicList,
          total: response.data.total,
          page: response.data.page,
          limit: response.data.limit,
          hasMore: response.data.hasMore,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to get music list',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Lấy thông tin music theo ID
   */
  async getMusicById(musicId: string): Promise<ApiResponse<Music>> {
    try {
      const response = await api.get(`/music/${musicId}`);
      const music = MusicAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: music,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to get music',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Tạo music mới
   */
  async createMusic(data: CreateMusicDTO, audioFile?: any): Promise<ApiResponse<Music>> {
    try {
      const formData = new FormData();
      const apiData = MusicAdapter.toApiRequest(data);
      
      Object.keys(apiData).forEach(key => {
        formData.append(key, apiData[key]);
      });

      if (audioFile) {
        formData.append('audio', {
          uri: audioFile.uri,
          type: audioFile.type || 'audio/mpeg',
          name: audioFile.name || 'audio.mp3',
        } as any);
      }

      const response = await api.post('/music', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const music = MusicAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: music,
        message: 'Music created successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to create music',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Cập nhật music
   */
  async updateMusic(musicId: string, data: UpdateMusicDTO): Promise<ApiResponse<Music>> {
    try {
      const apiData = MusicAdapter.toApiRequest(data);
      const response = await api.put(`/music/${musicId}`, apiData);
      const music = MusicAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: music,
        message: 'Music updated successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to update music',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Xóa music
   */
  async deleteMusic(musicId: string): Promise<ApiResponse<void>> {
    try {
      await api.delete(`/music/${musicId}`);
      
      return {
        success: true,
        message: 'Music deleted successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to delete music',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Like/Unlike music
   */
  async toggleLike(musicId: string): Promise<ApiResponse<Music>> {
    try {
      const response = await api.post(`/music/${musicId}/like`);
      const music = MusicAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: music,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to toggle like',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Tăng số lượt play
   */
  async incrementPlays(musicId: string): Promise<ApiResponse<void>> {
    try {
      await api.post(`/music/${musicId}/play`);
      
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to increment plays',
          details: error.response?.data,
        },
      };
    }
  }

  // =============== PLAYLIST METHODS ===============

  /**
   * Lấy danh sách playlists
   */
  async getPlaylists(params?: PaginationParams): Promise<ApiResponse<PaginatedResponse<Playlist>>> {
    try {
      const response = await api.get('/playlists', { params });
      const playlists = response.data.data.map((item: any) => MusicAdapter.playlistFromApiResponse(item));
      
      return {
        success: true,
        data: {
          data: playlists,
          total: response.data.total,
          page: response.data.page,
          limit: response.data.limit,
          hasMore: response.data.hasMore,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to get playlists',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Tạo playlist mới
   */
  async createPlaylist(data: CreatePlaylistDTO): Promise<ApiResponse<Playlist>> {
    try {
      const apiData = MusicAdapter.playlistToApiRequest(data);
      const response = await api.post('/playlists', apiData);
      const playlist = MusicAdapter.playlistFromApiResponse(response.data);
      
      return {
        success: true,
        data: playlist,
        message: 'Playlist created successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to create playlist',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Thêm music vào playlist
   */
  async addMusicToPlaylist(playlistId: string, musicId: string): Promise<ApiResponse<Playlist>> {
    try {
      const response = await api.post(`/playlists/${playlistId}/music`, { musicId });
      const playlist = MusicAdapter.playlistFromApiResponse(response.data);
      
      return {
        success: true,
        data: playlist,
        message: 'Music added to playlist',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to add music to playlist',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Xóa music khỏi playlist
   */
  async removeMusicFromPlaylist(playlistId: string, musicId: string): Promise<ApiResponse<Playlist>> {
    try {
      const response = await api.delete(`/playlists/${playlistId}/music/${musicId}`);
      const playlist = MusicAdapter.playlistFromApiResponse(response.data);
      
      return {
        success: true,
        data: playlist,
        message: 'Music removed from playlist',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to remove music from playlist',
          details: error.response?.data,
        },
      };
    }
  }
}

export default new MusicService();
