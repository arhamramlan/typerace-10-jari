import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Pembagian kode warna 10 jari standar ergonomis
const FINGER_MAP = {
  // Tangan Kiri
  q: 'pinky-l', a: 'pinky-l', z: 'pinky-l',
  w: 'ring-l', s: 'ring-l', x: 'ring-l',
  e: 'middle-l', d: 'middle-l', c: 'middle-l',
  r: 'index-l', f: 'index-l', v: 'index-l', t: 'index-l', g: 'index-l', b: 'index-l',
  // Tangan Kanan
  y: 'index-r', h: 'index-r', n: 'index-r', u: 'index-r', j: 'index-r', m: 'index-r',
  i: 'middle-r', k: 'middle-r', ',': 'middle-r',
  o: 'ring-r', l: 'ring-r', '.': 'ring-r',
  p: 'pinky-r', ';': 'pinky-r', '/': 'pinky-r',
  // Jempol
  ' ': 'thumb',
};

const FINGER_STYLES = {
  'pinky-l': 'border-rose-500/40 text-rose-300',
  'ring-l': 'border-amber-500/40 text-amber-300',
  'middle-l': 'border-emerald-500/40 text-emerald-300',
  'index-l': 'border-sky-500/40 text-sky-300',
  'index-r': 'border-indigo-500/40 text-indigo-300',
  'middle-r': 'border-emerald-500/40 text-emerald-300',
  'ring-r': 'border-amber-500/40 text-amber-300',
  'pinky-r': 'border-rose-500/40 text-rose-300',
  thumb: 'border-purple-500/40 text-purple-300',
};

const KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export default function VirtualKeyboard({ nextKey }) {
  const [visible, setVisible] = useState(true);
  const activeChar = (nextKey || '').toLowerCase();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Panduan Posisi 10 Jari
        </span>
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
        >
          {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {visible ? 'Sembunyikan Keyboard' : 'Tampilkan Keyboard'}
        </button>
      </div>

      {visible && (
        <div className="space-y-2 select-none">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-1.5">
              {row.map((key) => {
                const finger = FINGER_MAP[key];
                const isActive = activeChar === key;
                const isHomeRow = key === 'f' || key === 'j';

                return (
                  <div
                    key={key}
                    className={`w-9 h-10 md:w-11 md:h-11 rounded-lg border flex flex-col items-center justify-center font-mono uppercase text-sm font-bold transition-all ${
                      isActive
                        ? 'bg-indigo-500 text-white border-white scale-110 shadow-lg shadow-indigo-500/40'
                        : `bg-slate-950 ${FINGER_STYLES[finger]}`
                    }`}
                  >
                    <span>{key}</span>
                    {isHomeRow && <span className="w-2 h-0.5 bg-current rounded-full mt-0.5" />}
                  </div>
                );
              })}
            </div>
          ))}

          {/* Tombol Spasi (Jempol) */}
          <div className="flex justify-center pt-1">
            <div
              className={`w-56 h-9 rounded-lg border flex items-center justify-center text-xs font-semibold tracking-widest uppercase transition-all ${
                activeChar === ' '
                  ? 'bg-purple-500 text-white border-white scale-105 shadow-lg shadow-purple-500/40'
                  : `bg-slate-950 ${FINGER_STYLES.thumb}`
              }`}
            >
              SPASI (JEMPOL)
            </div>
          </div>

          {/* Legenda Warna Jari */}
          <div className="flex flex-wrap justify-center gap-3 pt-2 text-[11px] text-slate-400">
            <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-rose-400" /> Kelingking</span>
            <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-amber-400" /> Jari Manis</span>
            <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-emerald-400" /> Jari Tengah</span>
            <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-sky-400" /> Telunjuk Kiri</span>
            <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-indigo-400" /> Telunjuk Kanan</span>
          </div>
        </div>
      )}
    </div>
  );
}
