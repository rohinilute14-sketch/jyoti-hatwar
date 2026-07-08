import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "@/components/ui/dialog";
import { 
  Users, 
  UserPlus, 
  Shield, 
  Trash2, 
  Mail,
  Crown,
  TrendingUp,
  Check,
  Settings as SettingsIcon,
  CreditCard,
  Download,
  Plus,
  DollarSign,
  Calendar as CalendarIcon,
  Eye,
  EyeOff
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

export default function AdminPanel() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [showInvite, setShowInvite] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['teamMembers', organization?.id],
    queryFn: () => organization ? base44.entities.TeamMember.filter({ organization_id: organization.id }, '-created_date') : [],
    enabled: !!organization,
  });

  const { data: plans = [] } = useQuery({
    queryKey: ['pricingPlans'],
    queryFn: () => base44.entities.PricingPlan.filter({ is_active: true }),
  });

  const { data: paymentMethods = [] } = useQuery({
    queryKey: ['paymentMethods', organization?.id],
    queryFn: () => organization ? base44.entities.PaymentMethod.filter({ organization_id: organization.id }) : [],
    enabled: !!organization,
  });

  const { data: billingHistory = [] } = useQuery({
    queryKey: ['billingHistory', organization?.id],
    queryFn: () => organization ? base44.entities.BillingHistory.filter({ organization_id: organization.id }, '-payment_date') : [],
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

Your account has been created and you can now log in to access the workspace.${memberData.password ? `\n\nYour temporary password: ${memberData.password}` : ''}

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
      setShowPassword(false);
      setInviteData({ user_email: "", user_name: "", role: "editor", password: "" });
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

  const deletePaymentMethodMutation = useMutation({
    mutationFn: (id) => base44.entities.PaymentMethod.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['paymentMethods']);
    },
  });

  const setDefaultPaymentMutation = useMutation({
    mutationFn: async ({ id }) => {
      await Promise.all(
        paymentMethods.map(pm => 
          base44.entities.PaymentMethod.update(pm.id, { is_default: false })
        )
      );
      return base44.entities.PaymentMethod.update(id, { is_default: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['paymentMethods']);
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
  };

  const currentPlan = plans.find(p => p.slug === organization?.subscription_plan);

  const planIcons = {
    free: SettingsIcon,
    starter: TrendingUp,
    professional: Crown,
    enterprise: Crown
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

  const cardTypeLogos = {
    visa: 'Visa', // Use text as emoji might not render consistently, or use actual SVG/icons
    mastercard: 'Mastercard',
    amex: 'Amex',
    discover: 'Discover',
    unknown: 'Card'
  };

  const billingStatusColors = {
    paid: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-slate-100 text-slate-800'
  };

  const totalSpent = billingHistory
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.amount, 0);



  const PlanIcon = currentPlan ? planIcons[currentPlan.slug] : Crown;

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Panel</h1>
            <p className="text-slate-600">Manage your workspace billing and payments</p>
          </div>
          <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 text-sm">
            Admin
          </Badge>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white shadow-md">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="billing">Billing & Payments</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Team Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                    <div>
                      <p className="text-sm text-slate-600">Total Members</p>
                      <p className="text-3xl font-bold text-slate-900">{teamMembers.length}</p>
                    </div>
                    <Users className="w-12 h-12 text-blue-500 opacity-50" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-slate-600">Active</p>
                      <p className="text-2xl font-bold text-green-600">
                        {teamMembers.filter(m => m.status === 'active').length}
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <p className="text-xs text-slate-600">Invited</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {teamMembers.filter(m => m.status === 'invited').length}
                      </p>
                    </div>
                  </div>
                  <Link to={createPageUrl("Team")}>
                    <Button variant="outline" className="w-full">
                      Manage Team
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    {PlanIcon && <PlanIcon className="w-5 h-5" />}
                    Current Plan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="text-3xl font-bold capitalize mb-2">{organization?.subscription_plan}</h3>
                    <p className="text-white/80 text-sm">
                      Status: <span className="font-semibold capitalize">{organization?.subscription_status}</span>
                    </p>
                  </div>
                  {currentPlan && (
                    <div className="space-y-2 py-3 border-y border-white/20">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/80">Posts/month:</span>
                        <span className="font-semibold">{currentPlan.limits?.posts_per_month === 999999 ? '∞' : currentPlan.limits?.posts_per_month}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/80">Social accounts:</span>
                        <span className="font-semibold">{currentPlan.limits?.social_accounts === 999999 ? '∞' : currentPlan.limits?.social_accounts}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/80">Team members:</span>
                        <span className="font-semibold">{currentPlan.limits?.team_members === 999999 ? '∞' : currentPlan.limits?.team_members}</span>
                      </div>
                    </div>
                  )}
                  <Link to={createPageUrl("Billing")}>
                    <Button variant="secondary" className="w-full">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Manage Subscription
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="billing">
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/80 mb-1">Total Spent</p>
                        <p className="text-3xl font-bold">${totalSpent.toLocaleString()}</p>
                      </div>
                      <DollarSign className="w-12 h-12 text-white/30" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/80 mb-1">Invoices</p>
                        <p className="text-3xl font-bold">{billingHistory.length}</p>
                      </div>
                      <CreditCard className="w-12 h-12 text-white/30" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/80 mb-1">Payment Methods</p>
                        <p className="text-3xl font-bold">{paymentMethods.length}</p>
                      </div>
                      <CreditCard className="w-12 h-12 text-white/30" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Payment Methods</CardTitle>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setShowAddPayment(true)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {paymentMethods.length === 0 ? (
                      <div className="text-center py-8">
                        <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm text-slate-500 mb-3">No payment methods added</p>
                        <Button 
                          size="sm" 
                          onClick={() => setShowAddPayment(true)}
                          className="bg-gradient-to-r from-blue-600 to-purple-600"
                        >
                          Add Payment Method
                        </Button>
                      </div>
                    ) : (
                      paymentMethods.map((method) => (
                        <div 
                          key={method.id} 
                          className={`p-4 rounded-xl border-2 transition-all ${
                            method.is_default 
                              ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200' 
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <span className="text-xl font-semibold capitalize text-slate-700">
                                {cardTypeLogos[method.card_type] || cardTypeLogos.unknown}
                              </span>
                              <div>
                                <p className="font-semibold text-slate-900 capitalize">
                                  •••• {method.last_four}
                                </p>
                                <p className="text-sm text-slate-600">
                                  Expires {method.expiry_month}/{method.expiry_year}
                                </p>
                              </div>
                            </div>
                            {method.is_default && (
                              <Badge className="bg-green-500">
                                <Check className="w-3 h-3 mr-1" />
                                Default
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {!method.is_default && (
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="flex-1"
                                onClick={() => setDefaultPaymentMutation.mutate({ id: method.id })}
                              >
                                Set as Default
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-red-600"
                              onClick={() => deletePaymentMethodMutation.mutate(method.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
                  <CardHeader>
                    <CardTitle>Recent Invoices</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {billingHistory.length === 0 ? (
                      <div className="text-center py-8">
                        <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                        <p className="text-slate-500">No billing history yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {billingHistory.slice(0, 5).map((bill) => (
                          <div key={bill.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border border-slate-200">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                                {bill.invoice_number?.slice(-3) || '001'}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900 text-sm">{bill.invoice_number || 'INV-001'}</p>
                                <p className="text-xs text-slate-600">
                                  {bill.payment_date ? format(new Date(bill.payment_date), 'MMM d, yyyy') : 'Pending'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <p className="font-bold text-slate-900">${bill.amount.toFixed(2)}</p>
                                <Badge className={billingStatusColors[bill.status]}>
                                  {bill.status}
                                </Badge>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Download className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Link to={createPageUrl("Billing")}>
                <Button variant="outline" size="lg" className="w-full">
                  View Full Billing History
                </Button>
              </Link>
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={showInvite} onOpenChange={setShowInvite}>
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
                  <SelectItem value="editor">Editor - Can create &amp; edit</SelectItem>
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

        <Dialog open={showAddPayment} onOpenChange={setShowAddPayment}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Payment Method</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <p className="text-sm text-slate-600">Payment method management coming soon. For now, you can add payment methods through the checkout process.</p>
              <Link to={createPageUrl("Pricing")}>
                <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                  View Pricing Plans
                </Button>
              </Link>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}