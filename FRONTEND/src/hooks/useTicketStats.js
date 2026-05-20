import { useState, useEffect, useCallback } from 'react';
import { ticketsAPI } from '../services/api';
import { useSocket } from '../contexts/SocketContext';

export const useTicketStats = () => {
  const [stats, setStats] = useState({
    waiting: 0, called: 0, serving: 0, resolved: 0,
    closed: 0, pending: 0, total: 0, avgWaitTime: 0,
  });
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await ticketsAPI.getStats();
      setStats(data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (!socket) return;
    socket.on('queue:updated', () => {
      fetchStats();
    });
    return () => {
      socket.off('queue:updated');
    };
  }, [socket, fetchStats]);

  return { stats, loading, refetch: fetchStats };
};
