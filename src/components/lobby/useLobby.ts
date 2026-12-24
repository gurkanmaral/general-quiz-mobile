import { useCallback, useEffect, useRef, useState } from 'react';
import { LOBBY_COMMANDS, LOBBY_EVENTS, LOBBY_NAMESPACE, LobbyAckSchema, LobbyReactionSchema, LobbyRemovedSchema, LobbyStateSchema, type LobbyAck, type LobbyReaction, type LobbyState } from '@/contracts';
import { openSocket } from '@/lib/realtime';
import { t } from '@/lib/translate';

export const JOIN_ERRORS: Record<string, string> = {
  'lobby.notFound': t('This Lobby has closed or the code is wrong.'),
  'lobby.full': t('This Lobby is full (20 players).'),
  'lobby.inProgress': t('This game has already started. You can join the next one.'),
  'lobby.kicked': t('The Host removed you from this Lobby.'),
  'lobby.profileIncomplete': t('Finish your profile first.'),
};

export type Connection = { status: 'joining'; /** The last connection attempt failed. */ trouble?: boolean } | { status: 'joined'; state: LobbyState } | { status: 'gone'; message: string; /** The server didn't let this player in. */ refused?: boolean };
export type Send = (event: string, payload?: unknown) => Promise<LobbyAck>;
type Pending = { event: string; payload: unknown; resolve: (ack: LobbyAck) => void };

/** An emoji on its way up the screen. */
export type Floating = LobbyReaction & { key: number };
const REACTION_MS = 2400;
const MAX_FLOATING = 8;

/** The Lobby socket for one code: joins (and rejoins after reconnects), and follows `lobby:state`. */
export function useLobby(code: string, as: 'account' | 'guest' | null): { connection: Connection; online: boolean; send: Send; retry: () => void; reactions: Floating[] } {
  const [connection, setConnection] = useState<Connection>({ status: 'joining' });
  const [online, setOnline] = useState(true);
  const [reactions, setReactions] = useState<Floating[]>([]);
  const reactionKey = useRef(0);
  const socketRef = useRef<ReturnType<typeof openSocket> | null>(null);
  const sendRef = useRef<Send | null>(null);

  useEffect(() => {
    if (!as) return;
    setConnection({ status: 'joining' });
    setOnline(true);
    const socket = openSocket(LOBBY_NAMESPACE);
    socketRef.current = socket;
    // The server only takes commands from a socket that has joined, so nothing is emitted before that.
    let joined = false;
    const pending = new Set<Pending>();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const settle = (item: Pending, ack: LobbyAck) => {
      if (pending.delete(item)) item.resolve(ack);
    };
    const deliver = (item: Pending) =>
      socket.emit(item.event, item.payload, (reply: unknown) => {
        const ack = LobbyAckSchema.safeParse(reply);
        settle(item, ack.success ? ack.data : { ok: false, code: 'lobby.invalid' });
      });
    sendRef.current = (event, payload) =>
      new Promise((resolve) => {
        const item: Pending = { event, payload, resolve };
        pending.add(item);
        if (joined) deliver(item);
        else if (event !== LOBBY_COMMANDS.answer) settle(item, { ok: false, code: 'lobby.notInLobby' });
      });
    const join = () =>
      socket.emit(LOBBY_COMMANDS.join, { code }, (reply: unknown) => {
        const ack = LobbyAckSchema.safeParse(reply);
        if (!ack.success) return;
        if (!ack.data.ok) {
          setConnection({ status: 'gone', message: JOIN_ERRORS[ack.data.code] ?? t("Couldn't join this Lobby."), refused: ack.data.code === 'lobby.profileIncomplete' });
          return;
        }
        joined = true;
        setOnline(true);
        // Answers given while the connection was down; the server keeps the first and refuses late ones.
        for (const item of pending) deliver(item);
      });
    socket.on('disconnect', () => {
      joined = false;
      setOnline(false);
      // Only an answer is worth repeating after a reconnect; other commands can be tapped again.
      for (const item of [...pending]) if (item.event !== LOBBY_COMMANDS.answer) settle(item, { ok: false, code: 'lobby.notInLobby' });
    });
    socket.on('connect_error', () => {
      // `active`: Socket.IO keeps trying. Otherwise the server refused the session.
      if (!socket.active && as === 'guest') return setConnection({ status: 'gone', message: t("Couldn't join this Lobby."), refused: true });
      setOnline(false);
      // Without this a refused or unreachable server looks like an endless "joining".
      setConnection((current) => (current.status === 'joining' ? { status: 'joining', trouble: true } : current));
    });
    socket.on(LOBBY_EVENTS.state, (payload: unknown) => {
      const state = LobbyStateSchema.safeParse(payload);
      if (state.success) setConnection({ status: 'joined', state: state.data });
    });
    socket.on(LOBBY_EVENTS.reaction, (payload: unknown) => {
      const reaction = LobbyReactionSchema.safeParse(payload);
      if (!reaction.success) return;
      const key = ++reactionKey.current;
      setReactions((current) => [...current, { ...reaction.data, key }].slice(-MAX_FLOATING));
      const timer = setTimeout(() => {
        timers.delete(timer);
        setReactions((current) => current.filter((item) => item.key !== key));
      }, REACTION_MS);
      timers.add(timer);
    });
    socket.on(LOBBY_EVENTS.removed, (payload: unknown) => {
      const removed = LobbyRemovedSchema.safeParse(payload);
      if (!removed.success) return;
      setConnection({ status: 'gone', message: removed.data.reason === 'kicked' ? JOIN_ERRORS['lobby.kicked']! : t('This Lobby has closed.') });
    });
    // Every (re)connection joins again, so a dropped player continues where the game is (FR-33).
    socket.on('connect', join);
    if (socket.connected) join();
    return () => {
      socketRef.current = null;
      sendRef.current = null;
      for (const timer of timers) clearTimeout(timer);
      setReactions([]);
      socket.close();
    };
  }, [code, as]);

  const send = useCallback<Send>(async (event, payload) => sendRef.current?.(event, payload) ?? { ok: false, code: 'lobby.notInLobby' }, []);
  /** Connects again now (Socket.IO doesn't retry by itself when the server refuses the session). */
  const retry = useCallback(() => {
    setConnection({ status: 'joining' });
    socketRef.current?.disconnect().connect();
  }, []);
  return { connection, online, send, retry, reactions };
}

/** The receiving player has no account: no Friends, reports or records. */
export const isGuest = (state: LobbyState) => Boolean(state.players.find((player) => player.id === state.me)?.guest);

/** Milliseconds left until a server time, using the offset between server and device clocks. */
export function useCountdown(deadline: string, serverNow: string): number {
  const [offset] = useState(() => Date.parse(serverNow) - Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, Date.parse(deadline) - (now + offset));
}
