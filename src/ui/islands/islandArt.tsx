// Island art for the Bilgi Adaları world. Generated from the approved render's generator
// (flag-quiz/.impeccable/mocks/decision/r10/gen.py): edit there, then port again.
import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { IslandKey } from '@/ui/theme';

export type IslandArt = {
  /** The coastline, around the island's own origin. */
  sil: string;
  /** A simpler outline for the shallow-water halo, when the coastline is not one closed shape. */
  hsil?: string;
  /** How far the island reaches below its origin (where its name goes). */
  bottom: number;
  /** Where the "visited" flag stands. */
  flag: readonly [number, number];
  /** A blinking light, drawn by the Island component so it can animate. */
  beacon?: readonly [number, number];
  /** Drawn instead of the underwater base. */
  pre?: () => ReactNode;
  /** Hills and the landmark; `detail` adds the small parts that only read at larger sizes. */
  art: (detail: boolean) => ReactNode;
};

export const ISLAND_ART: Record<IslandKey, IslandArt> = {
  // Teknoloji: Anten kulesi ve uydu çanağı
  Technology: {
    sil: 'M-50-6C-52-26-34-38-14-36C0-35 8-42 24-38C42-34 54-20 52-2C51 10 40 14 34 22C26 33 10 38-8 36C-28 34-48 18-50-6Z',
    bottom: 38,
    flag: [-30, 16],
    beacon: [4, -71],
    art: (detail) => (
      <>
        <Path d="M-42-6C-41-20-28-27-17-22C-9-18-10-7-19-3C-28 1-43 4-42-6Z" fill="#6fc043" />
        <Path d="M14 4C22-2 38-2 42 6C45 13 34 18 26 17C17 16 8 9 14 4Z" fill="#6fc043" />
        <G transform="translate(-25 -13)">
          <Path d="M-3.5 9H3.5L1.2-2H-1.2Z" fill="#1f2421" />
          <G transform="rotate(-38)">
            <Ellipse rx={11.5} ry={6.5} cy={-6} fill="#fff" />
            <Ellipse rx={8} ry={3.8} cy={-7.2} fill="#cfe9ff" />
            <Rect x={-0.9} y={-17} width={1.8} height={10} fill="#1f2421" />
            <Circle cy={-17.5} r={2.2} fill="#1f2421" />
          </G>
        </G>
        {detail && (
          <G>
            <Rect x={24} y={-17} width={17} height={12} rx={2.5} fill="#fff" />
            <Rect x={27} y={-13.5} width={3} height={3} rx={1} fill="#2ba0ff" />
            <Rect x={32} y={-13.5} width={3} height={3} rx={1} fill="#2ba0ff" />
            <Rect x={27} y={-8} width={11} height={1.6} rx={0.8} fill="#cfe9ff" />
          </G>
        )}
        <Path d="M2-60H6L15-4H9L4-38L-1-4H-7Z" fill="#fff" />
        <Rect x={-1.5} y={-41} width={11} height={2.6} rx={1.3} fill="#1f2421" />
        <Rect x={-4.5} y={-23} width={17} height={2.6} rx={1.3} fill="#1f2421" />
        <Rect x={3} y={-69} width={2} height={10} fill="#1f2421" />
      </>
    ),
  },
  // Bilim: Rasathane kubbesi
  Science: {
    sil: 'M-10-42C-36-38-52-12-44 12C-36 34-8 44 16 36C32 31 46 20 48 6C49 0 44-2 40 3C32 12 18 16 6 9C-8 1-10-16-2-28C3-35 2-43-10-42Z',
    bottom: 45,
    flag: [22, 27],
    art: (detail) => (
      <>
        <Path d="M-40 10C-34 0-20 2-14 12C-8 22-2 30 10 30C0 38-18 36-28 28C-36 22-42 16-40 10Z" fill="#1785e2" />
        <Rect x={-36} y={-8} width={30} height={15} rx={2.5} fill="#fff" />
        <Path d="M-37-8A16 16 0 0 1-5-8Z" fill="#fff" />
        <Path d="M-21-24A16 16 0 0 1-5-8H-13C-13-15-16-21-21-24Z" fill="#d5e9fa" />
        <Path d="M-23-24L-17.5-23L-13.5-8H-19.5Z" fill="#1f2421" />
        <G transform="translate(-17 -17) rotate(42)">
          <Rect x={-2.6} y={-15} width={5.2} height={13} rx={1.2} fill="#1f2421" />
          <Rect x={-3.6} y={-18} width={7.2} height={4} rx={1.2} fill="#f5e211" />
        </G>
        <Rect x={-30} y={-2} width={5} height={9} rx={1.5} fill="#1785e2" />
        <Rect x={-39} y={5} width={36} height={3.4} rx={1.7} fill="#d5e9fa" />
        {detail && (
          <G>
            <Path d="M22-34l1.8 4.6 4.6 1.8-4.6 1.8-1.8 4.6-1.8-4.6-4.6-1.8 4.6-1.8Z" fill="#f5e211" />
            <Circle cx={34} cy={-20} r={1.8} fill="#fff" />
            <Circle cx={12} cy={-22} r={1.4} fill="#fff" />
          </G>
        )}
      </>
    ),
  },
  // Filmler: Makara çatılı sinema
  Movies: {
    sil: 'M-48-14C-48-28-36-34-22-32C-6-30 6-36 22-34C40-32 52-20 50-4C49 8 40 12 38 22C36 32 22 36 12 30C4 25-4 26-12 32C-24 40-42 34-44 20C-45 12-48 0-48-14Z',
    bottom: 38,
    flag: [39, 4],
    art: (detail) => (
      <>
        <Path d="M-40 8C-36 0-22 2-18 12C-15 21-22 30-31 28C-39 26-44 16-40 8Z" fill="#ea5340" />
        <Path d="M14 16C18 8 32 8 34 16C35 23 28 28 21 26C15 24 11 21 14 16Z" fill="#ea5340" />
        <Circle cx={0} cy={-33} r={14} fill="#1f2421" />
        <Circle cx={0} cy={-41.5} r={3.4} fill="#ffcbc3" />
        <Circle cx={8.1} cy={-35.6} r={3.4} fill="#ffcbc3" />
        <Circle cx={5} cy={-26.1} r={3.4} fill="#ffcbc3" />
        <Circle cx={-5} cy={-26.1} r={3.4} fill="#ffcbc3" />
        <Circle cx={-8.1} cy={-35.6} r={3.4} fill="#ffcbc3" />
        <Circle cx={0} cy={-33} r={1.8} fill="#fff" />
        <Rect x={-20} y={-22} width={40} height={29} rx={3} fill="#fff" />
        <Rect x={-25} y={-13} width={50} height={9} rx={3} fill="#f5e211" />
        {detail && (
          <G fill="#1f2421">
            <Circle cx={-18} cy={-8.5} r={1.3} />
            <Circle cx={-9} cy={-8.5} r={1.3} />
            <Circle cx={0} cy={-8.5} r={1.3} />
            <Circle cx={9} cy={-8.5} r={1.3} />
            <Circle cx={18} cy={-8.5} r={1.3} />
          </G>
        )}
        <Path d="M-5 7V1A5 5 0 0 1 5 1V7Z" fill="#1f2421" />
        <Rect x={-16} y={-1} width={6} height={5} rx={1.5} fill="#ffcbc3" />
        <Rect x={10} y={-1} width={6} height={5} rx={1.5} fill="#ffcbc3" />
      </>
    ),
  },
  // Müzik: Plak meydanı ve gramofon
  Music: {
    sil: 'M-6-40C18-42 40-26 40-2C40 8 36 16 40 24C44 32 52 36 46 42C40 47 30 42 24 34C18 28 8 36-6 36C-30 36-46 20-46-2C-46-24-28-39-6-40Z',
    bottom: 44,
    flag: [35, 25],
    art: (detail) => (
      <>
        <Path d="M-30-22C-20-34 4-36 16-28C6-30-12-28-22-18C-28-12-36-14-30-22Z" fill="#d9a0f8" />
        <Ellipse cx={-4} cy={5} rx={30} ry={17} fill="#1f2421" />
        <Ellipse cx={-4} cy={5} rx={24} ry={13.4} fill="#454d48" />
        <Ellipse cx={-4} cy={5} rx={22} ry={12.2} fill="#1f2421" />
        <Ellipse cx={-4} cy={5} rx={16.5} ry={9} fill="#454d48" />
        <Ellipse cx={-4} cy={5} rx={14.5} ry={7.8} fill="#1f2421" />
        <Ellipse cx={-4} cy={5} rx={9} ry={5} fill="#ff705d" />
        <Ellipse cx={-4} cy={5} rx={2} ry={1.1} fill="#fff" />
        <Rect x={20} y={-14} width={15} height={10} rx={2.5} fill="#fff" />
        <Path d="M27.5-13C27.5-24 22-29 14-32" fill="none" stroke="#f5e211" strokeWidth={4.5} strokeLinecap="round" />
        <G transform="translate(9 -34) rotate(-28)">
          <Ellipse rx={8} ry={13} fill="#f5e211" />
          <Ellipse cx={-1.5} rx={4.5} ry={9} fill="#cdb900" />
        </G>
        {detail && (
          <G fill="#1f2421">
            <Ellipse cx={-22} cy={-30} rx={3} ry={2.3} />
            <Rect x={-20.3} y={-41} width={1.6} height={11} />
            <Path d="M-20.3-41l6 2v3.500l-6-2Z" />
          </G>
        )}
      </>
    ),
  },
  // Tarih: Piramit ve kırık sütunlar
  History: {
    sil: 'M-4-40C6-42 14-34 22-22C32-8 50 8 48 22C46 34 30 36 12 36C-8 36-34 38-46 28C-56 18-42 2-32-10C-22-22-14-38-4-40Z',
    bottom: 38,
    flag: [-33, 24],
    art: (detail) => (
      <>
        <Path d="M-42 20C-38 10-22 8-10 12C2 16 22 12 34 18C40 22 36 30 24 30C6 31-26 34-38 28C-42 26-43 23-42 20Z" fill="#dcc900" />
        <Path d="M-9-37L-36 6H-3Z" fill="#ffa24c" />
        <Path d="M-9-37L-3 6H15Z" fill="#e37f20" />
        {detail && (
          <G fill="#e37f20">
            <Rect x={-24} y={-9} width={14} height={1.8} />
            <Rect x={-30} y={-1} width={22} height={1.8} />
          </G>
        )}
        <Rect x={23} y={-20} width={6} height={26} fill="#fff" />
        <Rect x={21} y={-23} width={10} height={3.6} rx={1} fill="#fff" />
        <Rect x={21} y={4} width={10} height={3.6} rx={1} fill="#fff" />
        <Path d="M35-9L41-5V6H35Z" fill="#fff" />
        <Rect x={33} y={4} width={10} height={3.6} rx={1} fill="#fff" />
        {detail && (
          <G>
            <Rect x={10} y={18} width={12} height={6} rx={1.5} fill="#fff" transform="rotate(-14 16 21)" />
            <Rect x={24.5} y={-20} width={1.4} height={24} fill="#e8e3b0" />
          </G>
        )}
      </>
    ),
  },
  // Kitaplar: Kitap sırtı yamaçlar
  Books: {
    sil: 'M-40-34L34-36C42-36 48-31 48-24L46 2C46 8 41 12 34 12L-38 13C-45 13-49 8-49 2L-48-26C-48-31-45-34-40-34Z',
    hsil: 'M-42-36H40C47-36 52-31 52-24V38C52 45 47 50 40 50H-42C-49 50-54 45-54 38V-24C-54-31-49-36-42-36Z',
    bottom: 50,
    flag: [-33, 6],
    pre: () => (
      <>
        <Rect x={-52} y={43} width={98} height={13} rx={4} fill="#a6d0f4" />
        <Rect x={-52} y={36} width={98} height={13} rx={4} fill="#8ed462" />
        <Rect x={-42} y={40.5} width={20} height={4} rx={1.5} fill="#fff" />
        <Rect x={-45} y={24} width={98} height={14} rx={4} fill="#2ba0ff" />
        <Rect x={22} y={29} width={20} height={4} rx={1.5} fill="#f5e211" />
        <Rect x={-36} y={26} width={2.4} height={10} fill="#fff" />
        <Rect x={-50} y={10} width={97} height={16} rx={4} fill="#ff705d" />
        <Rect x={-22} y={19.5} width={26} height={3.6} rx={1.5} fill="#fff" />
      </>
    ),
    art: (detail) => (
      <>
        <Path d="M-42-10C-36-22-16-26-4-20C4-16 0-6-10-4C-22-2-46 0-42-10Z" fill="#f08a2b" />
        <Path d="M-12-12L-30-17V-5L-12 0Z" fill="#fff" />
        <Path d="M-12-12L6-17V-5L-12 0Z" fill="#ffe7cf" />
        {detail && (
          <G fill="#f08a2b">
            <Rect x={-26} y={-12} width={10} height={1.4} transform="rotate(15 -21 -11)" />
            <Rect x={-8} y={-9.3} width={10} height={1.4} transform="rotate(-15 -3 -8.6)" />
          </G>
        )}
        <Rect x={27} y={-18} width={2.4} height={11} fill="#1f2421" />
        <Circle cx={28.2} cy={-22} r={8} fill="#2fc4b2" />
        <Circle cx={33} cy={-17} r={5} fill="#2fc4b2" />
        <Path d="M18 6H27V30L22.5 25.500L18 30Z" fill="#f5e211" />
      </>
    ),
  },
  // Dünya: Palmiyeli dağ, tepesinde küre
  World: {
    sil: 'M-46 6C-50-8-38-20-22-22C-8-24 0-32 16-32C34-32 50-22 50-6C50 6 42 12 40 22C38 32 24 38 10 34C-2 31-10 34-22 32C-36 30-44 20-46 6ZM-62 34a8 6 0 1 0 16 0a8 6 0 1 0-16 0Z',
    bottom: 40,
    flag: [8, 24],
    art: (detail) => (
      <>
        <Path d="M-38 12C-32 4-14 6-6 14C0 20-6 28-18 27C-30 26-42 20-38 12Z" fill="#1ca999" />
        <Path d="M-34 8L-6-36L24 8Z" fill="#14877a" />
        <Path d="M-6-36L24 8H2Z" fill="#0f7065" />
        <Path d="M-6-36L-14.3-23L-9-19.500L-5-24L0-19.500L3.5-22Z" fill="#fff" />
        <Path d="M-10.5-35H-1.500L-3-39H-9Z" fill="#1f2421" />
        <Circle cx={-6} cy={-46} r={8.6} fill="#2ba0ff" />
        <Path d="M-11-50C-8-53-4-52-4-49C-4-46-8-46-9-43C-12-44-13-48-11-50Z" fill="#8ed462" />
        <Path d="M-2-45C0-46 2-44 1.5-42C1-40-2-39.5-3-41C-3.8-42.5-3.5-44.3-2-45Z" fill="#8ed462" />
        <Path d="M30 8C30-4 32-10 36-16" fill="none" stroke="#1f2421" strokeWidth={2.8} strokeLinecap="round" />
        <G fill="#8ed462">
          <Path d="M36-17C30-26 21-24 17-17C25-20 31-19 36-17Z" />
          <Path d="M36-17C42-26 51-24 55-17C47-20 41-19 36-17Z" />
          <Path d="M36-17C34-28 26-32 20-30C27-28 32-24 36-17Z" />
          <Path d="M36-17C38-28 46-32 52-30C45-28 40-24 36-17Z" />
        </G>
        {detail && (
          <G>
            <Circle cx={-54} cy={32} r={2.6} fill="#8ed462" />
          </G>
        )}
      </>
    ),
  },
};
