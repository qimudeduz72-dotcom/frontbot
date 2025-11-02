const amqp = require('amqplib');

async function test() {
  try {
    const conn = await amqp.connect(process.env.REBIT);
    console.log('Connected!');
    await conn.close();
  } catch (err) {
    console.error('Failed to connect:', err.message);
  }
}

test();
