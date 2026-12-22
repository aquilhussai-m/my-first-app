import { firebaseConfig } from './config.js';

const $ = (id) => document.getElementById(id);
const say = (text) => { $('status').textContent = text; };

// सेटिंग अभी भरी नहीं गई तो साफ़ बता देना
if (firebaseConfig.apiKey.startsWith('YAHAN')) {
  say('पहले config.js में अपनी Firebase सेटिंग भरिए।');
} else {
  start().catch((error) => say('गड़बड़ी: ' + error.message));
}

async function start() {
  // Firebase की लाइब्रेरी Google के सर्वर से लाना
  const base = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const { initializeApp } = await import(base + 'firebase-app.js');
  const { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } =
    await import(base + 'firebase-auth.js');
  const { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, limitToLast, onSnapshot } =
    await import(base + 'firebase-firestore.js');

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const messages = collection(getFirestore(app), 'messages');
  let stopListening = null;

  $('login').onclick = () =>
    signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => say('लॉगिन नहीं हुआ: ' + e.code));
  $('logout').onclick = () => signOut(auth);

  // लॉगिन या लॉगआउट होने पर स्क्रीन बदलना
  onAuthStateChanged(auth, (user) => {
    if (stopListening) stopListening();
    stopListening = null;
    $('box').innerHTML = '';
    $('login').hidden = !!user;
    $('logout').hidden = !user;
    $('form').hidden = !user;
    say('');
    if (!user) return;

    // आखिरी 100 मैसेज दिखाना, और नए आते ही अपने-आप जोड़ना
    const latest = query(messages, orderBy('time'), limitToLast(100));
    stopListening = onSnapshot(latest, (snapshot) => {
      $('box').innerHTML = '';
      snapshot.forEach((doc) => {
        const message = doc.data();
        const div = document.createElement('div');
        div.className = message.uid === user.uid ? 'msg mine' : 'msg';
        const who = document.createElement('small');
        who.textContent = message.name;
        div.append(who, message.text);
        $('box').append(div);
      });
      $('box').scrollTop = $('box').scrollHeight;
    }, (e) => say('मैसेज नहीं खुले: ' + e.code));
  });

  // मैसेज भेजना
  $('form').onsubmit = (event) => {
    event.preventDefault();
    const text = $('text').value.trim();
    if (!text) return;
    const user = auth.currentUser;
    $('text').value = '';
    addDoc(messages, { uid: user.uid, name: user.displayName, text, time: serverTimestamp() })
      .catch((e) => { $('text').value = text; say('मैसेज नहीं गया: ' + e.code); });
  };
}
