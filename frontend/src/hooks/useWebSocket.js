import { useState, useEffect, useRef, useCallback } from "react";

export function useWebSocket(tripId) {
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isDropped, setIsDropped] = useState(false);
  const wsRef = useRef(null);
  // Track whether the server explicitly signalled completion
  const serverDoneRef = useRef(false);

  const connect = useCallback(() => {
    if (!tripId) return;
    serverDoneRef.current = false;
    setIsDropped(false);

    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(
      `${protocol}://${window.location.host}/api/trips/${tripId}/stream`,
    );
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      setIsDropped(false);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
      if (
        data.type === "error" ||
        (data.agent === "system" && data.content.includes("completed"))
      ) {
        serverDoneRef.current = true;
        setIsComplete(true);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      if (serverDoneRef.current) {
        // Server properly signalled done — mark complete
        setIsComplete(true);
      } else {
        // Connection dropped before server signalled done
        setIsDropped(true);
      }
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

  return { messages, isConnected, isComplete, isDropped, connect };
}
