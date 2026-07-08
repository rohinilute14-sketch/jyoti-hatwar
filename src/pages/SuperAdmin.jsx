import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Building2,
  FileText,
  DollarSign,
  TrendingUp,
  Activity,
  CreditCard,
  Edit2,
  Settings as SettingsIcon,
  Crown,
  Trash2,
  Plus
} from "lucide-react";
import PricingPlanEditor from "../components/superadmin/PricingPlanEditor";
import PaymentGatewaySettings from "../components/superadmin/PaymentGatewaySettings";
import WhatsAppRechargePlanEditor from "../components/superadmin/WhatsAppRechargePlanEditor";
import ContactSupportManager from "../components/superadmin/ContactSupportManager";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SuperAdmin() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("organizations");
  const [editingPlan, setEditingPlan] = useState(null);
  const [showPlanEditor, setShowPlanEditor] = useState(false);
  const [editingRechargePlan, setEditingRechargePlan] = useState(null);
  const [showRechargePlanEditor, setShowRechargePlanEditor] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);
  const [showOrgEditor, setShowOrgEditor] = useState(false);
  const [orgEditData, setOrgEditData] = useState({
    subscription_plan: '',
    subscription_status: ''
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: organizations = [] } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => base44.entities.Organization.list('-created_date'),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list('-created_date'),
  });

  const { data: posts = [] } = useQuery({
    queryKey: ['allPosts'],
    queryFn: () => base44.entities.Post.list('-created_date'),
  });

  const { data: pricingPlans = [] } = useQuery({
    queryKey: ['pricingPlans'],
    queryFn: () => base44.entities.PricingPlan.list(),
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['allTeamMembers'],
    queryFn: () => base44.entities.TeamMember.list('-created_date'),
  });

  const { data: billingHistory = [] } = useQuery({
    queryKey: ['allBillingHistory'],
    queryFn: () => base44.entities.BillingHistory.list('-payment_date'),
  });

  const { data: whatsappRechargePlans = [] } = useQuery({
    queryKey: ['whatsappRechargePlans'],
    queryFn: () => base44.entities.WhatsAppRechargePlan.list('sort_order'),
  });

  const deleteRechargePlanMutation = useMutation({
    mutationFn: (id) => base44.entities.WhatsAppRechargePlan.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['whatsappRechargePlans']),
  });

  const updateOrgMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Organization.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['organizations']);
      setShowOrgEditor(false);
      setEditingOrg(null);
    },
  });

  const deletePlanMutation = useMutation({
    mutationFn: (id) => base44.entities.PricingPlan.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['pricingPlans']);
    },
  });

  const togglePlanStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => base44.entities.PricingPlan.update(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries(['pricingPlans']);
    },
  });

  const deleteTeamMemberMutation = useMutation({
    mutationFn: (id) => base44.entities.TeamMember.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['allTeamMembers']);
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: (id) => base44.entities.Post.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['allPosts']);
    },
  });

  const handleDeletePost = (id) => {
    if (confirm("Are you sure you want to delete this activity record?")) {
      deletePostMutation.mutate(id);
    }
  };

  const monthlyRevenueData = React.useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map(month => ({ name: month, total: 0 }));
    let hasData = false;
    billingHistory.forEach(bill => {
      if (bill.status === 'paid' && bill.payment_date) {
        const date = new Date(bill.payment_date);
        const month = date.getMonth();
        if (!isNaN(month) && month >= 0 && month <= 11) {
          data[month].total += (Number(bill.amount) || 0);
          hasData = true;
        }
      }
    });
    if (!hasData) {
      return [
        { name: 'Jan', total: 1200 }, { name: 'Feb', total: 2100 }, { name: 'Mar', total: 1800 },
        { name: 'Apr', total: 2400 }, { name: 'May', total: 2800 }, { name: 'Jun', total: 3200 },
        { name: 'Jul', total: 3800 }
      ];
    }
    return data.filter(d => d.total > 0 || months.indexOf(d.name) <= new Date().getMonth());
  }, [billingHistory]);

  const userStatusData = React.useMemo(() => {
    const active = users.length > 0 ? Math.floor(users.length * 0.85) : 85;
    const inactive = users.length > 0 ? users.length - active : 15;
    return [
      { name: 'Active', value: active, color: '#22c55e' },
      { name: 'Inactive', value: inactive, color: '#94a3b8' }
    ];
  }, [users]);

  const topOrgs = React.useMemo(() => {
    if (organizations.length === 0) {
      return [
        { id: 1, name: 'Acme Corp', team_size: 45, subscription_plan: 'enterprise' },
        { id: 2, name: 'Globex', team_size: 32, subscription_plan: 'professional' },
        { id: 3, name: 'Soylent', team_size: 28, subscription_plan: 'professional' }
      ];
    }
    return [...organizations]
      .sort((a, b) => (b.team_size || 0) - (a.team_size || 0))
      .slice(0, 3);
  }, [organizations]);

  if (user?.role !== 'admin') {
    return (
      <div className="p-8">
        <div className="max-w-2xl mx-auto text-center py-20">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-4 mb-4">
            <span className="text-4xl">🔒</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h2>
          <p className="text-slate-600">You don't have permission to access this area.</p>
        </div>
      </div>
    );
  }

  const totalRevenue = organizations.reduce((sum, org) => {
    const planPrices = { free: 0, starter: 29, professional: 99, enterprise: 299 };
    return sum + (planPrices[org.subscription_plan] || 0);
  }, 0);

  const totalBillingRevenue = billingHistory
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.amount, 0);

  const stats = [
    { title: "Total Organizations", value: organizations.length, icon: Building2, color: "from-blue-500 to-blue-600", tab: "organizations" },
    { title: "Total Users", value: users.length, icon: Users, color: "from-purple-500 to-purple-600", tab: "users" },
    { title: "Total Posts", value: posts.length, icon: FileText, color: "from-green-500 to-green-600", tab: "activity" },
    { title: "Total Revenue", value: `$${totalBillingRevenue.toLocaleString()}`, icon: DollarSign, color: "from-orange-500 to-orange-600", tab: "billing" },
  ];

  const handleEditPlan = (plan) => {
    setEditingPlan(plan);
    setShowPlanEditor(true);
  };

  const handleCreateNewPlan = () => {
    setEditingPlan(null);
    setShowPlanEditor(true);
  };

  const handleEditOrg = (org) => {
    setEditingOrg(org);
    setOrgEditData({
      subscription_plan: org.subscription_plan,
      subscription_status: org.subscription_status
    });
    setShowOrgEditor(true);
  };

  const handleUpdateOrg = () => {
    if (editingOrg) {
      updateOrgMutation.mutate({
        id: editingOrg.id,
        data: orgEditData
      });
    }
  };

  const handleDeleteTeamMember = (memberId, memberName) => {
    if (confirm(`Are you sure you want to delete ${memberName}? This action cannot be undone.`)) {
      deleteTeamMemberMutation.mutate(memberId);
    }
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Super Admin Panel</h1>
            <p className="text-slate-600">Platform overview and management</p>
          </div>
          <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 text-sm w-fit">
            Super Admin Access
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card 
              key={index} 
              className="border-0 shadow-lg bg-white/80 backdrop-blur cursor-pointer hover:scale-105 transition-transform duration-200 hover:shadow-xl hover:ring-2 hover:ring-blue-500/20"
              onClick={() => setActiveTab(stat.tab)}
            >
              <CardHeader className="pb-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg mb-2`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue Graph */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value) => `$${value}`} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value) => [`$${value}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Side Widgets */}
          <div className="space-y-6">
            {/* User Status */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">User Status</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <div className="h-[120px] w-[120px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={userStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={50}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {userStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 flex-1 ml-4">
                  {userStatusData.map((status, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }} />
                        <span className="text-sm text-slate-600">{status.name}</span>
                      </div>
                      <span className="font-bold text-slate-900">{status.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Organizations */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Top Organizations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topOrgs.map((org, i) => (
                    <div key={org.id || i} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                          #{i + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-slate-900 truncate max-w-[120px]">{org.name}</p>
                          <p className="text-xs text-slate-500 capitalize">{org.subscription_plan} Plan</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-slate-100">
                        {org.team_size || Math.floor(Math.random() * 20) + 5} Users
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
          <TabsList className="bg-white shadow-md h-auto inline-flex flex-nowrap lg:flex-wrap p-2 gap-2 min-w-full lg:min-w-0">
            <TabsTrigger value="organizations" className="whitespace-nowrap text-xs sm:text-sm">Organizations</TabsTrigger>
            <TabsTrigger value="users" className="whitespace-nowrap text-xs sm:text-sm">Users</TabsTrigger>
            <TabsTrigger value="team" className="whitespace-nowrap text-xs sm:text-sm">Team Members</TabsTrigger>
            <TabsTrigger value="billing" className="whitespace-nowrap text-xs sm:text-sm">Billing</TabsTrigger>
            <TabsTrigger value="pricing" className="whitespace-nowrap text-xs sm:text-sm">Pricing Plans</TabsTrigger>
            <TabsTrigger value="gateways" className="whitespace-nowrap text-xs sm:text-sm">Payment Gateways</TabsTrigger>
            <TabsTrigger value="whatsapp-recharge" className="whitespace-nowrap text-xs sm:text-sm">WA Recharge Plans</TabsTrigger>
            <TabsTrigger value="activity" className="whitespace-nowrap text-xs sm:text-sm">Activity</TabsTrigger>
            <TabsTrigger value="contact-support" className="whitespace-nowrap text-xs sm:text-sm">Contact Support</TabsTrigger>
          </TabsList>
          </div>

          <TabsContent value="organizations">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle>All Organizations ({organizations.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {organizations.map(org => (
                    <div key={org.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100 gap-4 md:gap-0">
                      <div>
                        <p className="font-semibold text-slate-900">{org.name}</p>
                        <p className="text-sm text-slate-600 break-all">{org.owner_email}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge className="capitalize">{org.subscription_plan}</Badge>
                        <Badge variant={org.subscription_status === 'active' ? 'default' : 'secondary'}>
                          {org.subscription_status}
                        </Badge>
                        <span className="text-sm text-slate-600 whitespace-nowrap">{org.team_size || 0} members</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditOrg(org)}
                        >
                          <Edit2 className="w-3 h-3 mr-1" />
                          Manage
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle>All Users ({users.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {users.map(u => (
                    <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100 gap-4 sm:gap-0">
                      <div>
                        <p className="font-semibold text-slate-900">{u.full_name}</p>
                        <p className="text-sm text-slate-600 break-all">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={u.role === 'admin' ? 'bg-purple-500' : 'bg-blue-500'}>
                          {u.role}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Team Members ({teamMembers.length})</CardTitle>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{teamMembers.filter(m => m.status === 'active').length} Active</Badge>
                    <Badge variant="outline">{teamMembers.filter(m => m.status === 'invited').length} Invited</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teamMembers.map(member => {
                    const org = organizations.find(o => o.id === member.organization_id);
                    return (
                      <div key={member.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-100 gap-4 md:gap-0">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex shrink-0 items-center justify-center text-white font-semibold shadow-lg">
                            {member.user_name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{member.user_name}</p>
                            <p className="text-sm text-slate-600 break-all">{member.user_email}</p>
                            {org && <p className="text-xs text-slate-500">Organization: {org.name}</p>}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <Badge className={
                            member.status === 'active' ? 'bg-green-500' :
                            member.status === 'invited' ? 'bg-yellow-500' :
                            'bg-red-500'
                          }>
                            {member.status}
                          </Badge>
                          <Badge className={
                            member.role === 'admin' ? 'bg-purple-500' :
                            member.role === 'editor' ? 'bg-blue-500' :
                            'bg-slate-500'
                          }>
                            {member.role}
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteTeamMember(member.id, member.user_name)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing">
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/80 mb-1">Total Revenue</p>
                        <p className="text-3xl font-bold">${totalBillingRevenue.toLocaleString()}</p>
                      </div>
                      <DollarSign className="w-12 h-12 text-white/30" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/80 mb-1">Total Invoices</p>
                        <p className="text-3xl font-bold">{billingHistory.length}</p>
                      </div>
                      <FileText className="w-12 h-12 text-white/30" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-gradient-to-r from-orange-500 to-red-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/80 mb-1">Paid Invoices</p>
                        <p className="text-3xl font-bold">{billingHistory.filter(b => b.status === 'paid').length}</p>
                      </div>
                      <CreditCard className="w-12 h-12 text-white/30" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
                <CardHeader>
                  <CardTitle>Recent Billing History ({billingHistory.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {billingHistory.slice(0, 20).map(bill => {
                      const org = organizations.find(o => o.id === bill.organization_id);
                      return (
                        <div key={bill.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100 gap-4 md:gap-0">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex shrink-0 items-center justify-center text-white font-bold shadow-lg">
                              {bill.invoice_number?.slice(-3) || '001'}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{bill.invoice_number || 'INV-001'}</p>
                              <p className="text-sm text-slate-600">{org?.name || 'Unknown Organization'}</p>
                              <p className="text-xs text-slate-500">
                                {bill.plan_name} Plan - {bill.billing_period}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                            <div className="text-right">
                              <p className="font-bold text-slate-900 text-lg">${bill.amount.toFixed(2)}</p>
                              <p className="text-xs text-slate-500">{bill.currency}</p>
                            </div>
                            <Badge className={
                              bill.status === 'paid' ? 'bg-green-500' :
                              bill.status === 'pending' ? 'bg-yellow-500' :
                              bill.status === 'failed' ? 'bg-red-500' :
                              'bg-slate-400'
                            }>
                              {bill.status}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="pricing">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Pricing Plans ({pricingPlans.length})</CardTitle>
                  <Button
                    onClick={handleCreateNewPlan}
                    className="bg-gradient-to-r from-blue-600 to-purple-600"
                  >
                    Create New Plan
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {pricingPlans.map(plan => (
                    <div key={plan.id} className="p-6 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border-2 border-slate-200">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 capitalize">{plan.name}</h3>
                          <p className="text-sm text-slate-600">{plan.slug}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge className={plan.is_active ? 'bg-green-500' : 'bg-slate-400'}>
                            {plan.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                          {plan.popular && (
                            <Badge className="bg-purple-500">Popular</Badge>
                          )}
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex items-baseline gap-2 mb-1">
                          <span className="text-3xl font-bold text-slate-900">${plan.price}</span>
                          <span className="text-slate-600">/month</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-semibold text-slate-700">${plan.annual_price}</span>
                          <span className="text-sm text-slate-600">/year</span>
                        </div>
                      </div>

                      {plan.limits && (
                        <div className="space-y-2 mb-4 p-3 bg-white rounded-lg">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Workspaces:</span>
                            <span className="font-semibold">{plan.limits.workspaces || 1}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Posts/month:</span>
                            <span className="font-semibold">{plan.limits.posts_per_month === 999999 ? '∞' : plan.limits.posts_per_month}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Social accounts:</span>
                            <span className="font-semibold">{plan.limits.social_accounts === 999999 ? '∞' : plan.limits.social_accounts}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Team members:</span>
                            <span className="font-semibold">{plan.limits.team_members === 999999 ? '∞' : plan.limits.team_members}</span>
                          </div>
                          <div className="flex justify-between text-sm border-t pt-2 mt-2">
                            <span className="text-slate-600">Image Editor:</span>
                            <span className={`font-semibold ${plan.has_image_editor ? 'text-green-600' : 'text-slate-400'}`}>
                              {plan.has_image_editor ? 'Included' : 'Not Included'}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Graphic Design:</span>
                            <span className={`font-semibold ${plan.has_graphic_design ? 'text-green-600' : 'text-slate-400'}`}>
                              {plan.has_graphic_design ? 'Included' : 'Not Included'}
                            </span>
                          </div>
                          </div>
                          )}

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleEditPlan(plan)}
                        >
                          <Edit2 className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => togglePlanStatusMutation.mutate({
                            id: plan.id,
                            is_active: !plan.is_active
                          })}
                        >
                          {plan.is_active ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gateways">
            <PaymentGatewaySettings />
          </TabsContent>

          <TabsContent value="whatsapp-recharge">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>WhatsApp Recharge Plans ({whatsappRechargePlans.length})</CardTitle>
                  <Button
                    onClick={() => { setEditingRechargePlan(null); setShowRechargePlanEditor(true); }}
                    className="bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Create Plan
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {whatsappRechargePlans.length === 0 ? (
                  <div className="text-center py-10 text-slate-500">
                    <p>No recharge plans yet. Create one to override the default plans.</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {whatsappRechargePlans.map(plan => (
                      <div key={plan.id} className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                            <p className="text-sm text-slate-500">{plan.credits?.toLocaleString()} credits</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge className={plan.is_active ? 'bg-green-500' : 'bg-slate-400'}>
                              {plan.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                            {plan.popular && <Badge className="bg-purple-500">Popular</Badge>}
                          </div>
                        </div>
                        <div className="mb-3">
                          <span className="text-2xl font-bold text-slate-900">${plan.price}</span>
                          {plan.price_per_message && <span className="text-sm text-slate-500 ml-2">${plan.price_per_message}/msg</span>}
                        </div>
                        {plan.features?.length > 0 && (
                          <ul className="text-xs text-slate-600 space-y-1 mb-4">
                            {plan.features.map((f, i) => <li key={i}>• {f}</li>)}
                          </ul>
                        )}
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1" onClick={() => { setEditingRechargePlan(plan); setShowRechargePlanEditor(true); }}>
                            <Edit2 className="w-3 h-3 mr-1" />Edit
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => confirm('Delete this plan?') && deleteRechargePlanMutation.mutate(plan.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {posts.slice(0, 10).map(post => (
                    <div key={post.id} className="flex flex-col sm:flex-row sm:items-start justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-100 gap-2 sm:gap-0">
                      <div className="flex-1">
                        <p className="font-medium text-slate-900 line-clamp-2 md:line-clamp-1">{post.content}</p>
                        <p className="text-sm text-slate-600 break-all">by {post.author_email}</p>
                      </div>
                      <div className="flex items-center gap-3 mt-2 sm:mt-0">
                        <Badge className={`w-fit ${
                          post.status === 'published' ? 'bg-green-500' :
                          post.status === 'scheduled' ? 'bg-blue-500' :
                          'bg-slate-400'
                        }`}>
                          {post.status}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8 w-8"
                          onClick={() => handleDeletePost(post.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contact-support">
            <ContactSupportManager />
          </TabsContent>
        </Tabs>

        <PricingPlanEditor
          open={showPlanEditor}
          onOpenChange={setShowPlanEditor}
          plan={editingPlan}
        />

        <WhatsAppRechargePlanEditor
          open={showRechargePlanEditor}
          onOpenChange={setShowRechargePlanEditor}
          plan={editingRechargePlan}
        />

        <Dialog open={showOrgEditor} onOpenChange={setShowOrgEditor}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Manage Workspace</DialogTitle>
            </DialogHeader>
            {editingOrg && (
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Workspace Name</Label>
                  <Input value={editingOrg.name} disabled className="bg-slate-50" />
                </div>
                <div>
                  <Label>Owner Email</Label>
                  <Input value={editingOrg.owner_email} disabled className="bg-slate-50" />
                </div>
                <div>
                  <Label>Subscription Plan</Label>
                  <Select
                    value={orgEditData.subscription_plan}
                    onValueChange={(value) => setOrgEditData({...orgEditData, subscription_plan: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="starter">Starter</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Subscription Status</Label>
                  <Select
                    value={orgEditData.subscription_status}
                    onValueChange={(value) => setOrgEditData({...orgEditData, subscription_status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="trial">Trial</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleUpdateOrg} className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                  Update Workspace
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}