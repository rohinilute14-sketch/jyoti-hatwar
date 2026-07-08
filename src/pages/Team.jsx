import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserPlus, Mail, Shield, Edit2, Trash2, Eye, EyeOff } from "lucide-react";

export default function Team() {
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteData, setInviteData] = useState({
    user_email: "",
    user_name: "",
    role: "editor",
    password: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    if (currentUser.organization_id) {
      const orgs = await base44.entities.Organization.filter({ id: currentUser.organization_id });
      if (orgs.length > 0) setOrganization(orgs[0]);
    }
  };

  const { data: teamMembers = [], isLoading } = useQuery({
    queryKey: ['teamMembers', organization?.id],
    queryFn: () => organization ? base44.entities.TeamMember.filter({ organization_id: organization.id }, '-created_date') : [],
    enabled: !!organization,
  });

  const inviteMutation = useMutation({
    mutationFn: async (memberData) => {
      const newMember = await base44.entities.TeamMember.create(memberData);
      
      // Send invitation email
      await base44.integrations.Core.SendEmail({
        to: memberData.user_email,
        subject: `You've been invited to join ${organization.name} on SocialFlow`,
        body: `Hi ${memberData.user_name},

You've been invited to join ${organization.name} on SocialFlow as a ${memberData.role}.

Your account has been created and you can now log in to access the workspace.

Welcome to the team!

Best regards,
${user.full_name}
${organization.name}`
      });

      // Send inbox message
      await base44.entities.ChatMessage.create({
        organization_id: organization.id,
        sender_email: user.email,
        sender_name: user.full_name,
        message: `👋 Hi ${memberData.user_name}, you've been invited to join **${organization.name}** as a **${memberData.role}**. Welcome to the team!${memberData.password ? `\n🔑 Your temporary password: \`${memberData.password}\`` : ''}`,
        type: 'system',
      });

      return newMember;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['teamMembers']);
      setShowInvite(false);
      setInviteData({ user_email: "", user_name: "", role: "editor" });
    },
  });

  const updateMemberMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TeamMember.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['teamMembers']);
    },
  });

  const deleteMemberMutation = useMutation({
    mutationFn: (id) => base44.entities.TeamMember.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['teamMembers']);
    },
  });

  const handleInvite = () => {
    if (!organization || !inviteData.user_email || !inviteData.user_name) return;
    
    inviteMutation.mutate({
      ...inviteData,
      organization_id: organization.id,
      invited_by: user.email,
      status: 'invited'
    });
    setShowPassword(false);
  };

  const roleColors = {
    admin: 'bg-purple-100 text-purple-800 border-purple-200',
    editor: 'bg-blue-100 text-blue-800 border-blue-200',
    viewer: 'bg-slate-100 text-slate-800 border-slate-200'
  };

  const statusColors = {
    active: 'bg-green-100 text-green-800',
    invited: 'bg-yellow-100 text-yellow-800',
    suspended: 'bg-red-100 text-red-800'
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Team Management</h1>
            <p className="text-sm sm:text-base text-slate-600">Manage your team members and their permissions</p>
          </div>
          <Dialog open={showInvite} onOpenChange={setShowInvite}>
            <DialogTrigger asChild>
              <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg">
                <UserPlus className="w-5 h-5 mr-2" />
                Invite Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Team Member</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Full Name</Label>
                  <Input
                    value={inviteData.user_name}
                    onChange={(e) => setInviteData({...inviteData, user_name: e.target.value})}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    value={inviteData.user_email}
                    onChange={(e) => setInviteData({...inviteData, user_email: e.target.value})}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <Label>Create Password (optional)</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={inviteData.password}
                      onChange={(e) => setInviteData({...inviteData, password: e.target.value})}
                      placeholder="Set initial password for member"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <Label>Role</Label>
                  <Select value={inviteData.role} onValueChange={(value) => setInviteData({...inviteData, role: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin - Full access</SelectItem>
                      <SelectItem value="editor">Editor - Can create & edit</SelectItem>
                      <SelectItem value="viewer">Viewer - Read only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleInvite} className="w-full">
                  <Mail className="w-4 h-4 mr-2" />
                  Send Invitation
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Team Members ({teamMembers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-sm sm:text-base">Loading...</div>
            ) : teamMembers.length === 0 ? (
              <div className="text-center py-12">
                <UserPlus className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-sm sm:text-base text-slate-500 mb-4">No team members yet</p>
                <Button onClick={() => setShowInvite(true)} variant="outline" className="w-full sm:w-auto">
                  Invite Your First Member
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {teamMembers.map((member) => (
                  <div key={member.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                    <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
                      <Avatar className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-white shadow-md">
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold text-sm">
                          {member.user_name?.[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">{member.user_name}</p>
                        <p className="text-xs sm:text-sm text-slate-600 truncate">{member.user_email}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <Badge className={`${statusColors[member.status]} text-xs`}>
                        {member.status}
                      </Badge>
                      <Badge className={`${roleColors[member.role]} border text-xs`}>
                        <Shield className="w-3 h-3 mr-1" />
                        {member.role}
                      </Badge>
                      <Select 
                        value={member.role} 
                        onValueChange={(value) => updateMemberMutation.mutate({ 
                          id: member.id, 
                          data: { role: value } 
                        })}
                      >
                        <SelectTrigger className="w-24 sm:w-32 h-8 text-xs sm:text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="editor">Editor</SelectItem>
                          <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => deleteMemberMutation.mutate(member.id)}
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Role Permissions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-2 sm:gap-3">
              <Badge className="bg-purple-500 text-xs">Admin</Badge>
              <p className="text-xs sm:text-sm text-slate-700">Full access to all features, billing, and team management</p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3">
              <Badge className="bg-blue-500 text-xs">Editor</Badge>
              <p className="text-xs sm:text-sm text-slate-700">Can create, edit, and publish content</p>
            </div>
            <div className="flex items-start gap-2 sm:gap-3">
              <Badge className="bg-slate-500 text-xs">Viewer</Badge>
              <p className="text-xs sm:text-sm text-slate-700">Read-only access to view content and analytics</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}