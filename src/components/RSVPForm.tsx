import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { Invitation, RSVP } from '../types';
import { saveRSVP, uid } from '../lib/data';

export default function RSVPForm({ invitation, onClose }: { invitation: Invitation; onClose: () => void }) {
  const [name, setName] = useState('');
  const [attendance, setAttendance] = useState<'yes' | 'maybe' | 'no'>('yes');
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    const guestName = name.trim();
    if (!guestName) {
      setError('Please enter your name.');
      return;
    }
    if (guestName.length > 120 || message.length > 1000) {
      setError('Please shorten your name or message and try again.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const row: RSVP = {
        id: uid(),
        invitation_id: invitation.id,
        guest_name: guestName,
        attendance,
        guests: Math.min(10, Math.max(1, Math.floor(guests) || 1)),
        message: message.trim(),
        created_at: new Date().toISOString(),
      };
      await saveRSVP(row);
      setDone(true);
    } catch {
      setError('Could not submit your RSVP. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <form className="modal-card" onSubmit={submit}>
      <button type="button" className="modal-close" onClick={onClose} aria-label="Close RSVP form">×</button>
      {done ? <div className="success-state">
        <CheckCircle2 size={44}/><h2>Thank you!</h2><p>Your response has been shared with the couple.</p>
        <button type="button" className="primary-btn" onClick={onClose}>Close</button>
      </div> : <>
        <p className="eyebrow">A LITTLE NOTE BACK</p><h2>Will you join us?</h2>
        <p className="muted">Please let {invitation.couple_one} & {invitation.couple_two} know.</p>
        <label>Your full name<input required autoComplete="name" maxLength={120} value={name} onChange={event => setName(event.target.value)} placeholder="Enter your name"/></label>
        <label>Will you attend?<select value={attendance} onChange={event => setAttendance(event.target.value as 'yes' | 'maybe' | 'no')}><option value="yes">Joyfully accepts</option><option value="maybe">Might attend</option><option value="no">Regretfully declines</option></select></label>
        <label>Number of guests<input type="number" min="1" max="10" step="1" required value={guests} onChange={event => setGuests(Math.min(10, Math.max(1, Number(event.target.value) || 1)))}/></label>
        <label>Message (optional)<textarea rows={3} maxLength={1000} value={message} onChange={event => setMessage(event.target.value)} placeholder="Send your wishes..."/></label>
        {error && <p className="error-text" role="alert">{error}</p>}
        <button className="primary-btn" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send RSVP'}</button>
      </>}
    </form>
  </div>;
}
