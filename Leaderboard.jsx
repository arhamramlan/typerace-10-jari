import React from 'react';
import { Trophy, RotateCcw, Home } from 'lucide-react';

export default function Leaderboard({ players, isHost, onPlayAgain, onLeaveRoom }) {
  // Urutkan pemain berdasarkan WPM tertinggi, lalu akurasi
  const sortedPlayers = Object.entries(players || {})
    .map(([uid, data]) => ({ uid, ...data }))
    .sort((a, b) => (b.wpm || 0) - (a.wpm || 0) || (b.accuracy || 0) - (a.accuracy || 0));

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
      <div className="text-center mb-6">
        <div className="inline-flex p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl mb-3">
          <Trophy className="w-9 h-9 text-amber-400" />
        </div>
        <h2 className="text-2xl font-extrabold text-white">Hasil Akhir Balapan</h2>
        <p className="text-sm text-slate-400">Waktu habis! Berikut peringkat kecepatan mengetik:</p>
      </div>

      <div className="space-y-3 mb-6">
        {sortedPlayers.map((player, index) => (
          <div
            key={player.uid}
            className={`flex items-center justify-between p-4 rounded-xl border ${
              index === 0
                ? 'bg-amber-500/10 border-amber-500/40'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl w-8 text-center">
                {medals[index] || `#${index + 1}`}
              </span>
              <div>
                <p className="font-bold text-white">{player.name}</p>
                <p className="text-xs text-slate-400">{player.correctWords || 0} kata benar</p>
              </div>
            </div>

            <div className="flex items-center gap-5 font-mono text-right">
              <div>
                <span className="block text-lg font-extrabold text-emerald-400">
                  {player.wpm || 0}
                </span>
                <span className="text-[11px] text-slate-400">WPM</span>
              </div>
              <div>
                <span className="block text-lg font-bold text-indigo-400">
                  {player.accuracy ?? 100}%
                </span>
                <span className="text-[11px] text-slate-400">AKURASI</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        {isHost ? (
          <button
            onClick={onPlayAgain}
            className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Main Lagi di Ruang Ini
          </button>
        ) : (
          <div className="flex-1 py-3 px-4 bg-slate-800 text-slate-300 text-sm text-center rounded-xl">
            Menunggu Host memulai ronde berikutnya...
          </div>
        )}

        <button
          onClick={onLeaveRoom}
          className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Home className="w-4 h-4" />
          Lobi Utama
        </button>
      </div>
    </div>
  );
}
