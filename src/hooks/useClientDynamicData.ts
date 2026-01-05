import { useState, useEffect } from "react";
import { getClientDynamicData } from "@/utils/helper";

export interface ClientDynamicData {
  currentTone: string;
  quality: number;
  lastEntry: string;
}

export const useClientDynamicData = (clientId?: string, timezone?: string) => {
  const [data, setData] = useState<ClientDynamicData>({
    currentTone: "neutral",
    quality: 7.0,
    lastEntry: "Loading..."
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const result = await getClientDynamicData(clientId, timezone);
        setData(result);
      } catch (err) {
        console.error("Error fetching client dynamic data:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clientId, timezone]);

  const refetch = () => {
    if (clientId) {
      const fetchData = async () => {
        setLoading(true);
        setError(null);
        
        try {
          const result = await getClientDynamicData(clientId, timezone);
          setData(result);
        } catch (err) {
          console.error("Error fetching client dynamic data:", err);
          setError(err instanceof Error ? err.message : "Failed to fetch data");
        } finally {
          setLoading(false);
        }
      };
      
      fetchData();
    }
  };

  return { data, loading, error, refetch };
};