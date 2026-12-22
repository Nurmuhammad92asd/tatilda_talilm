import { createClient } from
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';

const SUPABASE_URL =
  'https://fdrlnyszjbzyqrskiqbr.supabase.co';

const SUPABASE_KEY =
  'sb_publishable_pp5j-3_C6tVOXnKnYdufmg_nc5phera';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

export async function guestLogin() {
  const { data, error } =
    await supabase.auth.getSession();

  if (error) throw error;

  if (data.session) {
    return data.session.user;
  }

  const result =
    await supabase.auth.signInAnonymously();

  if (result.error) throw result.error;

  return result.data.user;
}

export async function getClasses() {
  await guestLogin();

  const { data, error } = await supabase
    .from('school_classes')
    .select('id, grade')
    .eq('active', true)
    .order('grade')
    .order('id');

  if (error) throw error;

  return data;
}
