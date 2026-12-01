// SocketProvider.js (updated)
import { createContext, useEffect, useState, useMemo } from "react";
import { io } from "socket.io-client";
import { useLocation } from "react-router-dom";
import PropTypes from "prop-types";

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  // Socket hanya untuk area setelah login (guru & siswa). Dulu tersambung di SEMUA halaman,
  // termasuk landing & login -> setiap pengunjung memegang koneksi long-polling di Apache.
  const { pathname } = useLocation();
  const butuhSocket = /^\/(guru|siswa)(\/|$)/.test(pathname);
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [joinedRooms, setJoinedRooms] = useState([]);
  const [activityIntervals, setActivityIntervals] = useState({});

  const socketOptions = useMemo(
    () => ({
      autoConnect: true,
      // Langsung pakai WebSocket agar tidak menambah request HTTP long-polling ke Apache;
      // otomatis fallback ke polling jika jaringan memblokir WebSocket.
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      // Backoff bertahap + jitter acak untuk mencegah ratusan browser reconnect serentak (thundering herd).
      reconnectionDelay: 2000,
      reconnectionDelayMax: 15000,
      randomizationFactor: 0.5,
      timeout: 20000,
    }),
    [],
  );

  // Fungsi untuk join room dengan aktivitas tracking
  const joinRoom = (roomId, userData) => {
    if (!socket) return Promise.reject("Socket not connected");

    return new Promise((resolve, reject) => {
      socket.emit(
        "join-room",
        {
          roomId,
          user: {
            id: userData.id,
            name: userData.name,
            role: userData.role,
            // tambahkan properti user lainnya jika diperlukan
          },
        },
        (response) => {
          if (response.success) {
            setJoinedRooms((prev) => [...prev, roomId]);
            
            // Mulai mengirim aktivitas setiap 25 detik
            const interval = setInterval(() => {
              socket.emit("user-activity", { roomId, userId: userData.id });
            }, 25000);
            
            setActivityIntervals(prev => ({
              ...prev,
              [roomId]: interval
            }));
            
            resolve(response);
          } else {
            reject(response.error);
          }
        },
      );
    });
  };

  // Fungsi untuk leave room
  const leaveRoom = (roomId) => {
    if (!socket || !isConnected) return false;

    return new Promise((resolve, reject) => {
      socket.emit(
        "leave-room", 
        { roomId, userId: socket.id }, // Sesuaikan dengan server implementation
        (response) => {
          if (response.success) {
            setJoinedRooms((prev) => prev.filter((id) => id !== roomId));
            
            // Hentikan interval aktivitas untuk room ini
            if (activityIntervals[roomId]) {
              clearInterval(activityIntervals[roomId]);
              setActivityIntervals(prev => {
                const newIntervals = {...prev};
                delete newIntervals[roomId];
                return newIntervals;
              });
            }
            
            resolve(response);
          } else {
            reject(response.error);
          }
        },
      );
    });
  };

  // Fungsi untuk mengirim pesan
  const sendMessage = (roomId, messageData) => {
    if (!socket || !isConnected) return false;
    
    socket.emit("kirim-pesan", { 
      data: {
        ...messageData,
        roomId,
        senderId: socket.id, // atau userId dari state/context
        timestamp: new Date().toISOString()
      }
    });
    
    // Juga kirim aktivitas
    socket.emit("user-activity", { roomId, userId: socket.id });
  };

  // Fungsi untuk mengirim catatan
  const sendNote = (roomId, noteData) => {
    if (!socket || !isConnected) return false;
    
    socket.emit("catatan", {
      ...noteData,
      roomId,
      userId: socket.id // atau userId dari state/context
    });
    
    // Juga kirim aktivitas
    socket.emit("user-activity", { roomId, userId: socket.id });
  };

  useEffect(() => {
    if (!butuhSocket) {
      setSocket(null);
      setIsConnected(false);
      return undefined;
    }
    let newSocket;
    try {
      newSocket = io(process.env.REACT_APP_API_URL, socketOptions);
      setSocket(newSocket);

      newSocket.on("connect", () => {
        setIsConnected(true);
      });

      newSocket.on("disconnect", () => {
        setIsConnected(false);
        
        // Hentikan semua interval aktivitas
        Object.values(activityIntervals).forEach(interval => {
          clearInterval(interval);
        });
        setActivityIntervals({});
        setJoinedRooms([]);
      });

      newSocket.on("connect_error", (err) => {
        console.error("Connection error:", err);
      });

    } catch (error) {
      console.error("Failed to initialize socket:", error);
    }

    return () => {
      if (newSocket) {
        newSocket.off("connect");
        newSocket.off("disconnect");
        newSocket.off("connect_error");
        newSocket.close();
      }
      
      // Hentikan semua interval saat unmount
      Object.values(activityIntervals).forEach(interval => {
        clearInterval(interval);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socketOptions, butuhSocket]);

  const contextValue = useMemo(
    () => ({
      socket,
      isConnected,
      joinedRooms,
      joinRoom,
      leaveRoom,
      sendMessage,
      sendNote,
    }),
    [socket, isConnected, joinedRooms, activityIntervals],
  );

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
};

SocketProvider.propTypes = {
  children: PropTypes.node.isRequired,
};