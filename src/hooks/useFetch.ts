import { useState, useEffect } from 'react';
import api from '../services/api';

export function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const executeFetch = async () => {
    setLoading(true);
    try {
      const response = await api.get<T>(url);
      setData(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeFetch();
  }, [url]);

  return { data, loading, error, refetch: executeFetch };
}
