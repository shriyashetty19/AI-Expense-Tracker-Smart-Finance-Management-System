const axios = require('axios');

async function testChat() {
  try {
    const response = await axios.post('http://localhost:5005/api/chat', {
      message: "Suggest me some stocks",
      month: "2026-04"
    });
    console.log('Status:', response.status);
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error:', error.response ? error.response.status : error.message);
    if (error.response) console.log(error.response.data);
  }
}

testChat();
