// supabase/functions/verify-otp/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.9";
import Twilio from "https://esm.sh/twilio@4.19.0";

// Allowed origins for CORS
const ALLOWED_ORIGINS = [
  "https://hauseenavigator.lovable.app",
  "http://localhost:5173",
  "http://localhost:3000",
];

function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  
  // Check if origin is in allowed list or is a lovable.app subdomain
  const isAllowed = ALLOWED_ORIGINS.includes(origin) || 
    origin.endsWith(".lovable.app") ||
    origin.endsWith(".lovableproject.com");
  
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
  };
}

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MINUTES = 15;
const MAX_VERIFY_REQUESTS_PER_PHONE = 5;
const MAX_VERIFY_REQUESTS_PER_IP = 20;

function json(status: number, body: Record<string, unknown>, req: Request) {
  return new Response(JSON.stringify(body), { status, headers: getCorsHeaders(req) });
}

// Simple hash function for phone number (for privacy)
function hashPhone(phone: string): string {
  let hash = 0;
  for (let i = 0; i < phone.length; i++) {
    const char = phone.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `ph_${Math.abs(hash).toString(16)}`;
}

// Validate E.164 phone format
function isValidPhone(phone: string): boolean {
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
}

// Validate OTP code format (typically 4-8 digits)
function isValidCode(code: string): boolean {
  const codeRegex = /^\d{4,8}$/;
  return codeRegex.test(code);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  try {
    const { phone, code } = await req.json();
    
    // Validate phone input
    if (!phone || typeof phone !== "string") {
      return json(400, { error: "Missing or invalid 'phone'." }, req);
    }
    if (!code || typeof code !== "string") {
      return json(400, { error: "Missing or invalid 'code'." }, req);
    }

    // Validate phone format
    if (!isValidPhone(phone)) {
      return json(400, { error: "Invalid phone number format." }, req);
    }

    // Validate code format
    if (!isValidCode(code)) {
      return json(400, { error: "Invalid verification code format." }, req);
    }

    // Get client IP for rate limiting
    const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                     req.headers.get("cf-connecting-ip") || 
                     "unknown";

    // Initialize Supabase client with service role for rate limiting table access
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase configuration");
      return json(500, { error: "Server misconfigured." }, req);
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Hash phone for privacy
    const phoneHash = hashPhone(phone);
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000).toISOString();

    // Check rate limit by phone (stricter for verification to prevent brute force)
    const { count: phoneCount, error: phoneCountError } = await supabase
      .from("otp_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("phone_hash", phoneHash)
      .eq("request_type", "verify")
      .gte("created_at", windowStart);

    if (phoneCountError) {
      console.error("Rate limit check error:", phoneCountError);
      return json(500, { error: "Rate limit check failed." }, req);
    }

    if ((phoneCount ?? 0) >= MAX_VERIFY_REQUESTS_PER_PHONE) {
      console.warn(`Verify rate limit exceeded for phone hash: ${phoneHash}`);
      return json(429, { 
        error: `Too many verification attempts. Please wait ${RATE_LIMIT_WINDOW_MINUTES} minutes.` 
      }, req);
    }

    // Check rate limit by IP
    const { count: ipCount, error: ipCountError } = await supabase
      .from("otp_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("ip_address", clientIP)
      .eq("request_type", "verify")
      .gte("created_at", windowStart);

    if (ipCountError) {
      console.error("IP rate limit check error:", ipCountError);
      return json(500, { error: "Rate limit check failed." }, req);
    }

    if ((ipCount ?? 0) >= MAX_VERIFY_REQUESTS_PER_IP) {
      console.warn(`IP verify rate limit exceeded: ${clientIP}`);
      return json(429, { 
        error: `Too many verification attempts from your network. Please wait ${RATE_LIMIT_WINDOW_MINUTES} minutes.` 
      }, req);
    }

    // Record this request for rate limiting
    const { error: insertError } = await supabase
      .from("otp_rate_limits")
      .insert({
        phone_hash: phoneHash,
        ip_address: clientIP,
        request_type: "verify",
      });

    if (insertError) {
      console.error("Failed to record rate limit:", insertError);
      // Continue anyway - don't block user due to logging failure
    }

    // Get Twilio credentials
    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID") ?? "";
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN") ?? "";
    const serviceSid = Deno.env.get("TWILIO_VERIFY_SERVICE_SID") ?? "";

    if (!accountSid || !authToken || !serviceSid) {
      return json(500, {
        error: "Server misconfigured. Missing Twilio credentials.",
      }, req);
    }

    const client = Twilio(accountSid, authToken);

    console.log(`Verifying OTP for phone hash: ${phoneHash}, IP: ${clientIP}`);

    const check = await client.verify.v2
      .services(serviceSid)
      .verificationChecks.create({ to: phone, code });

    // Twilio returns status like: "approved", "pending", "canceled"
    const verified = check.status === "approved";

    console.log(`OTP verification result for phone hash ${phoneHash}: ${check.status}`);
    
    return json(200, { verified, status: check.status }, req);
  } catch (e) {
    console.error("verify-otp error:", e);
    return json(500, { error: "Verification failed. Please try again." }, req);
  }
});
