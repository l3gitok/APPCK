/**
 * useMusic Hook
 * Hook để quản lý music data và operations
 */

import { useState, useEffect } from 'react';
import { Music, PaginationParams } from '../models';
import MusicService from '../services/MusicService';

export const useMusic = (initialParams?: PaginationParams) => {
  const [musicList, setMusicList] = useState<Music[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    fetchMusicList();
  }, [page]);

  const fetchMusicList = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        ...initialParams,
        page,
      };

      const response = await MusicService.getMusicList(params);
      
      if (response.success && response.data) {
        if (page === 1) {
          setMusicList(response.data.data);
        } else {
          setMusicList(prev => [...prev, ...response.data!.data]);
        }
        setHasMore(response.data.hasMore);
      } else {
        setError(response.error?.message || 'Failed to fetch music list');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  const refresh = () => {
    setPage(1);
    setMusicList([]);
    fetchMusicList();
  };

  const toggleLike = async (musicId: string) => {
    try {
      const response = await MusicService.toggleLike(musicId);
      
      if (response.success && response.data) {
        // Update local state
        setMusicList(prev => 
          prev.map(music => 
            music.id === musicId ? response.data! : music
          )
        );
        return { success: true };
      } else {
        return { success: false, error: response.error?.message };
      }
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    musicList,
    loading,
    error,
    hasMore,
    loadMore,
    refresh,
    toggleLike,
  };
};
