import * as amqp from 'amqplib';

export async function waitForRabbitMQ(url: string, retries = 10, delayMs = 5000) {
  for (let i = 1; i <= retries; i++) {
    try {
      console.log(`🔌 Trying to connect to RabbitMQ (attempt ${i})...`);
      const conn = await amqp.connect(url);
      await conn.close();
      console.log(`✅ Connected to RabbitMQ on attempt ${i}`);
      return;
    } catch (err) {
      console.log(`⏳ RabbitMQ not ready (attempt ${i}/${retries}): ${err.message}`);
      await new Promise(res => setTimeout(res, delayMs));
    }
  }
  throw new Error('❌ RabbitMQ did not become ready in time');
}
