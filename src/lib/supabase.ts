import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://qqkwudgbvsxvhawvefci.supabase.co'
const SUPABASE_KEY = 'sb_publishable_4mJ-4RlYHr8xeDBrvnjvnw_oEGmRrfT'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
