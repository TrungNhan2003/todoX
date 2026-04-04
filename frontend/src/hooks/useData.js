import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { toast } from 'sonner';

export const useTaskStatuses = () => {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await api.get('/task-statuses');
        setStatuses(response.data.data || []);
      } catch (error) {
        console.error('Error fetching statuses:', error);
        toast.error('Không thể tải danh sách status');
      } finally {
        setLoading(false);
      }
    };

    fetchStatuses();
  }, []);

  return { statuses, loading };
};

export const usePriorities = () => {
  const [priorities, setPriorities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPriorities = async () => {
      try {
        const response = await api.get('/priorities');
        setPriorities(response.data.data || []);
      } catch (error) {
        console.error('Error fetching priorities:', error);
        toast.error('Không thể tải danh sách priority');
      } finally {
        setLoading(false);
      }
    };

    fetchPriorities();
  }, []);

  return { priorities, loading };
};

export const useProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return { projects, loading, refreshProjects: fetchProjects };
};
