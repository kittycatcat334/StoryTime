import type { StoryGenre } from '../types';

export interface GenreTheme {
  text: string;
  activeBg: string;
  plateBg: string;
  plateBorder: string;
  plateInk: string;
  topRule: string;
}

export const GENRE_PALETTE: Record<StoryGenre, GenreTheme> = {
  Literary: {
    text: 'text-[#1D4ED8]',
    activeBg: 'bg-[#1D4ED8] text-white',
    plateBg: 'bg-[#EFF4FF]',
    plateBorder: 'border-[#BFDBFE]',
    plateInk: 'text-[#1E3A8A]',
    topRule: 'bg-[#1D4ED8]',
  },
  Speculative: {
    text: 'text-[#0F766E]',
    activeBg: 'bg-[#0F766E] text-white',
    plateBg: 'bg-[#ECFDF5]',
    plateBorder: 'border-[#A7F3D0]',
    plateInk: 'text-[#115E59]',
    topRule: 'bg-[#0F766E]',
  },
  'Flash Fiction': {
    text: 'text-[#B45309]',
    activeBg: 'bg-[#B45309] text-white',
    plateBg: 'bg-[#FFFBEB]',
    plateBorder: 'border-[#FDE68A]',
    plateInk: 'text-[#92400E]',
    topRule: 'bg-[#D97706]',
  },
  'Noir & Mystery': {
    text: 'text-[#9F1239]',
    activeBg: 'bg-[#9F1239] text-white',
    plateBg: 'bg-[#FFF1F2]',
    plateBorder: 'border-[#FECDD3]',
    plateInk: 'text-[#881337]',
    topRule: 'bg-[#9F1239]',
  },
  'Slice of Life': {
    text: 'text-[#15803D]',
    activeBg: 'bg-[#15803D] text-white',
    plateBg: 'bg-[#F0FDF4]',
    plateBorder: 'border-[#BBF7D0]',
    plateInk: 'text-[#166534]',
    topRule: 'bg-[#15803D]',
  },
  Historical: {
    text: 'text-[#6D28D9]',
    activeBg: 'bg-[#6D28D9] text-white',
    plateBg: 'bg-[#F5F3FF]',
    plateBorder: 'border-[#DDD6FE]',
    plateInk: 'text-[#5B21B6]',
    topRule: 'bg-[#6D28D9]',
  },
};
