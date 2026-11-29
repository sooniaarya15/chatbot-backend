const BASE = process.env.BASE_URL || 'http://localhost:5000/api';

async function call(path, opts = {}) {
  const res = await fetch(BASE + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

(async () => {
  const email = `test${Date.now()}@example.com`;
  const ok = (label, cond) => console.log(cond ? '✅' : '❌', label);

  let r = await call('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name: 'Tester', email, password: 'secret123' }),
  });
  ok('signup returns 201 + token', r.status === 201 && !!r.data.token);
  const auth = { Authorization: `Bearer ${r.data.token}` };

  r = await call('/auth/login', { method: 'POST', body: JSON.stringify({ email, password: 'secret123' }) });
  ok('login works', r.status === 200);

  r = await call('/auth/login', { method: 'POST', body: JSON.stringify({ email, password: 'wrong' }) });
  ok('wrong password rejected (401)', r.status === 401);

  r = await call('/chat/messages', { method: 'POST', headers: auth, body: JSON.stringify({ content: 'Hello!' }) });
  ok('send message returns user + assistant message', r.status === 200 && r.data.conversation?.messages?.length === 2);
  const id = r.data.conversation?._id;

  r = await call('/chat/conversations', { headers: auth });
  ok('history lists the conversation', r.status === 200 && r.data.conversations.length >= 1);

  r = await call(`/chat/conversations/${id}`, { headers: auth });
  ok('open conversation', r.status === 200);

  r = await call('/chat/conversations');
  ok('no token is rejected (401)', r.status === 401);

  r = await call('/chat/messages', { method: 'POST', headers: auth, body: JSON.stringify({ content: '' }) });
  ok('empty message rejected (400)', r.status === 400);
})();