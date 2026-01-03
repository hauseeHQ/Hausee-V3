-- Create a table to track OTP rate limiting
CREATE TABLE IF NOT EXISTS public.otp_rate_limits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_hash text NOT NULL, -- Store hashed phone number for privacy
    ip_address text,
    request_type text NOT NULL, -- 'send' or 'verify'
    created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_otp_rate_limits_phone_hash ON public.otp_rate_limits(phone_hash, request_type, created_at);
CREATE INDEX IF NOT EXISTS idx_otp_rate_limits_ip ON public.otp_rate_limits(ip_address, request_type, created_at);

-- Enable RLS but allow service role access only
ALTER TABLE public.otp_rate_limits ENABLE ROW LEVEL SECURITY;

-- Only service role can access this table (no public access)
-- No policies created = no access via anon key

-- Create cleanup function to remove old rate limit records (older than 1 hour)
CREATE OR REPLACE FUNCTION public.cleanup_otp_rate_limits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    DELETE FROM public.otp_rate_limits
    WHERE created_at < NOW() - INTERVAL '1 hour';
END;
$$;