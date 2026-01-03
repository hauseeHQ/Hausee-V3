import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
  };
}

interface InvitationRequest {
  inviteeEmail: string;
  message?: string;
}

// HTML escape function to prevent XSS in email templates
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

const handler = async (req: Request): Promise<Response> => {
  const corsHeaders = getCorsHeaders(req);
  
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error("No authorization header provided");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client with user's auth
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    
    // Client for user operations (respects RLS)
    const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Client for admin operations (bypasses RLS)
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Get the current user
    const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !user) {
      console.error("Failed to get user:", userError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("User authenticated:", user.id);

    // Parse request body
    const { inviteeEmail, message }: InvitationRequest = await req.json();

    if (!inviteeEmail || !inviteeEmail.includes("@")) {
      console.error("Invalid email:", inviteeEmail);
      return new Response(
        JSON.stringify({ error: "Invalid email address" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if inviting self
    if (inviteeEmail.toLowerCase() === user.email?.toLowerCase()) {
      return new Response(
        JSON.stringify({ error: "You cannot invite yourself" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user's workspace (they must be owner)
    const { data: membership, error: membershipError } = await supabaseUser
      .from("workspace_members")
      .select("workspace_id, role")
      .eq("user_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (membershipError || !membership) {
      console.error("User is not a workspace owner:", membershipError);
      return new Response(
        JSON.stringify({ error: "You must be a workspace owner to invite co-buyers" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("User workspace:", membership.workspace_id);

    // Check for existing pending invitation to this email in this workspace
    const { data: existingInvitation } = await supabaseAdmin
      .from("cobuyer_invitations")
      .select("id, status")
      .eq("workspace_id", membership.workspace_id)
      .eq("invitee_email", inviteeEmail.toLowerCase())
      .eq("status", "pending")
      .maybeSingle();

    if (existingInvitation) {
      return new Response(
        JSON.stringify({ error: "An invitation is already pending for this email" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if invitee is already a workspace member
    const { data: existingMember } = await supabaseAdmin
      .from("user_profiles")
      .select("user_id")
      .eq("email", inviteeEmail.toLowerCase())
      .maybeSingle();

    if (existingMember) {
      const { data: isMember } = await supabaseAdmin
        .from("workspace_members")
        .select("id")
        .eq("workspace_id", membership.workspace_id)
        .eq("user_id", existingMember.user_id)
        .maybeSingle();

      if (isMember) {
        return new Response(
          JSON.stringify({ error: "This person is already a member of your workspace" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Get inviter's profile for personalization
    const { data: inviterProfile } = await supabaseAdmin
      .from("user_profiles")
      .select("first_name, last_name, email")
      .eq("user_id", user.id)
      .maybeSingle();

    const inviterName = inviterProfile?.first_name && inviterProfile?.last_name
      ? `${inviterProfile.first_name} ${inviterProfile.last_name}`
      : inviterProfile?.first_name || user.email?.split("@")[0] || "Someone";

    // Create invitation record using admin client to bypass RLS for insert
    const { data: invitation, error: insertError } = await supabaseAdmin
      .from("cobuyer_invitations")
      .insert({
        workspace_id: membership.workspace_id,
        inviter_user_id: user.id,
        inviter_name: inviterName,
        inviter_email: user.email,
        invitee_email: inviteeEmail.toLowerCase(),
        message: message || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Failed to create invitation:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to create invitation" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Invitation created:", invitation.id);

    // Generate invitation link
    const appUrl = Deno.env.get("APP_URL") || "https://hauseenavigator.lovable.app";
    const invitationLink = `${appUrl}/invitation/accept?token=${invitation.invitation_token}`;

    // Send email via Brevo
    const brevoApiKey = Deno.env.get("BREVO_API_KEY");
    if (!brevoApiKey) {
      console.error("BREVO_API_KEY not configured");
      // Still return success since invitation was created
      return new Response(
        JSON.stringify({ 
          success: true, 
          invitation: { id: invitation.id, expires_at: invitation.expires_at },
          warning: "Email service not configured" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Escape user-controlled data to prevent XSS
    const safeInviterName = escapeHtml(inviterName);
    const safeMessage = message ? escapeHtml(message) : '';

    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>You're Invited!</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 0 40px; text-align: center;">
              <img src="${appUrl}/hausee-logo.png" alt="Hausee" style="height: 40px; width: auto;" />
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 32px 40px 40px 40px;">
              <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 700; color: #18181b; text-align: center;">
                You're Invited! 🏡
              </h1>
              
              <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #52525b; text-align: center;">
                <strong style="color: #18181b;">${safeInviterName}</strong> has invited you to be their co-buyer on Hausee.
              </p>
              
              ${safeMessage ? `
              <div style="margin: 0 0 24px 0; padding: 16px; background-color: #f4f4f5; border-radius: 12px;">
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 600; color: #71717a; text-transform: uppercase; letter-spacing: 0.5px;">
                  Personal message:
                </p>
                <p style="margin: 0; font-size: 14px; line-height: 1.5; color: #18181b; font-style: italic;">
                  "${safeMessage}"
                </p>
              </div>
              ` : ''}
              
              <div style="margin: 0 0 24px 0; padding: 20px; background-color: #f0fdf4; border-radius: 12px; border: 1px solid #bbf7d0;">
                <p style="margin: 0 0 12px 0; font-size: 14px; font-weight: 600; color: #166534;">
                  As a co-buyer, you'll be able to:
                </p>
                <ul style="margin: 0; padding: 0 0 0 20px; font-size: 14px; line-height: 1.8; color: #15803d;">
                  <li>View and edit all saved homes</li>
                  <li>Collaborate on evaluations and inspections</li>
                  <li>Track your home buying journey together</li>
                </ul>
              </div>
              
              <!-- CTA Button -->
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td style="text-align: center;">
                    <a href="${invitationLink}" style="display: inline-block; padding: 16px 32px; background-color: #18181b; color: #ffffff; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 12px;">
                      Accept Invitation
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 24px 0 0 0; font-size: 13px; color: #a1a1aa; text-align: center;">
                This invitation expires in 48 hours.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; border-top: 1px solid #e4e4e7; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #a1a1aa;">
                If you didn't expect this invitation, you can safely ignore this email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const emailResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": brevoApiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Hausee", email: "noreply@hausee.ca" },
        to: [{ email: inviteeEmail }],
        subject: `${safeInviterName} invited you to be their co-buyer on Hausee`,
        htmlContent: emailHtml,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error("Brevo API error:", emailResponse.status, errorText);
      // Still return success since invitation was created
      return new Response(
        JSON.stringify({ 
          success: true, 
          invitation: { id: invitation.id, expires_at: invitation.expires_at },
          warning: "Failed to send email notification" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const emailResult = await emailResponse.json();
    console.log("Email sent successfully:", emailResult);

    return new Response(
      JSON.stringify({ 
        success: true, 
        invitation: { 
          id: invitation.id, 
          expires_at: invitation.expires_at,
          invitee_email: invitation.invitee_email
        }
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error in send-cobuyer-invitation:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
