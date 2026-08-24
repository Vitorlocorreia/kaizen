export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface LogPayload {
  operation: string;
  request_id?: string;
  organization_id?: string;
  branch_id?: string;
  user_id?: string;
  duration_ms?: number;
  result?: 'success' | 'failure' | 'error';
  metadata?: Record<string, any>;
  error?: any;
}

const SENSITIVE_KEYS = [
  'authorization', 'cookie', 'set-cookie', 'token', 'access_token', 'refresh_token',
  'password', 'cron_secret', 'secret', 'email', 'phone', 'cpf', 'ssn', 'credit_card',
  'account_number', 'routing_number'
];

function sanitize(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitize);

  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    const isSensitive = SENSITIVE_KEYS.some(sensitiveKey => lowerKey.includes(sensitiveKey));
    
    if (isSensitive) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = typeof value === 'object' ? sanitize(value) : value;
    }
  }
  return sanitized;
}

export const logger = {
  log(level: LogLevel, payload: LogPayload) {
    const environment = process.env.NODE_ENV || 'development';
    
    const structuredLog = {
      timestamp: new Date().toISOString(),
      level,
      environment,
      request_id: payload.request_id || 'unknown',
      operation: payload.operation,
      organization_id: payload.organization_id,
      branch_id: payload.branch_id,
      user_id: payload.user_id,
      duration_ms: payload.duration_ms,
      result: payload.result,
      metadata: sanitize(payload.metadata),
    };

    if (payload.error) {
      // In a real Sentry setup, we would captureException here:
      // Sentry.captureException(payload.error, { extra: structuredLog });
      Object.assign(structuredLog, {
        error_name: payload.error?.name,
        error_message: payload.error?.message,
        error_stack: payload.error?.stack,
      });
    }

    const logString = JSON.stringify(structuredLog);
    
    switch (level) {
      case 'info':
        console.info(logString);
        break;
      case 'warn':
        console.warn(logString);
        break;
      case 'error':
        console.error(logString);
        break;
      case 'debug':
        console.debug(logString);
        break;
    }
  },

  info(payload: LogPayload) { this.log('info', payload); },
  warn(payload: LogPayload) { this.log('warn', payload); },
  error(payload: LogPayload) { this.log('error', payload); },
  debug(payload: LogPayload) { this.log('debug', payload); }
};
