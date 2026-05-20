import { useState, useEffect, useCallback } from 'react';
import { ticketsAPI } from '../services/api';
import { useSocket } from '../contexts/SocketContext';

export const useQueue = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  const fetchQueue = useCallback(async () => {
    try {
      const { data } = await ticketsAPI.getQueue();
      setQueue(data.data);
    } catch (error) {
      console.error('Error fetching queue:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  useEffect(() => {
    if (!socket) return;

    socket.on('queue:updated', (data) => {
      setQueue(data);
    });

    return () => {
      socket.off('queue:updated');
    };
  }, [socket]);

  return { queue, loading, refetch: fetchQueue };
};
