import { supabase } from './supabaseClient';

export interface CoBuyerInvitation {
  id: string;
  workspace_id: string;
  inviter_user_id: string;
  inviter_name: string | null;
  inviter_email: string | null;
  invitee_email: string;
  message: string | null;
  invitation_token: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
  expires_at: string;
  accepted_by: string | null;
  accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoBuyer {
  id: string;
  user_id: string;
  workspace_id: string;
  role: string;
  joined_at: string;
  profile?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface ServiceResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

export const cobuyerService = {
  /**
   * Send a co-buyer invitation via edge function
   */
  async sendInvitation(email: string, message?: string): Promise<ServiceResult<{ invitation: { id: string; expires_at: string; invitee_email: string } }>> {
    try {
      const { data, error } = await supabase.functions.invoke('send-cobuyer-invitation', {
        body: { inviteeEmail: email, message },
      });

      if (error) {
        console.error('Edge function error:', error);
        return { success: false, error: error.message || 'Failed to send invitation' };
      }

      if (data?.error) {
        return { success: false, error: data.error };
      }

      return { success: true, data: { invitation: data.invitation } };
    } catch (err) {
      console.error('Send invitation error:', err);
      return { success: false, error: 'Failed to send invitation' };
    }
  },

  /**
   * Get the current user's pending sent invitation
   */
  async getMyPendingInvitation(): Promise<ServiceResult<CoBuyerInvitation | null>> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { data, error } = await supabase
        .from('cobuyer_invitations')
        .select('*')
        .eq('inviter_user_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Get pending invitation error:', error);
        return { success: false, error: error.message };
      }

      return { success: true, data: data as CoBuyerInvitation | null };
    } catch (err) {
      console.error('Get pending invitation error:', err);
      return { success: false, error: 'Failed to fetch invitation' };
    }
  },

  /**
   * Get the current user's co-buyer in their workspace
   */
  async getMyCoBuyer(): Promise<ServiceResult<CoBuyer | null>> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Get user's workspace
      const { data: membership, error: membershipError } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (membershipError || !membership) {
        return { success: true, data: null };
      }

      // Get other members in the workspace (co-buyers)
      const { data: members, error: membersError } = await supabase
        .from('workspace_members')
        .select('id, user_id, workspace_id, role, joined_at')
        .eq('workspace_id', membership.workspace_id)
        .neq('user_id', user.id);

      if (membersError) {
        console.error('Get co-buyer error:', membersError);
        return { success: false, error: membersError.message };
      }

      if (!members || members.length === 0) {
        return { success: true, data: null };
      }

      // Get the first co-buyer's profile
      const coBuyerMember = members[0];
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('first_name, last_name, email')
        .eq('user_id', coBuyerMember.user_id)
        .maybeSingle();

      return {
        success: true,
        data: {
          ...coBuyerMember,
          profile: profile || undefined,
        } as CoBuyer,
      };
    } catch (err) {
      console.error('Get co-buyer error:', err);
      return { success: false, error: 'Failed to fetch co-buyer' };
    }
  },

  /**
   * Cancel a pending invitation
   */
  async cancelInvitation(invitationId: string): Promise<ServiceResult> {
    try {
      const { error } = await supabase
        .from('cobuyer_invitations')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', invitationId)
        .eq('status', 'pending');

      if (error) {
        console.error('Cancel invitation error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (err) {
      console.error('Cancel invitation error:', err);
      return { success: false, error: 'Failed to cancel invitation' };
    }
  },

  /**
   * Resend an invitation by creating a new one
   */
  async resendInvitation(invitationId: string): Promise<ServiceResult<{ invitation: { id: string; expires_at: string; invitee_email: string } }>> {
    try {
      // Get the existing invitation
      const { data: existingInvitation, error: fetchError } = await supabase
        .from('cobuyer_invitations')
        .select('*')
        .eq('id', invitationId)
        .single();

      if (fetchError || !existingInvitation) {
        return { success: false, error: 'Invitation not found' };
      }

      // Cancel the old invitation
      await supabase
        .from('cobuyer_invitations')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', invitationId);

      // Send a new invitation
      return await this.sendInvitation(
        existingInvitation.invitee_email,
        existingInvitation.message
      );
    } catch (err) {
      console.error('Resend invitation error:', err);
      return { success: false, error: 'Failed to resend invitation' };
    }
  },

  /**
   * Validate an invitation token
   */
  async validateToken(token: string): Promise<ServiceResult<CoBuyerInvitation>> {
    try {
      const { data, error } = await supabase
        .from('cobuyer_invitations')
        .select('*')
        .eq('invitation_token', token)
        .maybeSingle();

      if (error) {
        console.error('Validate token error:', error);
        return { success: false, error: error.message };
      }

      if (!data) {
        return { success: false, error: 'Invitation not found' };
      }

      // Check if expired
      if (new Date(data.expires_at) < new Date()) {
        return { success: false, error: 'Invitation has expired' };
      }

      // Check if already used
      if (data.status !== 'pending') {
        return { success: false, error: `Invitation has already been ${data.status}` };
      }

      return { success: true, data: data as CoBuyerInvitation };
    } catch (err) {
      console.error('Validate token error:', err);
      return { success: false, error: 'Failed to validate invitation' };
    }
  },

  /**
   * Accept an invitation
   */
  async acceptInvitation(token: string): Promise<ServiceResult<{ workspaceId: string }>> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Validate the token first
      const validationResult = await this.validateToken(token);
      if (!validationResult.success || !validationResult.data) {
        return { success: false, error: validationResult.error || 'Invalid invitation' };
      }

      const invitation = validationResult.data;

      // Check if user's email matches the invitation
      if (user.email?.toLowerCase() !== invitation.invitee_email.toLowerCase()) {
        return { success: false, error: 'This invitation was sent to a different email address' };
      }

      // Check if user is already in a workspace
      const { data: existingMembership } = await supabase
        .from('workspace_members')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingMembership) {
        return { success: false, error: 'You are already a member of a workspace. Leave your current workspace first.' };
      }

      // Add user to the workspace as a member (co-buyer)
      const { error: joinError } = await supabase
        .from('workspace_members')
        .insert({
          workspace_id: invitation.workspace_id,
          user_id: user.id,
          role: 'member',
        });

      if (joinError) {
        console.error('Join workspace error:', joinError);
        return { success: false, error: 'Failed to join workspace' };
      }

      // Update the invitation status
      const { error: updateError } = await supabase
        .from('cobuyer_invitations')
        .update({
          status: 'accepted',
          accepted_by: user.id,
          accepted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', invitation.id);

      if (updateError) {
        console.error('Update invitation error:', updateError);
        // Don't return error since user was already added to workspace
      }

      return { success: true, data: { workspaceId: invitation.workspace_id } };
    } catch (err) {
      console.error('Accept invitation error:', err);
      return { success: false, error: 'Failed to accept invitation' };
    }
  },

  /**
   * Decline an invitation
   */
  async declineInvitation(token: string): Promise<ServiceResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Validate the token first
      const validationResult = await this.validateToken(token);
      if (!validationResult.success || !validationResult.data) {
        return { success: false, error: validationResult.error || 'Invalid invitation' };
      }

      const invitation = validationResult.data;

      // Check if user's email matches the invitation
      if (user.email?.toLowerCase() !== invitation.invitee_email.toLowerCase()) {
        return { success: false, error: 'This invitation was sent to a different email address' };
      }

      // Update the invitation status
      const { error } = await supabase
        .from('cobuyer_invitations')
        .update({
          status: 'declined',
          updated_at: new Date().toISOString(),
        })
        .eq('id', invitation.id);

      if (error) {
        console.error('Decline invitation error:', error);
        return { success: false, error: 'Failed to decline invitation' };
      }

      return { success: true };
    } catch (err) {
      console.error('Decline invitation error:', err);
      return { success: false, error: 'Failed to decline invitation' };
    }
  },

  /**
   * Remove a co-buyer from the workspace
   */
  async removeCoBuyer(memberId: string): Promise<ServiceResult> {
    try {
      const { error } = await supabase
        .from('workspace_members')
        .delete()
        .eq('id', memberId);

      if (error) {
        console.error('Remove co-buyer error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (err) {
      console.error('Remove co-buyer error:', err);
      return { success: false, error: 'Failed to remove co-buyer' };
    }
  },

  /**
   * Calculate time remaining for an invitation
   */
  getTimeRemaining(expiresAt: string): string {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diffMs = expires.getTime() - now.getTime();

    if (diffMs <= 0) {
      return 'Expired';
    }

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours} hour${hours !== 1 ? 's' : ''}`;
    }
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  },
};
