import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  Building2, 
  FileText, 
  TrendingUp, 
  Activity,
  ArrowUpRight,
  UserPlus,
  Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <Card className="bg-slate-900 border-slate-800 hover:border-blue-600/50 transition-all duration-300 group">
    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
      <CardTitle className="text-sm font-medium text-slate-400">{title}</CardTitle>
      <div className={`p-2 rounded-lg bg-${color}-500/10 text-${color}-500 group-hover:scale-110 transition-transform`}>
        <Icon className="w-4 h-4" />
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="flex items-center mt-1">
        <span className="text-[10px] text-green-500 font-bold flex items-center">
          <ArrowUpRight className="w-3 h-3 mr-0.5" />
          {trend}
        </span>
        <span className="text-[10px] text-slate-500 ml-1">from last month</span>
      </div>
    </CardContent>
  </Card>
);

export default function AdminDashboard() {
  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list('-created_date', 50),
  });

  const { data: orgs = [] } = useQuery({
    queryKey: ['admin-orgs'],
    queryFn: () => base44.entities.Organization.list('-created_date', 50),
  });

  const { data: posts = [] } = useQuery({
    queryKey: ['admin-posts'],
    queryFn: () => base44.entities.Post.list('-created_date', 10),
  });

  const stats = [
    { title: "Total Users", value: users.length, icon: Users, color: "blue", trend: "12%" },
    { title: "Organizations", value: orgs.length, icon: Building2, color: "purple", trend: "8%" },
    { title: "Total Posts", value: "2.4k", icon: FileText, color: "green", trend: "24%" },
    { title: "Active Now", value: "142", icon: Activity, color: "orange", trend: "5%" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Platform Overview</h1>
        <p className="text-slate-400">Welcome back, Super Admin. Here's what's happening across SocialFlow.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Users */}
        <Card className="lg:col-span-2 bg-slate-900 border-slate-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl text-white">Recent Users</CardTitle>
              <Badge variant="outline" className="text-slate-400 border-slate-800">Real-time</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users.slice(0, 6).map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-800">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {user.full_name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{user.full_name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="secondary" className="bg-slate-800 text-slate-300">
                      {user.role}
                    </Badge>
                    <span className="text-[10px] text-slate-500 hidden sm:block">
                      {new Date(user.created_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Activity */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-xl text-white">Live Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {posts.slice(0, 5).map((post, i) => (
                <div key={i} className="flex gap-4 relative">
                  {i !== 4 && <div className="absolute left-[7px] top-6 bottom-[-16px] w-[2px] bg-slate-800" />}
                  <div className="mt-1 w-4 h-4 rounded-full bg-blue-500/20 border-2 border-blue-500 flex-shrink-0 z-10" />
                  <div>
                    <p className="text-sm font-bold text-white">New Post Published</p>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">{post.content}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span className="text-[10px] text-slate-500">2 minutes ago</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
