(async () => {
  try {
    const base = 'http://localhost:3001/api/auth';
    const headers = { 'Content-Type': 'application/json' };

    let res = await fetch(`${base}/register`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email: 'usuario1@test.com', password: 'Password123!', nombre: 'Usuario Test 1' }),
    });
    const text1 = await res.text();
    console.log('REGISTER', res.status, text1);

    res = await fetch(`${base}/login`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email: 'usuario1@test.com', password: 'Password123!' }),
    });
    const text2 = await res.text();
    console.log('LOGIN', res.status, text2);
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
