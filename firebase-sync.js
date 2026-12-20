// Lightweight Firebase Auth + Cloud Firestore sync adapter (modular SDK via CDN).
// Activates automatically once window.FIREBASE_CONFIG in firebase-config.js is filled in.
(() => {
  const cfg = globalThis.FIREBASE_CONFIG || {};
  const enabled = Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
  let ready = null;
  let api = null;

  async function init() {
    if (!enabled) return null;
    if (ready) return ready;
    ready = (async () => {
      const [{ initializeApp }, authMod, fsMod] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js')
      ]);
      const fbApp = initializeApp(cfg);
      const auth = authMod.getAuth(fbApp);
      const db = fsMod.getFirestore(fbApp);
      api = { auth, db, authMod, fsMod };
      return api;
    })();
    return ready;
  }

  function profileRef(a, uid) {
    return a.fsMod.doc(a.db, 'users', uid);
  }

  function progressRef(a, uid) {
    return a.fsMod.doc(a.db, 'users', uid, 'progress', 'main');
  }

  function cleanProfile(data) {
    const out = {};
    for (const k of ['name', 'email', 'org', 'headline', 'avatar', 'theme', 'accent', 'links', 'created', 'updated']) {
      if (data && data[k] !== undefined) out[k] = data[k];
    }
    return out;
  }

  globalThis.PPCloud = {
    enabled,
    init,
    async onAuthChange(cb) {
      const a = await init();
      if (!a) return () => {};
      return a.authMod.onAuthStateChanged(a.auth, cb);
    },
    async signUp(name, email, password) {
      const a = await init();
      const cred = await a.authMod.createUserWithEmailAndPassword(a.auth, email, password);
      const profile = cleanProfile({ name, email, created: Date.now(), updated: Date.now() });
      await a.fsMod.setDoc(profileRef(a, cred.user.uid), profile, { merge: true });
      return { uid: cred.user.uid, profile };
    },
    async signIn(email, password) {
      const a = await init();
      const cred = await a.authMod.signInWithEmailAndPassword(a.auth, email, password);
      const profile = await this.loadProfile(cred.user.uid);
      return { uid: cred.user.uid, email: cred.user.email || email, profile };
    },
    async resetPassword(email) {
      const a = await init();
      await a.authMod.sendPasswordResetEmail(a.auth, email);
    },
    async signOut() {
      const a = await init();
      if (a) await a.authMod.signOut(a.auth);
    },
    async loadProfile(uid) {
      const a = await init();
      if (!a) return null;
      const snap = await a.fsMod.getDoc(profileRef(a, uid));
      return snap.exists() ? snap.data() : null;
    },
    async saveProfile(uid, patch) {
      const a = await init();
      if (!a) return;
      const data = cleanProfile({ ...patch, updated: Date.now() });
      await a.fsMod.setDoc(profileRef(a, uid), data, { merge: true });
    },
    async loadProgress(uid) {
      const a = await init();
      if (!a) return null;
      const snap = await a.fsMod.getDoc(progressRef(a, uid));
      return snap.exists() ? snap.data() : null;
    },
    async saveProgress(uid, data) {
      const a = await init();
      if (!a) return;
      const payload = {
        items: data && data.items && typeof data.items === 'object' && !Array.isArray(data.items) ? data.items : {},
        checks: data && data.checks && typeof data.checks === 'object' && !Array.isArray(data.checks) ? data.checks : {},
        day: Number.isInteger(data?.day) && data.day >= 0 && data.day < 90 ? data.day : 0,
        updated: Date.now()
      };
      await a.fsMod.setDoc(progressRef(a, uid), payload, { merge: true });
    },
    friendlyError(err) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') return 'An account with this email already exists. Try logging in.';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return 'Incorrect email or password. Please try again.';
      if (code === 'auth/user-not-found') return 'No account found for this email. Please sign up first.';
      if (code === 'auth/weak-password') return 'Password must be at least 6 characters.';
      if (code === 'auth/invalid-email') return 'Enter a valid email address.';
      if (code === 'auth/too-many-requests') return 'Too many attempts. Please wait a moment and try again.';
      if (code === 'auth/network-request-failed') return 'Network error. Check your internet connection and try again.';
      return err?.message || 'Authentication failed. Please try again.';
    }
  };
})();
