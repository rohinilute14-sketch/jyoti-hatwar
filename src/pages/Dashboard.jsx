import React from "react";
import { useAuth } from "@/lib/AuthContext";
import {
  TrendingUp,
  Users,
  FileText,
  Share2,
  Calendar,
  ArrowUpRight,
  Activity,
} from "lucide-react";

const stats = [
  {
    title: "Total Posts",
    value: 3,
    icon: FileText,
    color: "from-blue-500 to-blue-600",
    trend: "+12%",
  },
  {
    title: "Social Accounts",
    value: 1,
    icon: Share2,
    color: "from-purple-500 to-purple-600",
    trend: "+2",
  },
  {
    title: "Team Members",
    value: 0,
    icon: Users,
    color: "from-green-500 to-green-600",
    trend: "+0",
  },
  {
    title: "Engagement",
    value: 0,
    icon: TrendingUp,
    color: "from-orange-500 to-orange-600",
    trend: "+18%",
  },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="flex-1 p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Dashboard
            </h1>
            <p className="text-slate-500 mt-1">
              Welcome back,{" "}
              <span className="font-bold text-blue-600">
                {user?.full_name || "Vijay"}
              </span>
            </p>
          </div>

          <button className="px-4 py-2 border rounded-lg hover:bg-slate-100 bg-white shadow-sm transition-colors text-slate-700 font-semibold text-sm">
            Manage Workspaces
          </button>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white dark:bg-slate-900 rounded-xl shadow-lg p-5 hover:shadow-xl transition-all duration-200 border border-transparent dark:border-slate-800"
            >
              <div className="flex justify-between items-center mb-4">
                <div
                  className={`w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} shadow-lg shadow-black/10`}
                >
                  <stat.icon className="text-white w-6 h-6" />
                </div>

                <div className="flex items-center text-green-600 dark:text-green-400 text-sm font-bold">
                  <ArrowUpRight size={16} />
                  {stat.trend}
                </div>
              </div>

              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{stat.title}</p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {stat.value}
              </h2>
            </div>
          ))}
        </div>

        {/* CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* UPCOMING POSTS */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg p-5 border border-transparent dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Calendar size={18} className="text-blue-500" /> Upcoming Posts
              </h2>
              <button className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline">View All</button>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
              <p className="font-bold text-slate-900 dark:text-white">Hi this is vijay</p>
              <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
                <span>Dec 8, 6:43 PM</span>
                <span className="bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md text-[10px] uppercase font-bold border dark:border-slate-700">Facebook</span>
              </div>
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg p-5 border border-transparent dark:border-slate-800">
            <h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-4">
              <Activity size={18} className="text-purple-500" /> Recent Activity
            </h2>

            <div className="text-center text-slate-400 dark:text-slate-500 py-10">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity size={32} />
              </div>
              <p className="font-medium text-sm">No recent activity</p>
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex gap-4">
          <button className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-200 dark:shadow-blue-900/20 transition-all active:scale-95">
            Create New Post
          </button>

          <button className="flex-1 border-2 border-slate-200 dark:border-slate-800 py-4 rounded-xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95">
            View Analytics
          </button>
        </div>
      </div>
    </div>
  );
}