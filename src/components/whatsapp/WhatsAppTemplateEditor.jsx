import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Image as ImageIcon, Video, FileText, Upload, ChevronDown, Smile } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function WhatsAppTemplateEditor({ open, onOpenChange, template, organization }) {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const id = "font-awesome-cdn";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css";
      document.head.appendChild(link);
    }
  }, []);
  const [formData, setFormData] = useState({
    name: "",
    category: "marketing",
    language: "en",
    header: null,
    body: "",
    footer: "",
    buttons: [],
  });

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        category: template.category,
        language: template.language,
        header: template.header,
        body: template.body,
        footer: template.footer || "",
        buttons: template.buttons || [],
      });
    } else {
      setFormData({
        name: "",
        category: "marketing",
        language: "en",
        header: null,
        body: "",
        footer: "",
        buttons: [],
      });
    }
  }, [template, open]);

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (template) {
        return base44.entities.WhatsAppTemplate.update(template.id, data);
      }
      return base44.entities.WhatsAppTemplate.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['whatsappTemplates']);
      onOpenChange(false);
    },
  });

  const handleSave = () => {
    if (!organization || !formData.name || !formData.body) return;

    saveMutation.mutate({
      ...formData,
      organization_id: organization.id,
      status: template ? template.status : 'draft',
    });
  };

  const addButton = (type) => {
    setFormData({
      ...formData,
      buttons: [...formData.buttons, { type, text: "", url: "", phone_number: "" }]
    });
  };

  const updateButton = (index, field, value) => {
    const newButtons = [...formData.buttons];
    newButtons[index][field] = value;
    setFormData({ ...formData, buttons: newButtons });
  };

  const removeButton = (index) => {
    setFormData({
      ...formData,
      buttons: formData.buttons.filter((_, i) => i !== index)
    });
  };

  const addHeader = (type) => {
    setFormData({
      ...formData,
      header: { type, content: "" }
    });
  };

  const handleMediaUpload = async (e, mediaType) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({
        ...formData,
        header: { type: mediaType, content: file_url }
      });
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[95vh] overflow-y-auto w-[95vw] sm:w-full p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>{template ? 'Edit' : 'Create'} WhatsApp Template</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Template Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="welcome_message"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="utility">Utility</SelectItem>
                  <SelectItem value="authentication">Authentication</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Language</Label>
            <Select value={formData.language} onValueChange={(value) => setFormData({ ...formData, language: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="de">German</SelectItem>
                <SelectItem value="pt">Portuguese</SelectItem>
                <SelectItem value="ar">Arabic</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="mb-2 block">Header (Optional)</Label>
            {!formData.header ? (
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => addHeader('text')}>
                  <FileText className="w-4 h-4 mr-2" />
                  Text
                </Button>
                <Button variant="outline" size="sm" onClick={() => addHeader('image')}>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Image URL
                </Button>
                <Button variant="outline" size="sm" onClick={() => addHeader('video')}>
                  <Video className="w-4 h-4 mr-2" />
                  Video URL
                </Button>
                <label className="cursor-pointer">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => handleMediaUpload(e, 'image')} 
                    className="hidden" 
                  />
                  <Button variant="outline" size="sm" asChild disabled={uploading}>
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Image
                    </span>
                  </Button>
                </label>
                <label className="cursor-pointer">
                  <input 
                    type="file" 
                    accept="video/*" 
                    onChange={(e) => handleMediaUpload(e, 'video')} 
                    className="hidden" 
                  />
                  <Button variant="outline" size="sm" asChild disabled={uploading}>
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Video
                    </span>
                  </Button>
                </label>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="capitalize">
                    {formData.header.type}
                  </Badge>
                  {uploading && <span className="text-xs text-blue-600">Uploading...</span>}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={formData.header.content}
                    onChange={(e) => setFormData({ ...formData, header: { ...formData.header, content: e.target.value }})}
                    placeholder={formData.header.type === 'text' ? 'Header text' : 'Media URL'}
                  />
                  <Button variant="outline" size="icon" onClick={() => setFormData({ ...formData, header: null })}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                {formData.header.type !== 'text' && (
                  <div className="flex gap-2">
                    <label className="cursor-pointer flex-1">
                      <input 
                        type="file" 
                        accept={formData.header.type === 'image' ? 'image/*' : 'video/*'} 
                        onChange={(e) => handleMediaUpload(e, formData.header.type)} 
                        className="hidden" 
                      />
                      <Button variant="outline" size="sm" asChild disabled={uploading} className="w-full">
                        <span>
                          <Upload className="w-4 h-4 mr-2" />
                          Replace with Upload
                        </span>
                      </Button>
                    </label>
                  </div>
                )}
                {formData.header.content && formData.header.type === 'image' && (
                  <img src={formData.header.content} alt="Header preview" className="max-w-xs rounded-lg border" />
                )}
              </div>
            )}
          </div>

          <div>
            <Label>Body Text</Label>
            <div className="border rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-ring">
              <div className="flex flex-wrap items-center gap-2 p-2 bg-slate-50 border-b">
                {[
                  { label: "Variables", items: [
                    { char: "{{1}}", label: "Variable 1" },
                    { char: "{{2}}", label: "Variable 2" },
                    { char: "{{3}}", label: "Variable 3" },
                    { char: "{{name}}", label: "Name" },
                    { char: "{{order_id}}", label: "Order ID" },
                    { char: "{{amount}}", label: "Amount" },
                    { char: "{{date}}", label: "Date" },
                    { char: "{{link}}", label: "Link" },
                  ]},
                  { label: "Status", items: [
                    { char: "✅", label: "✅ Check" },
                    { char: "❌", label: "❌ Cross" },
                    { char: "🔴", label: "🔴 Red Circle" },
                    { char: "🟢", label: "🟢 Green Circle" },
                    { char: "🟡", label: "🟡 Yellow Circle" },
                    { char: "⚠️", label: "⚠️ Warning" },
                    { char: "ℹ️", label: "ℹ️ Info" },
                    { char: "🔔", label: "🔔 Bell" },
                  ]},
                  { label: "Expressions", items: [
                    { char: "⭐", label: "⭐ Star" },
                    { char: "❤️", label: "❤️ Heart" },
                    { char: "🔥", label: "🔥 Fire" },
                    { char: "⚡", label: "⚡ Bolt" },
                    { char: "🏆", label: "🏆 Trophy" },
                    { char: "🎁", label: "🎁 Gift" },
                    { char: "👍", label: "👍 Thumbs Up" },
                    { char: "🎉", label: "🎉 Party" },
                    { char: "💡", label: "💡 Idea" },
                    { char: "😊", label: "😊 Smile" },
                  ]},
                  { label: "Business", items: [
                    { char: "🏷️", label: "🏷️ Tag" },
                    { char: "⏰", label: "⏰ Clock" },
                    { char: "📞", label: "📞 Phone" },
                    { char: "✉️", label: "✉️ Envelope" },
                    { char: "📍", label: "📍 Location" },
                    { char: "🛒", label: "🛒 Cart" },
                    { char: "📢", label: "📢 Megaphone" },
                    { char: "📷", label: "📷 Camera" },
                    { char: "➡️", label: "➡️ Arrow Right" },
                    { char: "↔️", label: "↔️ Left-Right" },
                  ]},
                ].map((group) => (
                  <DropdownMenu key={group.label}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-100 transition-colors"
                      >
                        <Smile className="w-3 h-3" />
                        {group.label}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="max-h-60 overflow-y-auto">
                      <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {group.items.map(({ char, label }) => (
                        <DropdownMenuItem
                          key={char}
                          onClick={() => setFormData({ ...formData, body: formData.body + char })}
                          className="cursor-pointer"
                        >
                          {label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ))}
              </div>
              <Textarea
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="Hello {{1}}, your order {{2}} is ready for pickup!"
                className="min-h-32 border-0 rounded-none focus-visible:ring-0"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Use {`{{1}}, {{2}}`} etc. for dynamic variables. Click icons above to insert them.
            </p>
          </div>

          <div>
            <Label>Footer (Optional)</Label>
            <Input
              value={formData.footer}
              onChange={(e) => setFormData({ ...formData, footer: e.target.value })}
              placeholder="Reply STOP to unsubscribe"
            />
          </div>

          <div>
            <Label className="mb-2 block">Buttons (Optional - Max 3)</Label>
            <div className="space-y-2 mb-3">
              {formData.buttons.map((button, index) => (
                <div key={index} className="flex gap-2 items-end p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="flex-1">
                        <Label className="text-xs">Button Text</Label>
                        <Input
                          value={button.text}
                          onChange={(e) => updateButton(index, 'text', e.target.value)}
                          placeholder="Click Here"
                        />
                      </div>
                      <div className="w-full sm:w-32">
                        <Label className="text-xs">Type</Label>
                        <Select value={button.type} onValueChange={(value) => updateButton(index, 'type', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="quick_reply">Quick Reply</SelectItem>
                            <SelectItem value="url">URL</SelectItem>
                            <SelectItem value="phone">Phone</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {button.type === 'url' && (
                      <Input
                        value={button.url}
                        onChange={(e) => updateButton(index, 'url', e.target.value)}
                        placeholder="https://example.com"
                      />
                    )}
                    {button.type === 'phone' && (
                      <Input
                        value={button.phone_number}
                        onChange={(e) => updateButton(index, 'phone_number', e.target.value)}
                        placeholder="+1234567890"
                      />
                    )}
                  </div>
                  <Button variant="outline" size="icon" onClick={() => removeButton(index)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            {formData.buttons.length < 3 && (
              <Button variant="outline" size="sm" onClick={() => addButton('quick_reply')}>
                <Plus className="w-4 h-4 mr-2" />
                Add Button
              </Button>
            )}
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Template Preview</h4>
            <div className="bg-white p-4 rounded-lg border-2 border-blue-200 max-w-md">
              {formData.header && (
                <div className="mb-2 text-sm font-semibold text-slate-600">
                  [{formData.header.type.toUpperCase()}] {formData.header.content}
                </div>
              )}
              <p className="text-slate-900 whitespace-pre-wrap">{formData.body || "Your message will appear here..."}</p>
              {formData.footer && (
                <p className="text-xs text-slate-500 mt-2">{formData.footer}</p>
              )}
              {formData.buttons.length > 0 && (
                <div className="mt-3 space-y-1">
                  {formData.buttons.map((btn, idx) => (
                    <div key={idx} className="text-center py-2 bg-slate-100 rounded text-sm text-blue-600 font-medium">
                      {btn.text || `Button ${idx + 1}`}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleSave} className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600">
              {template ? 'Update' : 'Create'} Template
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}