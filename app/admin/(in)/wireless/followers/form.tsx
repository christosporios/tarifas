'use client';
import { useActionState } from 'react';
import { addStreamer } from '../../../actions';

export function Add() {
  const [told, act, busy] = useActionState(addStreamer, null);
  return (
    <form className="form" action={act} style={{ marginTop: 32 }}>
      <h2>Νέος streamer</h2>
      <label>Κανάλι στο Twitch <input name="channel" required maxLength={200} placeholder="twitch.tv/…" autoComplete="off" /></label>
      <button className="go" disabled={busy}>Έγκριση</button>
      {told && <p className={told.error ? 'bad' : 'soft'} role="status">{told.error || told.ok}</p>}
    </form>
  );
}
