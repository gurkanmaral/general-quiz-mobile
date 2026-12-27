import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { PixelRatio, Share, type HostInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { WEB_URL } from './config';

/** Spoiler-free result text, e.g. "KNO. #012 ✅ 🔥 3" (same as the web). */
export function buildShareText(input: { issue: number; correct: boolean; score?: readonly boolean[]; streak: number; url?: string }): string {
  // A five-question day shares its score, e.g. "4/5 🟩🟩🟥🟩🟩".
  const result = input.score?.length
    ? `${input.score.filter(Boolean).length}/${input.score.length} ${input.score.map((right) => (right ? '🟩' : '🟥')).join('')}`
    : input.correct
      ? '✅'
      : '❌';
  const parts = [`KNO. #${String(input.issue).padStart(3, '0')}`, result];
  if (input.streak > 0) parts.push(`🔥 ${input.streak}`);
  const line = parts.join(' ');
  return input.url ? `${line}\n${input.url}` : line;
}

/** Opens the system share sheet; resolves false when sharing failed. */
export async function shareText(message: string): Promise<boolean> {
  try {
    await Share.share({ message });
    return true;
  } catch {
    return false;
  }
}

/** The picture people get, in pixels. */
const PICTURE = { width: 1080, height: 1350 };

/** Shares a view as a PNG with the system share sheet; resolves false when it could not be made or shared. */
export async function sharePicture(view: HostInstance | null): Promise<boolean> {
  if (!view) return false;
  try {
    const ratio = PixelRatio.get();
    const uri = await captureRef(view, { format: 'png', result: 'tmpfile', width: PICTURE.width / ratio, height: PICTURE.height / ratio });
    await Sharing.shareAsync(uri.startsWith('file:') ? uri : `file://${uri}`, { mimeType: 'image/png', UTI: 'public.png' });
    return true;
  } catch {
    return false;
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}

// iOS opens these links straight in the app (Universal Links, `associatedDomains` in app.json); without the
// app they show a page with a kno:// button.
export const friendLink = (token: string) => `${WEB_URL}/f/${token}`;
export const nudgeLink = (token: string) => `${WEB_URL}/n/${token}`;
export const duelLink = (token: string) => `${WEB_URL}/d/${token}`;
export const groupLink = (token: string) => `${WEB_URL}/g/${token}`;
export const lobbyLink = (code: string) => `${WEB_URL}/l/${code}`;
export const webHome = WEB_URL;
