import React, { useState } from 'react';
import { Copy, Check, Play, Clock, Globe, Flag, LogOut } from 'lucide-react';

const AVATAR_STYLES = {
  car_red: { emoji: '🏎️', color: 'bg-rose-500', label: 'Merah' },
  car_blue: { emoji: '🚙', color: 'bg-sky-500', label: 'Biru' },
  car_green: { emoji: '🚕', color: 'bg-emerald-500', label: 'Hijau' },
  car_purple: { emoji: '🚐', color: 'bg-purple-500', label: 'Ungu' },
  car_amber: { emoji: '🚚', color: 'bg-amber-500', label: 'Kuning' },
};

export default function RaceTrack({
  roomId,
  roomData,
  currentUid,
  timeLeft,
  countdown,
  onUpdateSettings,
  onStartRace,
  onLeaveRoom,
}) {
  const [copied, setCopied] = useState(false);
  const isHost = roomData.hostId === currentUid;
  const players = Object.entries(roomData.players || {});

  // Target kata dinamis berdasarkan durasi (asumsi standar kompetisi 1.2 kata/detik)
  const targetWords = Math.max(30, Math.round((roomData.duration || 60) * 1.2));

  const copyInviteLink = () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-6 shadow-xl">
      {/* Baris Atas: Info Ruang & Timer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          {roomId !== 'SOLO' ? (
            <>
              <div className="bg-slate-950 border border-slate-700 px-3 py-1.5 rounded-xl">
                <span className="text-xs text-slate-400 block">KODE RUANG</span>
                <span className="font-mono text-lg font-bold tracking-widest text-indigo-400">
                  {roomId}
                </span>
              </div>
              <button
                onClick={copyInviteLink}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-xl transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Tautan Disalin!' : 'Salin Tautan'}
              </button>
            </>
          ) : (
            <span className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm font-semibold rounded-xl">
              Mode Latihan Solo
            </span>
          )}
        </div>

        {/* Tampilan Timer atau Countdown */}
        <div className="flex items-center gap-4">
          {roomData.status === 'countdown' && (
            <div className="px-4 py-1.5 bg-amber-500/20 border border-amber-500 text-amber-300 font-bold rounded-xl animate-pulse">
              Mulai dalam {countdown}...
            </div>
          )}

          {roomData.status === 'racing' && (
            <div className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span className="font-mono text-xl font-bold text-white">
                {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:
                {String(timeLeft % 60).padStart(2, '0')}
              </span>
            </div>
          )}

          <button
            onClick={onLeaveRoom}
            title="Keluar Ruang"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Panel Pengaturan Host saat di Ruang Tunggu */}
      {roomData.status === 'waiting' && (
        <div className="my-4 p-4 bg-slate-950/70 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Pilih Durasi */}
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-300">Durasi:</span>
              {[30, 60, 120].map((sec) => (
                <button
                  key={sec}
                  disabled={!isHost}
                  onClick={() => onUpdateSettings({ duration: sec })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    roomData.duration === sec
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 disabled:opacity-60'
                  }`}
                >
                  {sec}d
                </button>
              ))}
            </div>

            {/* Pilih Bahasa */}
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-300">Bahasa:</span>
              {[
                { code: 'id', label: 'Indonesia' },
                { code: 'en', label: 'Inggris' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  disabled={!isHost}
                  onClick={() => onUpdateSettings({ language: lang.code })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    roomData.language === lang.code
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400 disabled:opacity-60'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {isHost ? (
            <button
              onClick={onStartRace}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Mulai Balapan ({players.length} Pemain)
            </button>
          ) : (
            <span className="text-sm text-amber-400 animate-pulse">
              Menunggu Host memulai balapan...
            </span>
          )}
        </div>
      )}

      {/* Visual Lintasan Balap (F-03) */}
      <div className="mt-4 space-y-3">
        {players.map(([uid, player]) => {
          const style = AVATAR_STYLES[player.avatar] || AVATAR_STYLES.car_red;
          const progress = Math.min(94, Math.round(((player.correctWords || 0) / targetWords) * 94));
          const isMe = uid === currentUid;

          return (
            <div
              key={uid}
              className={`p-3 rounded-xl border ${
                isMe ? 'bg-slate-800/70 border-indigo-500/40' : 'bg-slate-950/60 border-slate-800'
              }`}
            >
              <div className="flex justify-between items-center text-xs mb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${player.isConnected !== false ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                  <span className="font-bold text-slate-200">
                    {player.name} {isMe && <span className="text-indigo-400">(Anda)</span>}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono">
                  <span className="text-emerald-400 font-bold">{player.wpm || 0} WPM</span>
                  <span className="text-slate-400">{player.accuracy ?? 100}% Akurasi</span>
                </div>
              </div>

              {/* Jalur Aspal */}
              <div className="relative h-8 bg-slate-950 rounded-lg border border-slate-800/80 overflow-hidden flex items-center px-2">
                {/* Garis putus-putus jalan */}
                <div className="w-full border-b border-dashed border-slate-700/70"></div>

                {/* Bendera Finish */}
                <Flag className="w-4 h-4 text-slate-500 absolute right-2" />

                {/* Kendaraan Pemain */}
                <div
                  className="absolute transition-all duration-300 ease-out flex items-center gap-1"
                  style={{ left: `calc(${progress}% + 4px)` }}
                >
                  <span className="text-xl transform -scale-x-100 select-none">{style.emoji}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
