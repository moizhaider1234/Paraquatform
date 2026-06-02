import { parse } from 'cookie';
import { supabase } from '../../../lib/supabase';

function isAuthed(req) {
  const cookies = parse(req.headers.cookie || '');
  return !!cookies.admin_token;
}

export default async function handler(req, res) {
  if (!isAuthed(req)) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'GET') return res.status(405).end();

  if (!supabase) {
    return res.status(500).json({ error: 'Supabase not configured' });
  }

  const { status, search, from, to, page = 1, limit = 25 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let query = supabase
    .from('leads')
    .select('*', { count: 'exact' })
    .order('submitted_at', { ascending: false })
    .range(offset, offset + parseInt(limit) - 1);

  if (status && status !== 'ALL') query = query.eq('status', status);
  if (from) query = query.gte('submitted_at', from);
  if (to) query = query.lte('submitted_at', to + 'T23:59:59');
  if (search) {
    query = query.or(
      `first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }

  const { data, error, count } = await query;

  if (error) return res.status(500).json({ error: error.message });

  return res.status(200).json({ leads: data, total: count, page: parseInt(page), limit: parseInt(limit) });
}
