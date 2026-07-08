import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Heart, MessageCircle, Share2, Eye, ArrowUp, ArrowDown } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useTheme } from "@/lib/ThemeContext";

export default function Analytics() {
  const [organization, setOrganization] = useState(null);
  const [timeRange, setTimeRange] = useState('7d');
  const { theme } = useTheme();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const currentUser = await base44.auth.me();
      if (currentUser.organization_id) {
        const orgs = await base44.entities.Organization.filter({ id: currentUser.organization_id });
        if (orgs.length > 0) setOrganization(orgs[0]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const { data: posts = [] } = useQuery({
    queryKey: ['posts', organization?.id],
    queryFn: () => organization ? base44.entities.Post.filter({ organization_id: organization.id, status: 'published' }) : [],
    enabled: !!organization,
  });

  const { data: socialAccounts = [] } = useQuery({
    queryKey: ['socialAccounts', organization?.id],
    queryFn: () => organization ? base44.entities.SocialAccount.filter({ organization_id: organization.id }) : [],
    enabled: !!organization,
  });

  const totalEngagement = posts.reduce((sum, p) => {
    return sum + (p.engagement?.likes || 0) + (p.engagement?.comments || 0) + (p.engagement?.shares || 0);
  }, 0);

  const totalLikes = posts.reduce((sum, p) => sum + (p.engagement?.likes || 0), 0);
  const totalComments = posts.reduce((sum, p) => sum + (p.engagement?.comments || 0), 0);
  const totalShares = posts.reduce((sum, p) => sum + (p.engagement?.shares || 0), 0);
  const totalReach = posts.reduce((sum, p) => sum + (p.engagement?.reach || 0), 0);

  const platformData = socialAccounts.map(account => ({
    name: account.platform,
    followers: account.followers_count || 0,
    posts: posts.filter(p => p.platforms?.includes(account.platform)).length
  }));

  const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];

  const engagementData = posts.slice(0, 7).map((post, idx) => ({
    name: `Post ${idx + 1}`,
    likes: post.engagement?.likes || 0,
    comments: post.engagement?.comments || 0,
    shares: post.engagement?.shares || 0,
  }));

  const stats = [
    { 
      title: "Total Engagement", 
      value: totalEngagement, 
      change: "+18%", 
      icon: TrendingUp, 
      color: "from-blue-500 to-blue-600",
      positive: true 
    },
    { 
      title: "Likes", 
      value: totalLikes, 
      change: "+24%", 
      icon: Heart, 
      color: "from-pink-500 to-pink-600",
      positive: true 
    },
    { 
      title: "Comments", 
      value: totalComments, 
      change: "+12%", 
      icon: MessageCircle, 
      color: "from-purple-500 to-purple-600",
      positive: true 
    },
    { 
      title: "Shares", 
      value: totalShares, 
      change: "+8%", 
      icon: Share2, 
      color: "from-green-500 to-green-600",
      positive: true 
    },
  ];

  return (
    <div className="p-4 lg:p-8 min-h-full">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">Analytics</h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium">Track your social media performance across platforms</p>
          </div>
          <Tabs value={timeRange} onValueChange={setTimeRange} className="w-full sm:w-auto">
            <TabsList className="w-full sm:w-auto bg-white/50 dark:bg-slate-900/50 backdrop-blur border border-slate-200 dark:border-slate-800 p-1 rounded-xl">
              <TabsTrigger value="7d" className="flex-1 sm:flex-none text-xs sm:text-sm rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">7 Days</TabsTrigger>
              <TabsTrigger value="30d" className="flex-1 sm:flex-none text-xs sm:text-sm rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">30 Days</TabsTrigger>
              <TabsTrigger value="90d" className="flex-1 sm:flex-none text-xs sm:text-sm rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">90 Days</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-200 bg-white/80 dark:bg-slate-900/80 backdrop-blur border dark:border-slate-800 rounded-2xl overflow-hidden group">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg shadow-black/10 group-hover:scale-110 transition-transform duration-200`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-bold ${stat.positive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {stat.positive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    {stat.change}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-1 font-medium">{stat.title}</p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value.toLocaleString()}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur border dark:border-slate-800 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Engagement Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#64748B" />
                  <YAxis stroke="#64748B" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                    }} 
                  />
                  <Bar dataKey="likes" fill="#EC4899" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="comments" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="shares" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur border dark:border-slate-800 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Platform Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="posts"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#1e293b' : 'white', 
                      border: 'none', 
                      borderRadius: '12px',
                      color: theme === 'dark' ? 'white' : 'black'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur border dark:border-slate-800 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Top Performing Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {posts
                .sort((a, b) => {
                  const aEng = (a.engagement?.likes || 0) + (a.engagement?.comments || 0) + (a.engagement?.shares || 0);
                  const bEng = (b.engagement?.likes || 0) + (b.engagement?.comments || 0) + (b.engagement?.shares || 0);
                  return bEng - aEng;
                })
                .slice(0, 5)
                .map((post, idx) => {
                  const totalEng = (post.engagement?.likes || 0) + (post.engagement?.comments || 0) + (post.engagement?.shares || 0);
                  return (
                    <div key={post.id} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 hover:scale-[1.01] transition-transform duration-200">
                      <div className="flex flex-col sm:flex-row items-start justify-between gap-3 mb-2">
                        <div className="flex-1 w-full">
                          <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white line-clamp-1">{post.content}</p>
                          <div className="flex gap-3 sm:gap-4 mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-bold">
                            <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-pink-500" /> {post.engagement?.likes || 0}</span>
                            <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3 text-purple-500" /> {post.engagement?.comments || 0}</span>
                            <span className="flex items-center gap-1"><Share2 className="w-3 h-3 text-blue-500" /> {post.engagement?.shares || 0}</span>
                          </div>
                        </div>
                        <div className="text-left sm:text-right bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border dark:border-slate-700">
                          <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{totalEng}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-tighter">Total Engagement</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}