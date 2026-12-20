// Reusable Supabase v2 client & data-sync adapter for PrepPath (static HTML/JS).
// Uses ONLY the public Supabase URL and publishable key (never service_role or DB passwords).
// Security is enforced server-side via PostgreSQL Row Level Security (see supabase/schema.sql).
(() => {
  const SUPABASE_URL = 'https://tctoxltpzmliduvwklpm.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Lptmc_pkKpCu-a5M4L-Ckw_BF7SHx1M';
  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/+esm';

  let _initPromise = null;
  let _client = null;

  function isConfigured() {
    return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
  }

  async function init() {
    if (!isConfigured()) return null;
    if (_client) return _client;
    if (_initPromise) return _initPromise;
    _initPromise = (async () => {
      const { createClient } = await import(SDK_URL);
      _client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storage: globalThis.localStorage,
          storageKey: 'preppath_sb_auth'
        }
      });
      return _client;
    })();
    try {
      return await _initPromise;
    } catch (err) {
      _initPromise = null;
      throw err;
    }
  }

  function assertConfirmed(error) {
    if (error) throw error;
  }

  function splitItem(itemObj) {
    const x = itemObj && typeof itemObj === 'object' ? itemObj : {};
    const drafts = {};
    for (const [k, v] of Object.entries(x)) {
      if (k.startsWith('draft') && typeof v === 'string') drafts[k] = v;
    }
    return {
      status: [0, 1, 2].includes(Number(x.s)) ? Number(x.s) : 0,
      is_weak: Boolean(x.weak),
      time_complexity: typeof x.time === 'string' ? x.time : '',
      mistake_note: typeof x.note === 'string' ? x.note : '',
      review_at: Number.isFinite(x.review) ? Math.trunc(x.review) : null,
      review_round: Number.isInteger(x.round) && x.round >= 0 ? Math.min(10, x.round) : 0,
      drafts
    };
  }

  function mergeQuestionRow(row) {
    const obj = { s: [0, 1, 2].includes(row.status) ? row.status : 0 };
    if (row.is_weak) obj.weak = true;
    if (row.time_complexity) obj.time = row.time_complexity;
    if (row.mistake_note) obj.note = row.mistake_note;
    if (Number.isFinite(row.review_at)) obj.review = Number(row.review_at);
    if (Number.isInteger(row.review_round) && row.review_round > 0) obj.round = row.review_round;
    if (row.drafts && typeof row.drafts === 'object') {
      for (const [k, v] of Object.entries(row.drafts)) {
        if (k.startsWith('draft') && typeof v === 'string') obj[k] = v;
      }
    }
    return obj;
  }

  function categoryForQuestion(qIdx) {
    const q = globalThis.Q?.[qIdx];
    return q && q.t === 19 ? 'sql' : 'dsa';
  }

  function friendlyError(err) {
    const msg = String(err?.message || err || '');
    const lower = msg.toLowerCase();
    if (lower.includes('invalid login credentials')) return 'Incorrect email or password. Please try again.';
    if (lower.includes('user already registered') || lower.includes('already exists')) return 'An account with this email already exists. Try logging in.';
    if (lower.includes('email not confirmed')) return 'Please verify your email address before logging in. Check your inbox (or resend verification below).';
    if (lower.includes('signups not allowed') || lower.includes('signup is disabled')) return 'Student registration is currently disabled in Supabase Auth settings.';
    if (lower.includes('rate limit') || lower.includes('too many requests')) return 'Too many attempts. Please wait a moment and try again.';
    if (lower.includes('network') || lower.includes('fetch')) return 'Network error. Check your internet connection and retry.';
    if (lower.includes('password should be at least')) return 'Password must be at least 6 characters.';
    if (lower.includes('relation') && lower.includes('does not exist')) return 'Database tables are not set up yet. Run supabase/multi_user_migration.sql in the Supabase SQL Editor.';
    if (lower.includes('row-level security') || lower.includes('permission denied')) return 'Access denied by database security policy.';
    return msg || 'Could not reach Supabase. Please try again.';
  }

  globalThis.PPSupabase = {
    url: SUPABASE_URL,
    enabled: isConfigured(),
    init,
    friendlyError,

    async getSession() {
      const sb = await init();
      const { data, error } = await sb.auth.getSession();
      assertConfirmed(error);
      return data?.session || null;
    },

    async onAuthStateChange(cb) {
      const sb = await init();
      return sb.auth.onAuthStateChange((event, session) => cb(event, session));
    },

    async signUp(name, email, password) {
      const sb = await init();
      const redirectTo = globalThis.location?.origin ? globalThis.location.origin + globalThis.location.pathname : undefined;
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: {
          data: { name: String(name || '').trim().slice(0, 120) },
          ...(redirectTo ? { emailRedirectTo: redirectTo } : {})
        }
      });
      assertConfirmed(error);
      return data;
    },

    async resendVerification(email) {
      const sb = await init();
      const redirectTo = globalThis.location?.origin ? globalThis.location.origin + globalThis.location.pathname : undefined;
      const { error } = await sb.auth.resend({
        type: 'signup',
        email,
        options: redirectTo ? { emailRedirectTo: redirectTo } : undefined
      });
      assertConfirmed(error);
    },

    async signIn(email, password) {
      const sb = await init();
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      assertConfirmed(error);
      return data;
    },

    async signOut() {
      const sb = await init();
      const { error } = await sb.auth.signOut();
      assertConfirmed(error);
    },

    async resetPassword(email) {
      const sb = await init();
      const redirectTo = globalThis.location?.origin ? globalThis.location.origin + globalThis.location.pathname : undefined;
      const { error } = await sb.auth.resetPasswordForEmail(email, redirectTo ? { redirectTo } : undefined);
      assertConfirmed(error);
    },

    async updatePassword(newPassword) {
      const sb = await init();
      const { data, error } = await sb.auth.updateUser({ password: newPassword });
      assertConfirmed(error);
      return data;
    },

    async loadProfile(userId, fallbackEmail) {
      const sb = await init();
      const { data, error } = await sb
        .from('profiles')
        .select('user_id, email, name, org, headline, avatar, theme, accent, links, daily_goal_minutes, streak_count, last_active_date, created_at, updated_at')
        .eq('user_id', userId)
        .maybeSingle();
      assertConfirmed(error);
      if (data) {
        return {
          uid: data.user_id,
          email: data.email || fallbackEmail || '',
          name: data.name || 'User',
          org: data.org || '',
          headline: data.headline || '',
          avatar: data.avatar || '',
          theme: data.theme || 'light',
          accent: data.accent || 'emerald',
          links: data.links && typeof data.links === 'object' ? data.links : {},
          dailyGoalMinutes: data.daily_goal_minutes ?? 90,
          streakCount: data.streak_count ?? 0,
          lastActiveDate: data.last_active_date || null,
          created: data.created_at ? Date.parse(data.created_at) : Date.now(),
          updated: data.updated_at ? Date.parse(data.updated_at) : Date.now()
        };
      }
      return null;
    },

    async saveProfile(userId, email, patch) {
      const sb = await init();
      const row = { user_id: userId, email: String(email || '').trim().toLowerCase() };
      if (patch.name !== undefined) row.name = String(patch.name || 'User').slice(0, 120);
      if (patch.org !== undefined) row.org = String(patch.org || '').slice(0, 160);
      if (patch.headline !== undefined) row.headline = String(patch.headline || '').slice(0, 240);
      if (patch.avatar !== undefined) row.avatar = String(patch.avatar || '');
      if (['light', 'dark', 'system'].includes(patch.theme)) row.theme = patch.theme;
      if (['emerald', 'ocean', 'violet', 'amber', 'rose'].includes(patch.accent)) row.accent = patch.accent;
      if (patch.links && typeof patch.links === 'object') row.links = patch.links;
      if (Number.isInteger(patch.dailyGoalMinutes)) row.daily_goal_minutes = Math.max(0, Math.min(1440, patch.dailyGoalMinutes));
      if (Number.isInteger(patch.streakCount)) row.streak_count = Math.max(0, patch.streakCount);
      if (patch.lastActiveDate !== undefined) row.last_active_date = patch.lastActiveDate;
      const { data, error } = await sb.from('profiles').upsert(row, { onConflict: 'user_id' }).select().single();
      assertConfirmed(error);
      return data;
    },

    async loadAllProgress(userId) {
      const sb = await init();
      const [stateRes, itemsRes, checksRes] = await Promise.all([
        sb.from('user_state').select('current_day, extra_data, updated_at').eq('user_id', userId).maybeSingle(),
        sb.from('question_progress').select('question_id, status, is_weak, time_complexity, mistake_note, review_at, review_round, drafts').eq('user_id', userId),
        sb.from('daily_checks').select('day_index, question_id, is_completed').eq('user_id', userId)
      ]);
      assertConfirmed(stateRes.error);
      assertConfirmed(itemsRes.error);
      assertConfirmed(checksRes.error);

      const items = {};
      for (const row of itemsRes.data || []) {
        items[row.question_id] = mergeQuestionRow(row);
      }
      const checks = {};
      for (const row of checksRes.data || []) {
        checks[`${row.day_index}-${row.question_id}`] = Boolean(row.is_completed);
      }
      const day = Number.isInteger(stateRes.data?.current_day) ? stateRes.data.current_day : 0;
      const hasCloudData = Boolean(stateRes.data || (itemsRes.data && itemsRes.data.length) || (checksRes.data && checksRes.data.length));
      return { day, items, checks, hasCloudData };
    },

    async saveStateDay(userId, day) {
      const sb = await init();
      const safeDay = Number.isInteger(day) && day >= 0 && day < 90 ? day : 0;
      const { error } = await sb.from('user_state').upsert({ user_id: userId, current_day: safeDay }, { onConflict: 'user_id' });
      assertConfirmed(error);
      return true;
    },

    async saveQuestionItem(userId, qIdx, itemObj) {
      const sb = await init();
      const parts = splitItem(itemObj);
      const row = {
        user_id: userId,
        question_id: Number(qIdx),
        category: categoryForQuestion(Number(qIdx)),
        ...parts
      };
      const { error } = await sb.from('question_progress').upsert(row, { onConflict: 'user_id,question_id' });
      assertConfirmed(error);
      return true;
    },

    async saveDailyCheck(userId, dayIdx, qIdx, isCompleted) {
      const sb = await init();
      const row = {
        user_id: userId,
        day_index: Number(dayIdx),
        question_id: Number(qIdx),
        is_completed: Boolean(isCompleted),
        completed_at: isCompleted ? new Date().toISOString() : null
      };
      const { error } = await sb.from('daily_checks').upsert(row, { onConflict: 'user_id,day_index,question_id' });
      assertConfirmed(error);
      return true;
    },

    async saveFullSnapshot(userId, db) {
      const sb = await init();
      const safeDay = Number.isInteger(db?.day) && db.day >= 0 && db.day < 90 ? db.day : 0;
      const stateP = this.saveStateDay(userId, safeDay);

      const itemRows = [];
      for (const [qKey, val] of Object.entries(db?.items || {})) {
        const qIdx = Number(qKey);
        if (!Number.isInteger(qIdx) || qIdx < 0 || !val || typeof val !== 'object') continue;
        itemRows.push({ user_id: userId, question_id: qIdx, category: categoryForQuestion(qIdx), ...splitItem(val) });
      }
      const checkRows = [];
      for (const [cKey, val] of Object.entries(db?.checks || {})) {
        const parts = String(cKey).split('-');
        if (parts.length !== 2) continue;
        const dIdx = Number(parts[0]), qIdx = Number(parts[1]);
        if (!Number.isInteger(dIdx) || !Number.isInteger(qIdx) || dIdx < 0 || dIdx >= 90 || qIdx < 0) continue;
        checkRows.push({ user_id: userId, day_index: dIdx, question_id: qIdx, is_completed: Boolean(val), completed_at: val ? new Date().toISOString() : null });
      }

      await stateP;
      if (itemRows.length) {
        const { error } = await sb.from('question_progress').upsert(itemRows, { onConflict: 'user_id,question_id' });
        assertConfirmed(error);
      }
      if (checkRows.length) {
        const { error } = await sb.from('daily_checks').upsert(checkRows, { onConflict: 'user_id,day_index,question_id' });
        assertConfirmed(error);
      }
      return { itemsCount: itemRows.length, checksCount: checkRows.length };
    },

    async deleteAllProgress(userId) {
      const sb = await init();
      const [cRes, qRes, sRes] = await Promise.all([
        sb.from('daily_checks').delete().eq('user_id', userId),
        sb.from('question_progress').delete().eq('user_id', userId),
        sb.from('user_state').upsert({ user_id: userId, current_day: 0 }, { onConflict: 'user_id' })
      ]);
      assertConfirmed(cRes.error);
      assertConfirmed(qRes.error);
      assertConfirmed(sRes.error);
      return true;
    },

    // Safe one-way migration: NEVER lets empty local data overwrite existing cloud data.
    async migrateLocalIfNeeded(userId, email, localProfile, localDb, cloudData) {
      let migratedProfile = false;
      let migratedProgress = false;

      if (!cloudData.profile) {
        const prof = localProfile && typeof localProfile === 'object' ? localProfile : {};
        await this.saveProfile(userId, email, {
          name: prof.name || String(email || '').split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'User',
          org: prof.org || '',
          headline: prof.headline || '',
          avatar: prof.avatar || '',
          theme: prof.theme || 'light',
          accent: prof.accent || 'emerald',
          links: prof.links || {}
        });
        migratedProfile = true;
      }

      const localItems = localDb?.items && typeof localDb.items === 'object' ? Object.keys(localDb.items) : [];
      const localChecks = localDb?.checks && typeof localDb.checks === 'object' ? Object.keys(localDb.checks) : [];
      const hasLocalMeaningful = localItems.some(k => {
        const x = localDb.items[k];
        return x && (x.s > 0 || x.weak || x.note || x.time || Object.keys(x).some(f => f.startsWith('draft')));
      }) || localChecks.some(k => localDb.checks[k]);

      if (!cloudData.progress.hasCloudData && hasLocalMeaningful) {
        await this.saveFullSnapshot(userId, localDb);
        migratedProgress = true;
      }

      return { migratedProfile, migratedProgress };
    }
  };
})();
