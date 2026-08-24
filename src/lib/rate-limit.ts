import { createAdminClient } from '@/lib/supabase/admin';

export type RateLimitAction = 
  | 'public_booking_create'
  | 'booking_token_lookup'
  | 'invite_redeem'
  | 'login_attempt';

export async function checkRateLimit(
  key: string,
  action: RateLimitAction,
  maxHits: number = 5,
  windowSeconds: number = 60
): Promise<boolean> {
  const supabase = createAdminClient();
  
  const { data, error } = await supabase.rpc('check_rate_limit', {
    p_key: key,
    p_action: action,
    p_max_hits: maxHits,
    p_window_seconds: windowSeconds
  });
  
  if (error) {
    console.error('[RateLimit] Error checking rate limit:', error);
    // Fail closed to prevent abuse.
    return false;
  }
  
  return data as boolean;
}
