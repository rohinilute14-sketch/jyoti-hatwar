import React, { useState } from "react";
import { Plus } from "lucide-react";

const dummyPosts = [
  {
    id: 1,
    content: "Hiii",
    platform: "facebook",
    status: "draft",
  },
  {
    id: 2,
    content: "Hii this is vijay",
    platform: "facebook",
    status: "scheduled",
    date: "Dec 8, 2025 at 6:43 PM",
  },
  {
    id: 3,
    content: "This is first post",
    platform: "facebook, instagram",
    status: "draft",
  },
];

export default function Posts() {
  const [activeTab, setActiveTab] = useState("all");

  const filteredPosts = dummyPosts.filter((post) => {
    if (activeTab === "all") return true;
    return post.status === activeTab;
  });

  const getCount = (status) =>
    dummyPosts.filter((p) => p.status === status).length;

  return (
    <div className="p-6 bg-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Posts</h1>
            <p className="text-gray-500">
              Create and manage your social media content
            </p>
          </div>

          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg">
            <Plus size={16} /> New Post
          </button>
        </div>

        {/* TABS */}
        <div className="flex gap-3 bg-white p-2 rounded-lg shadow w-fit">
          {[
            { key: "all", label: `All (${dummyPosts.length})` },
            { key: "draft", label: `Drafts (${getCount("draft")})` },
            { key: "scheduled", label: `Scheduled (${getCount("scheduled")})` },
            { key: "published", label: `Published (${getCount("published")})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm ${
                activeTab === tab.key
                  ? "bg-blue-100 text-blue-600"
                  : "text-gray-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* POSTS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition"
            >
              {/* STATUS */}
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  post.status === "draft"
                    ? "bg-gray-200 text-gray-600"
                    : post.status === "scheduled"
                    ? "bg-blue-500 text-white"
                    : "bg-green-500 text-white"
                }`}
              >
                {post.status}
              </span>

              <h3 className="mt-3 font-semibold text-lg">
                {post.content}
              </h3>

              {post.date && (
                <p className="text-sm text-gray-500 mt-1">
                  📅 {post.date}
                </p>
              )}

              <p className="text-sm text-gray-600 mt-2">
                {post.platform}
              </p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}