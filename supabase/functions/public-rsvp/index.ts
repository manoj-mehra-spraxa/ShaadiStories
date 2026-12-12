import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function response(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return response(405, { error: 'Method not allowed.' });

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ipSalt = Deno.env.get('RSVP_RATE_LIMIT_SALT') ?? serviceRoleKey;
  if (!supabaseUrl || !serviceRoleKey || !ipSalt) {
    return response(503, { error: 'RSVP service is not configured.' });
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return response(400, { error: 'Invalid JSON body.' });
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return response(400, { error: 'Expected an RSVP object.' });
  }
  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > 8192) return response(413, { error: 'RSVP request is too large.' });

  const invitationId = typeof payload.invitation_id === 'string' ? payload.invitation_id : '';
  const guestName = typeof payload.guest_name === 'string' ? payload.guest_name.trim() : '';
  const attendance = payload.attendance;
  const guests = Number(payload.guests);
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(invitationId)) {
    return response(400, { error: 'Invalid invitation.' });
  }
  if (!guestName || guestName.length > 120 || /[\u0000-\u001f\u007f]/.test(guestName)) {
    return response(400, { error: 'Please enter a valid name (1–120 characters).' });
  }
  if (!['yes', 'maybe', 'no'].includes(String(attendance))) {
    return response(400, { error: 'Please choose a valid attendance response.' });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 10) {
    return response(400, { error: 'Guest count must be between 1 and 10.' });
  }
  if (message.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(message)) {
    return response(400, { error: 'Please shorten or edit your message.' });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: invitation, error: invitationError } = await supabase
    .from('invitations')
    .select('id')
    .eq('id', invitationId)
    .eq('published', true)
    .maybeSingle();

  if (invitationError) return response(500, { error: 'Could not verify this invitation.' });
  if (!invitation) return response(404, { error: 'This invitation is unavailable.' });

  const clientIp = req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const ipHash = await sha256(ipSalt + ':' + clientIp);

  const { data: allowed, error: limitError } = await supabase.rpc('consume_rsvp_rate_limit', {
    p_ip_hash: ipHash,
    p_invitation_id: invitationId,
    p_limit: 5,
    p_window_seconds: 600,
  });
  if (limitError) return response(500, { error: 'Could not process your RSVP. Please try again.' });
  if (!allowed) return response(429, { error: 'Too many RSVP attempts. Please wait a few minutes and try again.' });

  const { error: insertError } = await supabase.from('rsvps').insert({
    invitation_id: invitationId,
    guest_name: guestName,
    attendance,
    guests,
    message,
  });
  if (insertError) return response(500, { error: 'Could not save your RSVP. Please try again.' });

  return response(201, { ok: true });
});
