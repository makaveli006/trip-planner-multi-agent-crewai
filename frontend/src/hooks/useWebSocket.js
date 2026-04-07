import { useState, useEffect, useRef, useCallback } from "react";

export function useWebSocket(tripId) {
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const wsRef = useRef(null);

  const connect = useCallback(() => {
    if (!tripId) return;

    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(
      `${protocol}://${window.location.host}/api/trips/${tripId}/stream`,
    );
    wsRef.current = ws;

    ws.onopen = () => setIsConnected(true);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
      if (
        data.type === "error" ||
        (data.agent === "system" && data.content.includes("completed"))
      ) {
        setIsComplete(true);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      setIsComplete(true);
    };

    ws.onerror = () => {
      setIsConnected(false);
    };
  }, [tripId]);

  useEffect(() => {
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  return { messages, isConnected, isComplete, connect };
}
