import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, RefreshCw, Check, X, ExternalLink, MessageCircle, Reply, ThumbsUp, Send, Zap } from "lucide-react";
import ConnectAccountDialog from "../components/social/ConnectAccountDialog";
import OAuthSimulator from "../components/social/OAuthSimulator";
import AutoRepliesManager from "../components/social/AutoRepliesManager";

export default function SocialAccounts() {
  const queryClient = useQueryClient();
  const [organization, setOrganization] = useState(null);
  const [showConnect, setShowConnect] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [showOAuth, setShowOAuth] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [commentFilter, setCommentFilter] = useState("all");

  const platforms = [
    { 
      value: 'facebook', 
      label: 'Facebook', 
      color: 'from-blue-500 to-blue-600', 
      icon: '📘',
      description: 'Connect your Facebook Page or Profile',
      features: ['Post scheduling', 'Analytics', 'Comments management']
    },
    { 
      value: 'instagram', 
      label: 'Instagram', 
      color: 'from-pink-500 to-purple-600', 
      icon: '📷',
      description: 'Connect your Instagram Business Account',
      features: ['Photo & video posts', 'Stories', 'Insights']
    },
    { 
      value: 'twitter', 
      label: 'Twitter / X', 
      color: 'from-sky-400 to-sky-600', 
      icon: '🐦',
      description: 'Connect your Twitter/X account',
      features: ['Tweet scheduling', 'Thread support', 'Engagement metrics']
    },
    { 
      value: 'linkedin', 
      label: 'LinkedIn', 
      color: 'from-blue-600 to-blue-800', 
      icon: '💼',
      description: 'Connect your LinkedIn Profile or Company Page',
      features: ['Professional content', 'Company updates', 'Analytics']
    },
    { 
      value: 'tiktok', 
      label: 'TikTok', 
      color: 'from-black to-slate-800', 
      icon: '🎵',
      description: 'Connect your TikTok Business Account',
      features: ['Video scheduling', 'Trending analytics', 'Hashtag suggestions']
    },
    { 
      value: 'youtube', 
      label: 'YouTube', 
      color: 'from-red-500 to-red-600', 
      icon: '🎥',
      description: 'Connect your YouTube Channel',
      features: ['Video uploads', 'Analytics', 'Community posts']
    },
    { 
      value: 'threads', 
      label: 'Threads', 
      color: 'from-slate-800 to-slate-900', 
      icon: '🧵',
      description: 'Connect your Threads account',
      features: ['Text posts', 'Thread conversations', 'Meta integration']
    },
    { 
      value: 'pinterest', 
      label: 'Pinterest', 
      color: 'from-red-600 to-red-700', 
      icon: '📌',
      description: 'Connect your Pinterest Business Account',
      features: ['Pin scheduling', 'Board management', 'Analytics']
    },
    { 
      value: 'bluesky', 
      label: 'Bluesky', 
      color: 'from-sky-500 to-blue-600', 
      icon: '🦋',
      description: 'Connect your Bluesky account',
      features: ['Decentralized posting', 'Custom feeds', 'Open protocol']
    },
    { 
      value: 'mastodon', 
      label: 'Mastodon', 
      color: 'from-purple-600 to-indigo-700', 
      icon: '🐘',
      description: 'Connect your Mastodon account',
      features: ['Federated network', 'Open source', 'Custom instances']
    },
    { 
      value: 'google_business', 
      label: 'Google Business', 
      color: 'from-green-500 to-blue-500', 
      icon: '🏢',
      description: 'Connect your Google Business Profile',
      features: ['Local updates', 'Customer reviews', 'Business insights']
    },
    { 
      value: 'whatsapp', 
      label: 'WhatsApp', 
      color: 'from-green-500 to-emerald-600', 
      icon: '💬',
      description: 'Connect your WhatsApp Business Account',
      features: ['Message management', 'Automated replies', 'Broadcasts']
    },
  ];

  const getPlatformConfig = (platformValue) => {
    return platforms.find(p => p.value === platformValue) || platforms[0];
  };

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

  const { data: socialAccounts = [], isLoading } = useQuery({
    queryKey: ['socialAccounts', organization?.id],
    queryFn: () => organization ? base44.entities.SocialAccount.filter({ organization_id: organization.id }, '-created_date') : [],
    enabled: !!organization,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SocialAccount.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['socialAccounts']);
    },
  });

  const syncMutation = useMutation({
    mutationFn: (id) => base44.entities.SocialAccount.update(id, { 
      last_synced: new Date().toISOString(),
      followers_count: Math.floor(Math.random() * 10000) + 1000
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['socialAccounts']);
    },
  });

  const connectedPlatforms = socialAccounts.map(acc => acc.platform);
  const availablePlatforms = platforms.filter(p => !connectedPlatforms.includes(p.value));
  const totalFollowers = socialAccounts.reduce((sum, acc) => sum + (acc.followers_count || 0), 0);
  const totalPosts = socialAccounts.reduce((sum, acc) => sum + (acc.posts_count || Math.floor(Math.random() * 100)), 0);
  const connectedCount = socialAccounts.filter(acc => acc.status === 'connected').length;

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  const handleConnectClick = (platform) => {
    setSelectedPlatform(platform);
    setShowOAuth(true);
  };

  const handleOAuthSuccess = (accountData) => {
    setShowOAuth(false);
    queryClient.invalidateQueries(['socialAccounts']);
  };

  const handleReply = (commentId) => {
    // Simulate reply functionality
    console.log(`Replying to comment ${commentId}: ${replyText}`);
    setReplyingTo(null);
    setReplyText("");
  };

  // Mock comments data - in a real app, this would come from the API
  const mockComments = socialAccounts.flatMap(account => [
    {
      id: `${account.id}-1`,
      accountId: account.id,
      accountName: account.account_name,
      platform: account.platform,
      author: "Sarah Johnson",
      authorAvatar: null,
      text: "Love this content! Keep up the great work 🔥",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      likes: 15,
      postPreview: "Our latest product launch is here!"
    },
    {
      id: `${account.id}-2`,
      accountId: account.id,
      accountName: account.account_name,
      platform: account.platform,
      author: "Mike Chen",
      authorAvatar: null,
      text: "When will this be available in my region?",
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      likes: 8,
      postPreview: "Exciting updates coming soon..."
    }
  ]).sort((a, b) => b.timestamp - a.timestamp);

  const statusColors = {
    connected: 'bg-green-100 text-green-800',
    disconnected: 'bg-slate-100 text-slate-800',
    error: 'bg-red-100 text-red-800'
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Social Accounts</h1>
            <p className="text-sm sm:text-base text-slate-600">Connect and manage your social media accounts</p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => queryClient.invalidateQueries(['socialAccounts'])}
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button 
              size="lg" 
              onClick={() => setShowConnect(true)}
              disabled={availablePlatforms.length === 0}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Connect Account
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        {socialAccounts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <span className="text-white font-bold text-lg">{connectedCount}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">Connected Accounts</p>
                    <p className="text-2xl font-bold text-slate-900">{socialAccounts.length} Total</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-blue-50">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <span className="text-white font-bold text-lg">👥</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total Followers</p>
                    <p className="text-2xl font-bold text-slate-900">{totalFollowers.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-r from-orange-50 to-red-50">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                    <span className="text-white font-bold text-lg">📝</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total Posts</p>
                    <p className="text-2xl font-bold text-slate-900">{totalPosts.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="accounts" className="space-y-6">
          <TabsList className="bg-white shadow-md w-full sm:w-auto">
            <TabsTrigger value="accounts" className="flex-1 sm:flex-none text-xs sm:text-sm">
              Accounts ({socialAccounts.length})
            </TabsTrigger>
            <TabsTrigger value="comments" className="flex-1 sm:flex-none text-xs sm:text-sm">
              <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Comments ({mockComments.length})
            </TabsTrigger>
            <TabsTrigger value="auto-replies" className="flex-1 sm:flex-none text-xs sm:text-sm">
              <Zap className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Auto Replies
            </TabsTrigger>
          </TabsList>

          <TabsContent value="accounts" className="space-y-6">
            {/* Connected Accounts */}
            {socialAccounts.length > 0 && (
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">Connected Accounts ({socialAccounts.length})</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {socialAccounts.map((account) => {
                    const platformConfig = getPlatformConfig(account.platform);
                    
                    return (
                      <Card key={account.id} className="border-0 shadow-lg hover:shadow-xl transition-all bg-white/80 backdrop-blur overflow-hidden">
                        <div className={`h-2 bg-gradient-to-r ${platformConfig.color}`} />
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <Avatar className={`w-14 h-14 border-2 border-white shadow-lg bg-gradient-to-br ${platformConfig.color}`}>
                                <AvatarFallback className="text-white text-2xl">
                                  {platformConfig.icon}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <CardTitle className="text-lg">{account.account_name}</CardTitle>
                                <p className="text-sm text-slate-600 capitalize">{account.platform}</p>
                              </div>
                            </div>
                            <Badge className={statusColors[account.status]}>
                              {account.status === 'connected' && <Check className="w-3 h-3 mr-1" />}
                              {account.status === 'error' && <X className="w-3 h-3 mr-1" />}
                              {account.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            <div className="p-2 sm:p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg text-center">
                              <p className="text-lg sm:text-2xl font-bold text-slate-900">
                                {(account.followers_count || 0).toLocaleString()}
                              </p>
                              <p className="text-[10px] sm:text-xs text-slate-600">Followers</p>
                            </div>
                            <div className="p-2 sm:p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg text-center">
                              <p className="text-lg sm:text-2xl font-bold text-slate-900">
                                {Math.floor(Math.random() * 100)}
                              </p>
                              <p className="text-[10px] sm:text-xs text-slate-600">Posts</p>
                            </div>
                          </div>
                          
                          {account.last_synced && (
                            <p className="text-xs text-slate-500">
                              Last synced: {new Date(account.last_synced).toLocaleString()}
                            </p>
                          )}

                          <div className="flex gap-2 pt-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1"
                              onClick={() => syncMutation.mutate(account.id)}
                              disabled={syncMutation.isPending}
                            >
                              <RefreshCw className={`w-4 h-4 mr-1 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
                              Sync
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-red-600 hover:text-red-700"
                              onClick={() => deleteMutation.mutate(account.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Platforms to Connect */}
            {availablePlatforms.length > 0 && (
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">
                  Available Platforms {socialAccounts.length === 0 ? '(Get Started)' : ''}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {availablePlatforms.map(platform => (
                    <Card key={platform.value} className="border-0 shadow-lg hover:shadow-xl transition-all bg-white/80 backdrop-blur overflow-hidden group">
                      <div className={`h-2 bg-gradient-to-r ${platform.color}`} />
                      <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${platform.color} flex items-center justify-center shadow-lg text-3xl`}>
                            {platform.icon}
                          </div>
                          <div>
                            <CardTitle className="text-lg">{platform.label}</CardTitle>
                            <Badge variant="outline" className="mt-1">Not Connected</Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 sm:space-y-4">
                        <p className="text-xs sm:text-sm text-slate-600">{platform.description}</p>
                        
                        <div className="space-y-1.5 sm:space-y-2">
                          <p className="text-xs font-semibold text-slate-700">Features:</p>
                          {platform.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-600">
                              <Check className="w-3 h-3 text-green-600 flex-shrink-0" />
                              {feature}
                            </div>
                          ))}
                        </div>

                        <Button 
                          onClick={() => handleConnectClick(platform)}
                          className={`w-full bg-gradient-to-r ${platform.color} hover:opacity-90 shadow-lg group-hover:shadow-xl transition-all`}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect {platform.label}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {socialAccounts.length === 0 && availablePlatforms.length === 0 && (
              <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
                <CardContent className="text-center py-16">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                    <Plus className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Connect Your Social Media</h3>
                  <p className="text-slate-600 mb-6">Start by connecting your social media accounts to manage all your content in one place</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="comments">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                      Recent Comments
                    </CardTitle>
                    <p className="text-xs sm:text-sm text-slate-600">Manage and respond to comments from all your social accounts</p>
                  </div>
                  <Select value={commentFilter} onValueChange={setCommentFilter}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue placeholder="Filter by platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Platforms</SelectItem>
                      {connectedPlatforms.map(platform => {
                        const config = getPlatformConfig(platform);
                        return (
                          <SelectItem key={platform} value={platform}>
                            {config.icon} {config.label}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {socialAccounts.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 mb-4">Connect social accounts to see comments</p>
                    <Button onClick={() => setShowConnect(true)} variant="outline">
                      Connect Your First Account
                    </Button>
                  </div>
                ) : mockComments.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">No comments yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {mockComments
                      .filter(comment => commentFilter === "all" || comment.platform === commentFilter)
                      .map((comment) => {
                      const platformConfig = getPlatformConfig(comment.platform);
                      return (
                        <div key={comment.id} className="p-3 sm:p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border border-slate-200">
                          <div className="flex items-start gap-2 sm:gap-3 mb-3">
                            <Avatar className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-white shadow">
                              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold text-sm">
                                {comment.author[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-0 mb-1">
                                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                  <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">{comment.author}</p>
                                  <span className="text-lg sm:text-2xl">{platformConfig.icon}</span>
                                  <Badge variant="outline" className="text-[10px] sm:text-xs capitalize">
                                    {comment.platform}
                                  </Badge>
                                </div>
                                <p className="text-[10px] sm:text-xs text-slate-500">
                                  {comment.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-600 italic mb-2 line-clamp-1">On: "{comment.postPreview}"</p>
                              <p className="text-sm sm:text-base text-slate-900 mb-3">{comment.text}</p>
                              <div className="flex items-center gap-4">
                                <button className="flex items-center gap-1 text-sm text-slate-600 hover:text-blue-600 transition-colors">
                                  <ThumbsUp className="w-4 h-4" />
                                  <span>{comment.likes}</span>
                                </button>
                                <button 
                                  onClick={() => setReplyingTo(comment.id)}
                                  className="flex items-center gap-1 text-sm text-slate-600 hover:text-blue-600 transition-colors"
                                >
                                  <Reply className="w-4 h-4" />
                                  <span>Reply</span>
                                </button>
                              </div>

                              {replyingTo === comment.id && (
                                <div className="mt-3 space-y-2">
                                  <Textarea
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Write your reply..."
                                    className="min-h-20 resize-none"
                                  />
                                  <div className="flex gap-2">
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleReply(comment.id)}
                                      className="bg-gradient-to-r from-blue-600 to-purple-600"
                                    >
                                      <Send className="w-3 h-3 mr-1" />
                                      Send Reply
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        setReplyingTo(null);
                                        setReplyText("");
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
              </Card>
              </TabsContent>

              <TabsContent value="auto-replies">
              <AutoRepliesManager organization={organization} socialAccounts={socialAccounts} />
              </TabsContent>
              </Tabs>

        <ConnectAccountDialog
          open={showConnect}
          onOpenChange={setShowConnect}
          platforms={availablePlatforms}
          onPlatformSelect={handleConnectClick}
        />

        <OAuthSimulator
          open={showOAuth}
          onOpenChange={setShowOAuth}
          platform={selectedPlatform}
          organizationId={organization?.id}
          onSuccess={handleOAuthSuccess}
        />
      </div>
    </div>
  );
}