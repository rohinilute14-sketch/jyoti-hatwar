import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Trash2, Pencil, Zap, MessageCircle, X } from "lucide-react";

const PLATFORM_OPTIONS = [
  { value: "facebook", label: "Facebook", icon: "📘" },
  { value: "instagram", label: "Instagram", icon: "📷" },
  { value: "twitter", label: "Twitter/X", icon: "🐦" },
  { value: "linkedin", label: "LinkedIn", icon: "💼" },
  { value: "tiktok", label: "TikTok", icon: "🎵" },
  { value: "youtube", label: "YouTube", icon: "🎥" },
];

const EMPTY_FORM = {
  name: "",
  platforms: [],
  trigger_type: "keyword",
  keywords: [],
  reply_message: "",
  is_active: true,
};

export default function AutoRepliesManager({ organization, socialAccounts }) {
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [keywordInput, setKeywordInput] = useState("");

  const connectedPlatforms = socialAccounts.map((a) => a.platform);

  const { data: rules = [] } = useQuery({
    queryKey: ["autoReplies", organization?.id],
    queryFn: () => base44.entities.AutoReply.filter({ organization_id: organization.id }),
    enabled: !!organization,
  });

  const saveMutation = useMutation({
    mutationFn: (data) =>
      editing
        ? base44.entities.AutoReply.update(editing.id, data)
        : base44.entities.AutoReply.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(["autoReplies"]);
      setShowDialog(false);
      setEditing(null);
      setForm(EMPTY_FORM);
    },
    onError: (error) => {
      console.error('Error saving auto reply rule:', error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.AutoReply.delete(id),
    onSuccess: () => queryClient.invalidateQueries(["autoReplies"]),
    onError: (error) => {
      console.error('Error deleting auto reply rule:', error);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }) => base44.entities.AutoReply.update(id, { is_active }),
    onSuccess: () => queryClient.invalidateQueries(["autoReplies"]),
    onError: (error) => {
      console.error('Error toggling auto reply rule:', error);
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setKeywordInput("");
    setShowDialog(true);
  };

  const openEdit = (rule) => {
    setEditing(rule);
    setForm({
      name: rule.name,
      platforms: rule.platforms || [],
      trigger_type: rule.trigger_type,
      keywords: rule.keywords || [],
      reply_message: rule.reply_message,
      is_active: rule.is_active,
    });
    setKeywordInput("");
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!form.name || !form.reply_message) return;
    saveMutation.mutate({ ...form, organization_id: organization.id });
  };

  const addKeyword = () => {
    const kw = keywordInput.trim();
    if (kw && !form.keywords.includes(kw)) {
      setForm({ ...form, keywords: [...form.keywords, kw] });
    }
    setKeywordInput("");
  };

  const removeKeyword = (kw) => {
    setForm({ ...form, keywords: form.keywords.filter((k) => k !== kw) });
  };

  const togglePlatform = (platform) => {
    const next = form.platforms.includes(platform)
      ? form.platforms.filter((p) => p !== platform)
      : [...form.platforms, platform];
    setForm({ ...form, platforms: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Auto Replies</h2>
          <p className="text-sm text-slate-500">Automatically reply to comments and messages on your posts</p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-gradient-to-r from-blue-600 to-purple-600"
          disabled={connectedPlatforms.length === 0}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Rule
        </Button>
      </div>

      {connectedPlatforms.length === 0 ? (
        <Card className="border-0 shadow-lg">
          <CardContent className="py-16 text-center">
            <MessageCircle className="w-14 h-14 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Connect social accounts first to create auto reply rules</p>
          </CardContent>
        </Card>
      ) : rules.length === 0 ? (
        <Card className="border-0 shadow-lg">
          <CardContent className="py-16 text-center">
            <Zap className="w-14 h-14 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700 mb-2">No auto reply rules yet</h3>
            <p className="text-slate-500 mb-4">Create rules to automatically respond to comments and messages</p>
            <Button onClick={openCreate} className="bg-gradient-to-r from-blue-600 to-purple-600">
              <Plus className="w-4 h-4 mr-2" /> Create First Rule
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rules.map((rule) => (
            <Card key={rule.id} className="border-0 shadow-md bg-white/80">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-slate-900">{rule.name}</h3>
                      <Badge variant={rule.is_active ? "default" : "secondary"} className={rule.is_active ? "bg-green-500" : ""}>
                        {rule.is_active ? "Active" : "Inactive"}
                      </Badge>
                      <Badge variant="outline" className="capitalize text-xs">{rule.trigger_type.replace("_", " ")}</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-2 line-clamp-1">"{rule.reply_message}"</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {(rule.platforms || []).map((p) => {
                        const cfg = PLATFORM_OPTIONS.find((o) => o.value === p);
                        return cfg ? (
                          <span key={p} className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">
                            {cfg.icon} {cfg.label}
                          </span>
                        ) : null;
                      })}
                      {rule.trigger_type === "keyword" && (rule.keywords || []).map((kw) => (
                        <Badge key={kw} variant="outline" className="text-xs">{kw}</Badge>
                      ))}
                    </div>
                    {rule.reply_count > 0 && (
                      <p className="text-xs text-slate-400 mt-1">{rule.reply_count} replies sent</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Switch
                      checked={rule.is_active}
                      onCheckedChange={(val) => toggleMutation.mutate({ id: rule.id, is_active: val })}
                    />
                    <Button variant="ghost" size="icon" onClick={() => openEdit(rule)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => deleteMutation.mutate(rule.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit" : "Create"} Auto Reply Rule</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Rule Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Welcome new commenters"
              />
            </div>

            <div>
              <Label className="mb-2 block">Apply to Platforms</Label>
              <div className="flex flex-wrap gap-2">
                {PLATFORM_OPTIONS.filter((p) => connectedPlatforms.includes(p.value)).map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => togglePlatform(p.value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${
                      form.platforms.includes(p.value)
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-700 border-slate-300 hover:border-blue-400"
                    }`}
                  >
                    <span>{p.icon}</span> {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Trigger</Label>
              <Select value={form.trigger_type} onValueChange={(val) => setForm({ ...form, trigger_type: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="keyword">Keyword match</SelectItem>
                  <SelectItem value="all_comments">All comments</SelectItem>
                  <SelectItem value="all_messages">All messages</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {form.trigger_type === "keyword" && (
              <div>
                <Label>Keywords</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addKeyword())}
                    placeholder="Type a keyword and press Enter"
                  />
                  <Button type="button" variant="outline" onClick={addKeyword}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.keywords.map((kw) => (
                    <Badge key={kw} variant="secondary" className="gap-1 pr-1">
                      {kw}
                      <button onClick={() => removeKeyword(kw)} className="hover:text-red-500 ml-1">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div>
              <Label>Reply Message</Label>
              <Textarea
                value={form.reply_message}
                onChange={(e) => setForm({ ...form, reply_message: e.target.value })}
                placeholder="Thank you for your comment! We'll get back to you soon."
                className="min-h-24"
              />
            </div>

            <div className="flex items-center gap-3">
              <Switch
                checked={form.is_active}
                onCheckedChange={(val) => setForm({ ...form, is_active: val })}
              />
              <Label>Active</Label>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending || !form.name || !form.reply_message}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
              >
                {editing ? "Update" : "Create"} Rule
              </Button>
              <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}