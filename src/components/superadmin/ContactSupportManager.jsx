import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { MessageCircle, Mail, Phone, Edit2, Trash2, Plus } from "lucide-react";

const typeIcons = { email: Mail, phone: Phone, whatsapp: MessageCircle };
const typeColors = { email: "bg-blue-100 text-blue-600", phone: "bg-purple-100 text-purple-600", whatsapp: "bg-green-100 text-green-600" };

const defaultForm = { type: "email", label: "", value: "", description: "", is_active: true, sort_order: 0 };

export default function ContactSupportManager() {
  const queryClient = useQueryClient();
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);

  const { data: contacts = [] } = useQuery({
    queryKey: ["contactSupportConfig"],
    queryFn: () => base44.entities.ContactSupportConfig.list("sort_order"),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editing
      ? base44.entities.ContactSupportConfig.update(editing.id, data)
      : base44.entities.ContactSupportConfig.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(["contactSupportConfig"]);
      setShowEditor(false);
      setEditing(null);
      setForm(defaultForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ContactSupportConfig.delete(id),
    onSuccess: () => queryClient.invalidateQueries(["contactSupportConfig"]),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }) => base44.entities.ContactSupportConfig.update(id, { is_active }),
    onSuccess: () => queryClient.invalidateQueries(["contactSupportConfig"]),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(defaultForm);
    setShowEditor(true);
  };

  const openEdit = (contact) => {
    setEditing(contact);
    setForm({ type: contact.type, label: contact.label, value: contact.value, description: contact.description || "", is_active: contact.is_active ?? true, sort_order: contact.sort_order || 0 });
    setShowEditor(true);
  };

  return (
    <>
      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Contact Support Options ({contacts.length})</CardTitle>
            <Button onClick={openCreate} className="bg-gradient-to-r from-blue-600 to-purple-600">
              <Plus className="w-4 h-4 mr-1" /> Add Option
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {contacts.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p>No contact options yet. Add one to show in the support widget.</p>
            </div>
          ) : (
            <div className="space-y-3">
            {contacts.map((contact) => {
            const Icon = typeIcons[contact.type] || MessageCircle;
            return (
            <div key={contact.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${typeColors[contact.type]}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{contact.label}</p>
                  <p className="text-sm text-slate-500 break-all">{contact.value}</p>
                  {contact.description && <p className="text-xs text-slate-400">{contact.description}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <Badge className={contact.is_active ? "bg-green-500" : "bg-slate-400"}>
                  {contact.is_active ? "Active" : "Inactive"}
                </Badge>
                <Switch
                  checked={contact.is_active ?? true}
                  onCheckedChange={(val) => toggleMutation.mutate({ id: contact.id, is_active: val })}
                />
                <Button variant="outline" size="sm" onClick={() => openEdit(contact)}>
                  <Edit2 className="w-3 h-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => confirm("Delete this contact option?") && deleteMutation.mutate(contact.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
            );
            })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Contact Option" : "Add Contact Option"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(val) => setForm({ ...form, type: val })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Label</Label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Email Support" />
            </div>
            <div>
              <Label>Value {form.type === "email" ? "(email address)" : form.type === "whatsapp" ? "(phone number with country code)" : "(phone number)"}</Label>
              <Input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder={form.type === "email" ? "support@example.com" : "+1234567890"} />
            </div>
            <div>
              <Label>Description (shown under label)</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. We reply within 24 hours" />
            </div>
            <div>
              <Label>Sort Order</Label>
              <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={form.is_active} onCheckedChange={(val) => setForm({ ...form, is_active: val })} />
              <Label>Active (visible in widget)</Label>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowEditor(false)}>Cancel</Button>
              <Button
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
                disabled={!form.label || !form.value}
                onClick={() => saveMutation.mutate(form)}
              >
                {editing ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}