import React, { useState, useEffect, useMemo } from 'react';
import {
  ref,
  set,
  get,
  update,
  onValue,
  onDisconnect,
} from 'firebase/database';
import { db, ensureAnonymousAuth } from './firebase/config';
import { generateSeededWords } from './data/wordLists';
import Lobby from './components/Lobby';
import RaceTrack from './components/RaceTrack';
import TypingArea from './components/TypingArea';
import VirtualKeyboard from './components/VirtualKeyboard';
import Leaderboard from './components/Leaderboard';

const AVATAR_KEYS = ['car_red', 'car_blue', 'car_green', 'car_purple', 'car_amber'];

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function App() {
  const [uid, setUid] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [roomData, setRoomData] = useState(null);
  const [serverOffset, setServerOffset] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [countdown, setCountdown] = useState(0);
  const [nextKey, setNextKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [soloBotWpm, setSoloBotWpm] = useState(40);

  // 1. Inisialisasi Anonymous Auth & offset waktu server Firebase
  useEffect(() => {
    ensureAnonymousAuth()
      .then((user) => setUid(user.uid))
      .catch(() => setError('Gagal terhubung ke Firebase. Periksa konfigurasi .env Anda.'));

    const offsetRef = ref(db, '.info/serverTimeOffset');
    return onValue(offsetRef, (snap) => {
      setServerOffset(snap.val() || 0);
    });
  }, []);

  // 2. Dengarkan perubahan ruang secara real-time (untuk mode Multiplayer)
  useEffect(() => {
    if (!roomId || roomId === 'SOLO') return;

    const roomRef = ref(db, `rooms/${roomId}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        setError('Ruang tidak ditemukan atau telah ditutup.');
        setRoomId(null);
        setRoomData(null);
        return;
      }
      setRoomData(data);
    });

    return () => unsubscribe();
  }, [roomId]);

  // 3. Sinkronisasi Countdown 3-2-1 dan Timer Balapan
  useEffect(() => {
    if (!roomData || !roomData.startTime) return;

    const interval = setInterval(() => {
      const now = Date.now() + serverOffset;
      const startTime = roomData.startTime;
      const durationMs = (roomData.duration || 60) * 1000;
      const endTime = startTime + durationMs;

      if (now < startTime) {
        const cd = Math.ceil((startTime - now) / 1000);
        setCountdown(cd);
        setTimeLeft(roomData.duration || 60);
        if (roomData.status !== 'countdown') {
          setRoomData((prev) => ({ ...prev, status: 'countdown' }));
        }
      } else if (now >= startTime && now < endTime) {
        const remaining = Math.ceil((endTime - now) / 1000);
        setCountdown(0);
        setTimeLeft(remaining);
        if (roomData.status !== 'racing') {
          setRoomData((prev) => ({ ...prev, status: 'racing' }));
          if (roomId !== 'SOLO' && roomData.hostId === uid) {
            update(ref(db, `rooms/${roomId}`), { status: 'racing' });
          }
        }
      } else {
        // Waktu Habis -> Kunci input & tampilkan Papan Peringkat
        setTimeLeft(0);
        if (roomData.status !== 'finished') {
          setRoomData((prev) => ({ ...prev, status: 'finished' }));
          if (roomId !== 'SOLO' && roomData.hostId === uid) {
            update(ref(db, `rooms/${roomId}`), { status: 'finished' });
          }
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, [roomData?.startTime, roomData?.duration, roomData?.status, serverOffset, roomId, uid]);

  // 4. Simulasi pergerakan Bot saat Mode Solo aktif
  useEffect(() => {
    if (roomId !== 'SOLO' || roomData?.status !== 'racing') return;

    const botInterval = setInterval(() => {
      setRoomData((prev) => {
        if (!prev || prev.status !== 'racing') return prev;
        const bot = prev.players.bot_1;
        const wordsPerSecond = soloBotWpm / 60;
        const nextWords = (bot.correctWords || 0) + wordsPerSecond;
        return {
          ...prev,
          players: {
            ...prev.players,
            bot_1: {
              ...bot,
              correctWords: Math.floor(nextWords),
              wpm: soloBotWpm,
              accuracy: 98,
            },
          },
        };
      });
    }, 1000);

    return () => clearInterval(botInterval);
  }, [roomId, roomData?.status, soloBotWpm]);

  // Daftar kata deterministik berdasarkan textSeed ruang
  const words = useMemo(() => {
    if (!roomData) return [];
    const totalNeeded = Math.max(150, (roomData.duration || 60) * 3);
    return generateSeededWords(roomData.language, roomData.textSeed, totalNeeded);
  }, [roomData?.language, roomData?.textSeed, roomData?.duration]);

  // Buat Ruang Baru (Host)
  const handleCreateRoom = async (nickname) => {
    if (!uid) return;
    setIsLoading(true);
    setError('');
    try {
      const code = generateRoomCode();
      const playerRef = ref(db, `rooms/${code}/players/${uid}`);
      const initialRoom = {
        status: 'waiting',
        hostId: uid,
        duration: 60,
        language: 'id',
        textSeed: Date.now(),
        players: {
          [uid]: {
            name: nickname,
            avatar: AVATAR_KEYS[0],
            correctWords: 0,
            wpm: 0,
            accuracy: 100,
            isConnected: true,
          },
        },
      };
      await set(ref(db, `rooms/${code}`), initialRoom);
      onDisconnect(playerRef).update({ isConnected: false });
      setRoomId(code);
    } catch (err) {
      setError('Gagal membuat ruang: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Gabung ke Ruang yang Sudah Ada
  const handleJoinRoom = async (nickname, code) => {
    if (!uid) return;
    setIsLoading(true);
    setError('');
    try {
      const snap = await get(ref(db, `rooms/${code}`));
      if (!snap.exists()) {
        setError(`Ruang dengan kode "${code}" tidak ditemukan.`);
        setIsLoading(false);
        return;
      }
      const existingData = snap.val();
      const playerCount = Object.keys(existingData.players || {}).length;
      const avatar = AVATAR_KEYS[playerCount % AVATAR_KEYS.length];
      const playerRef = ref(db, `rooms/${code}/players/${uid}`);

      await set(playerRef, {
        name: nickname,
        avatar,
        correctWords: 0,
        wpm: 0,
        accuracy: 100,
        isConnected: true,
      });
      onDisconnect(playerRef).update({ isConnected: false });
      setRoomId(code);
    } catch (err) {
      setError('Gagal bergabung ke ruang: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Mulai Mode Solo Latihan
  const handleStartSolo = (nickname, targetBotWpm, duration) => {
    const myId = uid || 'local_player';
    if (!uid) setUid(myId);
    setSoloBotWpm(targetBotWpm);
    setRoomId('SOLO');
    setRoomData({
      status: 'countdown',
      hostId: myId,
      duration,
      language: 'id',
      textSeed: Date.now(),
      startTime: Date.now() + 3200,
      players: {
        [myId]: {
          name: nickname,
          avatar: 'car_red',
          correctWords: 0,
          wpm: 0,
          accuracy: 100,
          isConnected: true,
        },
        bot_1: {
          name: `Bot (${targetBotWpm} WPM)`,
          avatar: 'car_blue',
          correctWords: 0,
          wpm: 0,
          accuracy: 100,
          isConnected: true,
        },
      },
    });
  };

  // Host mengubah pengaturan durasi/bahasa
  const handleUpdateSettings = (patch) => {
    if (roomId === 'SOLO') {
      setRoomData((prev) => ({ ...prev, ...patch }));
      return;
    }
    update(ref(db, `rooms/${roomId}`), patch);
  };

  // Host menekan Mulai Balapan
  const handleStartRace = () => {
    const startTime = Date.now() + serverOffset + 3500;
    const resetPlayers = {};
    Object.entries(roomData.players || {}).forEach(([pUid, pData]) => {
      resetPlayers[pUid] = { ...pData, correctWords: 0, wpm: 0, accuracy: 100 };
    });

    if (roomId === 'SOLO') {
      setRoomData((prev) => ({
        ...prev,
        status: 'countdown',
        startTime,
        textSeed: Date.now(),
        players: resetPlayers,
      }));
      return;
    }

    update(ref(db, `rooms/${roomId}`), {
      status: 'countdown',
      startTime,
      textSeed: Date.now(),
      players: resetPlayers,
    });
  };

  // Kirim pembaruan skor setiap kali 1 kata benar selesai diketik
  const handleProgressUpdate = (stats) => {
    if (roomId === 'SOLO') {
      setRoomData((prev) => ({
        ...prev,
        players: {
          ...prev.players,
          [uid]: { ...prev.players[uid], ...stats },
        },
      }));
      return;
    }
    update(ref(db, `rooms/${roomId}/players/${uid}`), stats);
  };

  const handleLeaveRoom = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setRoomId(null);
    setRoomData(null);
    setError('');
  };

  if (!roomData) {
    return (
      <Lobby
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        onStartSolo={handleStartSolo}
        isLoading={isLoading}
        error={error}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <RaceTrack
        roomId={roomId}
        roomData={roomData}
        currentUid={uid}
        timeLeft={timeLeft}
        countdown={countdown}
        onUpdateSettings={handleUpdateSettings}
        onStartRace={handleStartRace}
        onLeaveRoom={handleLeaveRoom}
      />

      {roomData.status === 'finished' ? (
        <Leaderboard
          players={roomData.players}
          isHost={roomData.hostId === uid}
          onPlayAgain={handleStartRace}
          onLeaveRoom={handleLeaveRoom}
        />
      ) : (
        <>
          <TypingArea
            words={words}
            isRacing={roomData.status === 'racing'}
            duration={roomData.duration || 60}
            timeLeft={timeLeft}
            onProgressUpdate={handleProgressUpdate}
            onNextKeyChange={setNextKey}
          />
          <VirtualKeyboard nextKey={nextKey} />
        </>
      )}
    </div>
  );
}
