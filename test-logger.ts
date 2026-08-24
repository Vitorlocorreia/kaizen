import { logger } from './src/lib/logger';

console.log('Testing logger sanitization...');

const sensitivePayload = {
  operation: 'test_operation',
  request_id: 'req_123',
  metadata: {
    authorization: 'Bearer secret_token',
    user_data: {
      email: 'test@example.com',
      cpf: '123.456.789-00',
      safe_data: 'hello world'
    },
    cron_secret: 'super_secret_cron'
  },
  error: new Error('Simulated exception')
};

logger.error(sensitivePayload);

console.log('Test completed.');
