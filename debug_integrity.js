const axios = require('axios');

async function testIntegrity() {
  try {
    const res = await axios.get('http://localhost:5001/api/expenses/security/integrity');
    console.log('Integrity Data:', JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error('Error fetching integrity:', err.message);
  }
}

testIntegrity();
