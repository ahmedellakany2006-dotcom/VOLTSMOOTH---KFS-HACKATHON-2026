import { useState, useEffect, useRef } from 'react';

export interface TelemetryData {
  timestamp: number;
  voltage: number;
  potValue: number;
  relayState: 'RUNNING' | 'STOPPED';
  alarmState: boolean;
}

export function useSerial() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionState, setConnectionState] = useState<'idle' | 'connecting' | 'error' | 'unsupported'>('idle');
  const [data, setData] = useState<TelemetryData[]>([]);
  const [latestData, setLatestData] = useState<TelemetryData | null>(null);
  
  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);
  const readableStreamClosedRef = useRef<any>(null);
  const isReadingRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Performance throttling refs
  const latestDataRef = useRef<TelemetryData | null>(null);
  
  // Throttle updates to UI (10 FPS max) to prevent React crashing from flood of ESP32 data
  useEffect(() => {
    if (!isConnected) return;
    const interval = setInterval(() => {
      if (latestDataRef.current) {
        const newData = latestDataRef.current;
        setLatestData(newData);
        setData(prev => {
          if (prev.length > 0 && prev[prev.length - 1].timestamp === newData.timestamp) {
            return prev;
          }
          return [...prev.slice(-100), newData];
        });
        latestDataRef.current = null; // Clear so we don't duplicate
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isConnected]);

  // Demo mode
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    let demoInterval: any;
    if (isDemoMode && !isConnected) {
      let angle = 0;
      demoInterval = setInterval(() => {
        angle += 0.1;
        const potValue = Math.floor((Math.sin(angle) + 1) * 2047);
        const voltage = (potValue / 4095) * 3.3;
        const alarmState = potValue > 2048;
        
        const newData: TelemetryData = {
          timestamp: Date.now(),
          voltage: Number(voltage.toFixed(2)),
          potValue,
          relayState: alarmState ? 'STOPPED' : 'RUNNING',
          alarmState
        };

        setLatestData(newData);
        setData(prev => [...prev.slice(-100), newData]);
      }, 1000);
    }
    return () => clearInterval(demoInterval);
  }, [isDemoMode, isConnected]);

  const connectUSB = async () => {
    setIsDemoMode(false);
    
    if (!(navigator as any).serial) {
      setConnectionState('unsupported');
      return;
    }

    setConnectionState('connecting');
    try {
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate: 115200 });
      portRef.current = port;
      setIsConnected(true);
      setConnectionState('idle');

      const textDecoder = new TextDecoderStream();
      readableStreamClosedRef.current = port.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;
      isReadingRef.current = true;

      let buffer = '';

      while (isReadingRef.current) {
        const { value, done } = await reader.read();
        if (done) {
          reader.releaseLock();
          break;
        }
        if (value) {
          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            const match = trimmed.match(/POT(?: Value)?:\s*(\d+)/i);
            
            if (match) {
              const potValue = parseInt(match[1], 10);
              const voltage = (potValue / 4095) * 3.3;
              const isAlarm = potValue >= 2048 || trimmed.includes('ALARM');
              
              latestDataRef.current = {
                timestamp: Date.now(),
                potValue,
                voltage: Number(voltage.toFixed(2)),
                alarmState: isAlarm,
                relayState: isAlarm ? 'STOPPED' : 'RUNNING'
              };
            }
          }
        }
      }
    } catch (e) {
      console.error("USB Serial Connection Failed:", e);
      setIsConnected(false);
      setConnectionState('error');
      setTimeout(() => setConnectionState('idle'), 5000);
    }
  };

  const connectWiFi = async () => {
    setIsDemoMode(false);
    const ws = new WebSocket('ws://192.168.4.1:81');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("Connected to ESP32 WiFi");
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        latestDataRef.current = {
          timestamp: Date.now(),
          potValue: payload.potValue,
          voltage: payload.voltage,
          alarmState: payload.alarmState,
          relayState: payload.alarmState ? 'STOPPED' : 'RUNNING'
        };
      } catch (error) {
        const trimmed = String(event.data).trim();
        const match = trimmed.match(/POT(?: Value)?:\s*(\d+)/i);
        if (match) {
          const potValue = parseInt(match[1], 10);
          const voltage = (potValue / 4095) * 3.3;
          const isAlarm = potValue >= 2048 || trimmed.includes('ALARM');
          latestDataRef.current = {
            timestamp: Date.now(),
            potValue,
            voltage: Number(voltage.toFixed(2)),
            alarmState: isAlarm,
            relayState: isAlarm ? 'STOPPED' : 'RUNNING'
          };
        }
      }
    };

    ws.onclose = () => {
      console.log("Disconnected from ESP32 WiFi");
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error("WiFi Error:", error);
      ws.close();
      setIsConnected(false);
    };
  };

  const disconnect = async () => {
    setIsConnected(false);
    isReadingRef.current = false;
    
    // Close USB
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
      }
      if (readableStreamClosedRef.current) {
        await readableStreamClosedRef.current.catch(() => { /* Ignore abort errors */ });
      }
      if (portRef.current) {
        await portRef.current.close();
      }
    } catch (e) {
      console.error("USB Disconnect Error:", e);
    } finally {
      portRef.current = null;
      readerRef.current = null;
      readableStreamClosedRef.current = null;
    }

    // Close WiFi
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  return {
    isConnected,
    connectionState,
    isDemoMode,
    setIsDemoMode,
    connectUSB,
    connectWiFi,
    disconnect,
    data,
    latestData,
  };
}
