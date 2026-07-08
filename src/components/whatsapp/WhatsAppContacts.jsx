import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Upload, User, Phone, Tag } from "lucide-react";

export default function WhatsAppContacts({ contacts, organization }) {
  const queryClient = useQueryClient();
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", phone_number: "", tags: [] });
  const [tagInput, setTagInput] = useState("");

  const createContactMutation = useMutation({
    mutationFn: (data) => base44.entities.WhatsAppContact.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['whatsappContacts']);
      setShowAddContact(false);
      setNewContact({ name: "", phone_number: "", tags: [] });
    },
  });

  const handleAddContact = () => {
    if (!organization || !newContact.phone_number) return;
    createContactMutation.mutate({
      ...newContact,
      organization_id: organization.id,
      opt_in: true,
    });
  };

  const addTag = () => {
    if (tagInput && !newContact.tags.includes(tagInput)) {
      setNewContact({ ...newContact, tags: [...newContact.tags, tagInput] });
      setTagInput("");
    }
  };

  return (
    <>
      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <CardTitle className="text-lg sm:text-xl">WhatsApp Contacts ({contacts.length})</CardTitle>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                <Upload className="w-4 h-4 mr-2" />
                Import CSV
              </Button>
              <Button onClick={() => setShowAddContact(true)} className="bg-gradient-to-r from-green-600 to-emerald-600 flex-1 sm:flex-none">
                <Plus className="w-4 h-4 mr-2" />
                Add Contact
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {contacts.length === 0 ? (
            <div className="text-center py-12">
              <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 mb-4">No contacts yet</p>
              <Button onClick={() => setShowAddContact(true)} variant="outline">
                Add Your First Contact
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {contacts.map(contact => (
                <div key={contact.id} className="p-4 border-2 border-slate-200 rounded-xl hover:border-green-500 transition-all active:scale-95">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-bold">
                      {contact.name?.[0]?.toUpperCase() || 'C'}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">{contact.name || 'Unknown'}</h3>
                      <p className="text-sm text-slate-600 flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {contact.phone_number}
                      </p>
                    </div>
                  </div>
                  {contact.tags && contact.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {contact.tags.map((tag, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 flex justify-between items-center">
                    <Badge className={contact.opt_in ? 'bg-green-500' : 'bg-red-500'}>
                      {contact.opt_in ? 'Opted In' : 'Opted Out'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showAddContact} onOpenChange={setShowAddContact}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add WhatsApp Contact</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Contact Name</Label>
              <Input
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div>
              <Label>Phone Number (with country code)</Label>
              <Input
                value={newContact.phone_number}
                onChange={(e) => setNewContact({ ...newContact, phone_number: e.target.value })}
                placeholder="+1234567890"
              />
            </div>
            <div>
              <Label>Tags (Optional)</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="customer, vip, lead"
                />
                <Button onClick={addTag} variant="outline">Add</Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {newContact.tags.map((tag, idx) => (
                  <Badge key={idx} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            <Button onClick={handleAddContact} className="w-full bg-gradient-to-r from-green-600 to-emerald-600">
              Add Contact
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}