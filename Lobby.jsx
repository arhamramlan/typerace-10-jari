import React, { useState, useEffect } from 'react';
import { Keyboard, Users, Bot, Play, PlusCircle, LogIn } from 'lucide-react';

export default function Lobby({ onCreateRoom, onJoinRoom, onStartSolo, isLoading, error }) {
  const [nickname, setNickname] = useState(() => localStorage.getItem('tr_nickname') || '');
  const [roomCode, setRoomCode] = useState('');
  const [botWpm, setBotWpm] = useState(40);
  const [soloDuration, setSoloDuration] = useState(60);

  // Otomatis baca kode ruang jika pengguna membuka tautan undangan (?room=AB12CD)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inviteCode = params.get('room');
    if (inviteCode) {
      setRoomCode(inviteCode.toUpperCase().slice(0, 6));
    }
  }, []);

  const saveName = (name) => {
    setNickname(name);
    localStorage.setItem('tr_nickname', name);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    onCreateRoom(nickname.trim());
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (!nickname.trim() || roomCode.trim().length < 6) return;
    onJoinRoom(nickname.trim(), roomCode.trim().toUpperCase());
  };

  const handleSolo = () => {
    const playerName = nickname.trim() || 'Pemain 1';
    onStartSolo(playerName, botWpm, soloDuration);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-600/20 border border-indigo-500/30 rounded-2xl mb-4">
          <Keyboard className="w-10 h-10 text-indigo-400" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">
          TypeRace <span className="text-indigo-400">10-Jari</span>
        </h1>
        <p className="text-slate-400 mt-2 max-w-lg mx-auto">
          Balap mengetik 10 jari lintas perangkat secara real-time. Buat ruang, bagikan kode ke teman, dan jadilah yang tercepat!
        </p>
      </div>

      {/* Input Nama Panggilan */}
      <div className="max-w-md mx-auto mb-8 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Nama Panggilan (Nickname)
        </label>
        <input
          type="text"
          maxLength={16}
          placeholder="Contoh: Budi_Cepat"
          value={nickname}
          onChange={(e) => saveName(e.target.value)}
          className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
        />
        {error && (
          <p className="mt-3 text-sm text-rose-400 bg-rose-950/50 border border-rose-800/60 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}
      </div>

      {/* Pilihan Mode Bermain */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Kartu Multi-Device */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold mb-4">
              <Users className="w-5 h-5" />
              <h2>Balapan Multi-Perangkat</h2>
            </div>

            <button
              onClick={handleCreate}
              disabled={!nickname.trim() || isLoading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <PlusCircle className="w-5 h-5" />
              Buat Ruang Baru (Host)
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-slate-900 px-3 text-slate-500">atau gabung ruang</span>
              </div>
            </div>

            <form onSubmit={handleJoin} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                placeholder="KODE 6 DIGIT"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="flex-1 px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-center font-mono text-lg tracking-widest uppercase text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!nickname.trim() || roomCode.length < 6 || isLoading}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold rounded-xl flex items-center gap-2 transition cursor-pointer"
              >
                <LogIn className="w-5 h-5" />
                Gabung
              </button>
            </form>
          </div>
        </div>

        {/* Kartu Mode Solo Latihan (F-07) */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-semibold mb-4">
              <Bot className="w-5 h-5" />
              <h2>Mode Latihan Solo vs Bot</h2>
            </div>
            <p className="text-sm text-slate-400 mb-5">
              Latih teknik 10 jari sendiri melawan bot dengan target kecepatan yang dapat disesuaikan.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">Target Kecepatan Bot</span>
                  <span className="font-bold text-amber-400">{botWpm} WPM</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="110"
                  step="5"
                  value={botWpm}
                  onChange={(e) => setBotWpm(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">Durasi Latihan</label>
                <div className="grid grid-cols-3 gap-2">
                  {[30, 60, 120].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSoloDuration(sec)}
                      className={`py-2 rounded-lg text-sm font-medium border transition ${
                        soloDuration === sec
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {sec} Detik
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleSolo}
            className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Play className="w-5 h-5" />
            Mulai Latihan Solo
          </button>
        </div>
      </div>
    </div>
  );
}
