import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  Upload, 
  Calendar as CalendarIcon,
  X,
  Hash,
  Image as ImageIcon,
  Send,
  Bold,
  Link as LinkIcon
} from "lucide-react";
import { format } from "date-fns";

export default function Posts() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [showComposer, setShowComposer] = useState(false);
  const [newPost, setNewPost] = useState({
    content: "",
    description: "",
    link: "",
    title: "",
    playlist: "",
    playlist_action: null,
    playlist_name: "",
    playlist_description: "",
    playlist_privacy: "public",
    platforms: [],
    scheduled_time: "",
    hashtags: [],
    media_urls: [],
    thumbnail_url: ""
  });
  const [hashtagInput, setHashtagInput] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [thumbnailProgress, setThumbnailProgress] = useState(0);
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);
  const textareaRef = React.useRef(null);
  const descriptionRef = React.useRef(null);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkField, setLinkField] = useState("content"); // 'content' or 'description'

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      if (currentUser.organization_id) {
        const orgs = await base44.entities.Organization.filter({ id: currentUser.organization_id });
        if (orgs.length > 0) setOrganization(orgs[0]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['posts', organization?.id],
    queryFn: () => organization ? base44.entities.Post.filter({ organization_id: organization.id }, '-created_date') : [],
    enabled: !!organization,
  });

  const { data: socialAccounts = [] } = useQuery({
    queryKey: ['socialAccounts', organization?.id],
    queryFn: () => organization ? base44.entities.SocialAccount.filter({ organization_id: organization.id }) : [],
    enabled: !!organization,
  });

  const createPostMutation = useMutation({
    mutationFn: (postData) => base44.entities.Post.create(postData),
    onSuccess: () => {
      queryClient.invalidateQueries(['posts']);
      setShowComposer(false);
      resetForm();
    },
  });

  const resetForm = () => {
    setNewPost({
      content: "",
      description: "",
      link: "",
      title: "",
      playlist: "",
      playlist_action: null,
      playlist_name: "",
      playlist_description: "",
      playlist_privacy: "public",
      platforms: [],
      scheduled_time: "",
      hashtags: [],
      media_urls: [],
      thumbnail_url: ""
    });
    setHashtagInput("");
  };

  const handleCreatePost = (publishNow = false) => {
    if (!organization || !newPost.content) return;
    
    createPostMutation.mutate({
      ...newPost,
      organization_id: organization.id,
      author_email: user.email,
      status: publishNow ? 'published' : (newPost.scheduled_time ? 'scheduled' : 'draft')
    });
  };

  const togglePlatform = (platform) => {
    setNewPost(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  const addHashtag = () => {
    if (hashtagInput && !newPost.hashtags.includes(hashtagInput)) {
      setNewPost(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, hashtagInput]
      }));
      setHashtagInput("");
    }
  };

  const removeHashtag = (tag) => {
    setNewPost(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(h => h !== tag)
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingMedia(true);
    setUploadProgress(0);
    
    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);
    
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setUploadProgress(100);
      setNewPost(prev => ({
        ...prev,
        media_urls: [...prev.media_urls, file_url]
      }));
      setTimeout(() => {
        setUploadingMedia(false);
        setUploadProgress(0);
      }, 500);
    } catch (error) {
      console.error("Upload error:", error);
      setUploadingMedia(false);
      setUploadProgress(0);
    } finally {
      clearInterval(progressInterval);
    }
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingThumbnail(true);
    setThumbnailProgress(0);
    
    const progressInterval = setInterval(() => {
      setThumbnailProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);
    
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setThumbnailProgress(100);
      setNewPost(prev => ({
        ...prev,
        thumbnail_url: file_url
      }));
      setTimeout(() => {
        setUploadingThumbnail(false);
        setThumbnailProgress(0);
      }, 500);
    } catch (error) {
      console.error("Upload error:", error);
      setUploadingThumbnail(false);
      setThumbnailProgress(0);
    } finally {
      clearInterval(progressInterval);
    }
  };

  const handleBoldText = (field) => {
    const textarea = field === 'content' ? textareaRef.current : descriptionRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const fieldValue = field === 'content' ? newPost.content : newPost.description;
    const selectedText = fieldValue.substring(start, end);
    
    if (selectedText) {
      const before = fieldValue.substring(0, start);
      const after = fieldValue.substring(end);
      const newValue = `${before}**${selectedText}**${after}`;
      
      setNewPost({ ...newPost, [field]: newValue });
      
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + 2, end + 2);
      }, 0);
    }
  };

  const handleAddLink = (field) => {
    const textarea = field === 'content' ? textareaRef.current : descriptionRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    
    if (selectedText) {
      setLinkField(field);
      setShowLinkDialog(true);
    }
  };

  const handleInsertLink = () => {
    const textarea = linkField === 'content' ? textareaRef.current : descriptionRef.current;
    if (!textarea || !linkUrl) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const fieldValue = linkField === 'content' ? newPost.content : newPost.description;
    
    if (selectedText) {
      const before = fieldValue.substring(0, start);
      const after = fieldValue.substring(end);
      const newValue = `${before}[${selectedText}](${linkUrl})${after}`;
      
      setNewPost({ ...newPost, [linkField]: newValue });
      setShowLinkDialog(false);
      setLinkUrl("");
      
      setTimeout(() => {
        textarea.focus();
      }, 0);
    }
  };

  const platforms = ['facebook', 'instagram', 'twitter', 'linkedin', 'tiktok', 'youtube', 'threads', 'pinterest', 'bluesky', 'mastodon', 'google_business', 'whatsapp'];
  const platformColors = {
    facebook: 'bg-blue-500',
    instagram: 'bg-pink-500',
    twitter: 'bg-sky-500',
    linkedin: 'bg-blue-700',
    tiktok: 'bg-black',
    youtube: 'bg-red-600',
    threads: 'bg-slate-800',
    pinterest: 'bg-red-600',
    bluesky: 'bg-sky-500',
    mastodon: 'bg-purple-600',
    google_business: 'bg-green-500',
    whatsapp: 'bg-green-600'
  };

  const draftPosts = posts.filter(p => p.status === 'draft');
  const scheduledPosts = posts.filter(p => p.status === 'scheduled');
  const publishedPosts = posts.filter(p => p.status === 'published');

  return (
    <div className="p-2 sm:p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-1 sm:mb-2">Posts</h1>
            <p className="text-xs sm:text-sm lg:text-base text-slate-600">Create and manage your social media content</p>
          </div>
          <Button 
            onClick={() => setShowComposer(!showComposer)}
            size="lg"
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg h-10 sm:h-11"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
            New Post
          </Button>
        </div>

        {showComposer && (
          <>
          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="flex items-center justify-between text-base sm:text-lg">
                <span>Create Post</span>
                <Button variant="ghost" size="icon" onClick={() => setShowComposer(false)} className="h-8 w-8">
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm">Content</Label>
                  <div className="flex gap-1 sm:gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleBoldText('content')}
                      title="Make text bold"
                      className="h-8 px-2 sm:px-3"
                    >
                      <Bold className="w-3 h-3 sm:w-4 sm:h-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddLink('content')}
                      title="Add link to selected text"
                      className="h-8 px-2 sm:px-3"
                    >
                      <LinkIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  ref={textareaRef}
                  value={newPost.content}
                  onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                  placeholder="What's on your mind?"
                  className="min-h-24 sm:min-h-32 text-sm sm:text-base resize-none"
                />
                <p className="text-xs sm:text-sm text-slate-500 mt-1">{newPost.content.length} characters</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm">Description (Optional)</Label>
                  <div className="flex gap-1 sm:gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleBoldText('description')}
                      title="Make text bold"
                      className="h-8 px-2 sm:px-3"
                    >
                      <Bold className="w-3 h-3 sm:w-4 sm:h-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddLink('description')}
                      title="Add link to selected text"
                      className="h-8 px-2 sm:px-3"
                    >
                      <LinkIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  ref={descriptionRef}
                  value={newPost.description}
                  onChange={(e) => setNewPost({...newPost, description: e.target.value})}
                  placeholder="Add a description or additional context..."
                  className="min-h-20 sm:min-h-24 text-sm sm:text-base resize-none"
                />
              </div>

              <div>
                <Label className="flex items-center gap-2 text-sm">
                  <LinkIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  Link (Optional)
                </Label>
                <Input
                  type="url"
                  value={newPost.link}
                  onChange={(e) => setNewPost({...newPost, link: e.target.value})}
                  placeholder="https://example.com"
                  className="text-sm sm:text-base h-9 sm:h-10"
                />
                {newPost.link && (
                  <a 
                    href={newPost.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                  >
                    Preview link →
                  </a>
                )}
              </div>

              <div>
                <Label className="mb-2 block text-sm">Select Platforms</Label>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {platforms.map(platform => (
                    <button
                      key={platform}
                      onClick={() => togglePlatform(platform)}
                      className={`px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                        newPost.platforms.includes(platform)
                          ? `${platformColors[platform]} text-white shadow-lg scale-105`
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95'
                      }`}
                    >
                      {platform}
                    </button>
                  ))}
                </div>
                </div>

                {newPost.platforms.includes('youtube') && (
                  <>
                    <div>
                      <Label className="text-sm">YouTube Video Title</Label>
                      <Input
                        value={newPost.title}
                        onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                        placeholder="Enter video title"
                        className="text-sm sm:text-base h-9 sm:h-10 mt-1"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label className="text-sm">Playlist Options</Label>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        <Button
                          type="button"
                          variant={newPost.playlist_action === 'existing' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setNewPost({...newPost, playlist_action: 'existing'})}
                          className="text-xs h-8 px-2.5 sm:px-3"
                        >
                          Add to Existing
                        </Button>
                        <Button
                          type="button"
                          variant={newPost.playlist_action === 'create' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setNewPost({...newPost, playlist_action: 'create'})}
                          className="text-xs h-8 px-2.5 sm:px-3"
                        >
                          Create New
                        </Button>
                        <Button
                          type="button"
                          variant={!newPost.playlist_action ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setNewPost({...newPost, playlist_action: null})}
                          className="text-xs h-8 px-2.5 sm:px-3"
                        >
                          No Playlist
                        </Button>
                      </div>

                      {newPost.playlist_action === 'existing' && (
                        <div>
                          <Input
                            value={newPost.playlist}
                            onChange={(e) => setNewPost({...newPost, playlist: e.target.value})}
                            placeholder="Enter existing playlist ID"
                            className="text-sm sm:text-base h-9 sm:h-10"
                          />
                        </div>
                      )}

                      {newPost.playlist_action === 'create' && (
                        <div className="space-y-2.5 sm:space-y-3 p-2.5 sm:p-3 bg-slate-50 rounded-lg">
                          <div>
                            <Label className="text-xs sm:text-sm">Playlist Name</Label>
                            <Input
                              value={newPost.playlist_name}
                              onChange={(e) => setNewPost({...newPost, playlist_name: e.target.value})}
                              placeholder="My New Playlist"
                              className="text-sm sm:text-base mt-1 h-9 sm:h-10"
                            />
                          </div>
                          <div>
                            <Label className="text-xs sm:text-sm">Description (Optional)</Label>
                            <Textarea
                              value={newPost.playlist_description}
                              onChange={(e) => setNewPost({...newPost, playlist_description: e.target.value})}
                              placeholder="Describe your playlist..."
                              className="text-sm sm:text-base mt-1 min-h-16 sm:min-h-20"
                            />
                          </div>
                          <div>
                            <Label className="text-sm">Privacy</Label>
                            <Select 
                              value={newPost.playlist_privacy || 'public'} 
                              onValueChange={(value) => setNewPost({...newPost, playlist_privacy: value})}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="public">Public</SelectItem>
                                <SelectItem value="private">Private</SelectItem>
                                <SelectItem value="unlisted">Unlisted</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div>
                <Label className="text-sm">Hashtags</Label>
                <div className="flex gap-1.5 sm:gap-2 mb-2 mt-1">
                  <div className="relative flex-1">
                    <Hash className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                    <Input
                      value={hashtagInput}
                      onChange={(e) => setHashtagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                      placeholder="Add hashtag"
                      className="pl-7 sm:pl-9 text-sm sm:text-base h-9 sm:h-10"
                    />
                  </div>
                  <Button onClick={addHashtag} variant="outline" className="text-xs sm:text-sm h-9 sm:h-10 px-3 sm:px-4">Add</Button>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {newPost.hashtags.map((tag, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs sm:text-sm">
                      #{tag}
                      <button onClick={() => removeHashtag(tag)} className="ml-1.5 sm:ml-2">
                        <X className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm">Schedule Time (Optional)</Label>
                <div className="relative mt-1">
                  <CalendarIcon className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 text-slate-400" />
                  <Input
                    type="datetime-local"
                    value={newPost.scheduled_time}
                    onChange={(e) => setNewPost({...newPost, scheduled_time: e.target.value})}
                    className="pl-7 sm:pl-9 text-xs sm:text-sm h-9 sm:h-10"
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm">Media (Optional)</Label>
                <label className="mt-2 flex items-center justify-center w-full h-24 sm:h-32 border-2 border-dashed border-slate-300 rounded-xl hover:border-blue-500 active:border-blue-600 cursor-pointer transition-colors">
                  <input type="file" accept="image/*,video/*" onChange={handleImageUpload} className="hidden" disabled={uploadingMedia} />
                  <div className="text-center px-2">
                    <ImageIcon className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400 mx-auto mb-1 sm:mb-2" />
                    <p className="text-xs sm:text-sm text-slate-600">
                      {uploadingMedia ? 'Uploading...' : 'Tap to upload'}
                    </p>
                  </div>
                </label>

                {uploadingMedia && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Uploading media...</span>
                      <span className="text-blue-600 font-medium">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}

                {newPost.media_urls.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {newPost.media_urls.map((url, idx) => (
                      <div key={idx} className="relative aspect-square rounded-lg overflow-hidden">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
                </div>

                {newPost.platforms.includes('youtube') && (
                <div>
                  <Label className="text-sm">YouTube Thumbnail (Optional)</Label>
                  <label className="mt-2 flex items-center justify-center w-full h-24 sm:h-32 border-2 border-dashed border-slate-300 rounded-xl hover:border-red-500 active:border-red-600 cursor-pointer transition-colors">
                    <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" disabled={uploadingThumbnail} />
                    <div className="text-center px-2">
                      <ImageIcon className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400 mx-auto mb-1 sm:mb-2" />
                      <p className="text-xs sm:text-sm text-slate-600">
                        {uploadingThumbnail ? 'Uploading...' : 'Tap to upload thumbnail'}
                      </p>
                    </div>
                  </label>

                  {uploadingThumbnail && (
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Uploading thumbnail...</span>
                        <span className="text-red-600 font-medium">{thumbnailProgress}%</span>
                      </div>
                      <Progress value={thumbnailProgress} className="h-2" />
                    </div>
                  )}

                  {newPost.thumbnail_url && (
                    <div className="mt-3">
                      <img src={newPost.thumbnail_url} alt="Thumbnail" className="w-full max-w-xs rounded-lg border" />
                    </div>
                  )}
                </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Button 
                  onClick={() => handleCreatePost(false)}
                  disabled={!newPost.content || newPost.platforms.length === 0}
                  variant="outline"
                  className="flex-1 h-10 sm:h-11 text-xs sm:text-sm"
                >
                  {newPost.scheduled_time ? 'Schedule Post' : 'Save as Draft'}
                </Button>
                <Button 
                  onClick={() => handleCreatePost(true)}
                  disabled={!newPost.content || newPost.platforms.length === 0}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 h-10 sm:h-11 text-xs sm:text-sm"
                >
                  <Send className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Publish Now
                </Button>
              </div>
              </CardContent>
              </Card>

              <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
              <DialogContent className="w-[95vw] sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg">Add Link</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label className="text-sm">URL</Label>
                  <Input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://example.com"
                    onKeyPress={(e) => e.key === 'Enter' && handleInsertLink()}
                    className="text-sm sm:text-base h-9 sm:h-10 mt-1"
                  />
                </div>
              </div>
              <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button variant="outline" onClick={() => {
                  setShowLinkDialog(false);
                  setLinkUrl("");
                }} className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
                  Cancel
                </Button>
                <Button onClick={handleInsertLink} disabled={!linkUrl} className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
                  Insert Link
                </Button>
              </DialogFooter>
              </DialogContent>
              </Dialog>
              </>
              )}

        <Tabs defaultValue="all" className="space-y-4 sm:space-y-6">
          <TabsList className="bg-white shadow-md w-full justify-start overflow-x-auto flex-nowrap h-auto p-1">
            <TabsTrigger value="all" className="text-xs sm:text-sm whitespace-nowrap px-2.5 sm:px-4 h-8 sm:h-9">All ({posts.length})</TabsTrigger>
            <TabsTrigger value="draft" className="text-xs sm:text-sm whitespace-nowrap px-2.5 sm:px-4 h-8 sm:h-9">Drafts ({draftPosts.length})</TabsTrigger>
            <TabsTrigger value="scheduled" className="text-xs sm:text-sm whitespace-nowrap px-2.5 sm:px-4 h-8 sm:h-9">Scheduled ({scheduledPosts.length})</TabsTrigger>
            <TabsTrigger value="published" className="text-xs sm:text-sm whitespace-nowrap px-2.5 sm:px-4 h-8 sm:h-9">Published ({publishedPosts.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <PostsList posts={posts} isLoading={isLoading} />
          </TabsContent>
          <TabsContent value="draft">
            <PostsList posts={draftPosts} isLoading={isLoading} />
          </TabsContent>
          <TabsContent value="scheduled">
            <PostsList posts={scheduledPosts} isLoading={isLoading} />
          </TabsContent>
          <TabsContent value="published">
            <PostsList posts={publishedPosts} isLoading={isLoading} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function PostsList({ posts, isLoading }) {
  if (isLoading) return <div className="text-center py-6 sm:py-8 text-sm sm:text-base">Loading...</div>;
  if (posts.length === 0) return (
    <div className="text-center py-8 sm:py-12">
      <p className="text-sm sm:text-base text-slate-500">No posts found</p>
    </div>
  );

  const linkifyText = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    
    return parts.map((part, index) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
      {posts.map(post => (
        <Card key={post.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white/80 backdrop-blur">
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-start justify-between gap-2">
              <Badge className={`text-xs ${
                post.status === 'published' ? 'bg-green-500' :
                post.status === 'scheduled' ? 'bg-blue-500' :
                'bg-slate-400'
              }`}>
                {post.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 sm:space-y-3 p-3 sm:p-4 lg:p-6 pt-0">
            <p className="text-sm sm:text-base text-slate-900 line-clamp-3">
              {linkifyText(post.content)}
            </p>
            {post.description && (
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                {linkifyText(post.description)}
              </p>
            )}
            {post.link && (
              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
              >
                <LinkIcon className="w-3 h-3" />
                View Link
              </a>
            )}
            {post.scheduled_time && (
              <p className="text-xs sm:text-sm text-slate-600">
                📅 {format(new Date(post.scheduled_time), "MMM d, yyyy 'at' h:mm a")}
              </p>
            )}
            <div className="flex flex-wrap gap-1">
              {post.platforms?.slice(0, 3).map((platform, idx) => (
                <Badge key={idx} variant="secondary" className="text-[10px] sm:text-xs">{platform}</Badge>
              ))}
              {post.platforms?.length > 3 && (
                <Badge variant="secondary" className="text-[10px] sm:text-xs">+{post.platforms.length - 3}</Badge>
              )}
            </div>
            {post.status === 'published' && post.engagement && (
              <div className="flex gap-2 sm:gap-3 lg:gap-4 text-xs sm:text-sm text-slate-600 pt-2 border-t">
                <span>❤️ {post.engagement.likes || 0}</span>
                <span>💬 {post.engagement.comments || 0}</span>
                <span>🔄 {post.engagement.shares || 0}</span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}