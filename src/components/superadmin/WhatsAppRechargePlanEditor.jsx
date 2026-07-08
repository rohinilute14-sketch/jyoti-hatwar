import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { X, Plus } from "lucide-react";

export default function WhatsAppRechargePlanEditor({ open, onOpenChange, plan }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: "",
    credits: "",
    price: "",
    price_per_message: "",
    popular: false,
    is_active: true,
    sort_order: 0,
    features: [""]
  });

  useEffect(() => {
    if (plan) {
      setForm({
        name: plan.name || "",
        credits: plan.credits || "",
        price: plan.price || "",
        price_per_message: plan.price_per_message || "",
        popular: plan.popular || false,
        is_active: plan.is_active !== false,
        sort_order: plan.sort_order || 0,
        features: plan.features?.length ? plan.features : [""]
      });
    } else {
      setForm({ name: "", credits: "", price: "", price_per_message: "", popular: false, is_active: true, sort_order: 0, features: [""] });
    }
  }, [plan, open]);

  const saveMutation = useMutation({
    mutationFn: (data) => plan
      ? base44.entities.WhatsAppRechargePlan.update(plan.id, data)
      : base44.entities.WhatsAppRechargePlan.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['whatsappRechargePlans']);
      onOpenChange(false);
    }
  });

  const handleSave = () => {
    saveMutation.mutate({
      ...form,
      credits: Number(form.credits),
      price: Number(form.price),
      sort_order: Number(form.sort_order),
      features: form.features.filter(f => f.trim())
    });
  };

  const updateFeature = (i, val) => {
    const updated = [...form.features];
    updated[i] = val;
    setForm({ ...form, features: updated });
  };

  const addFeature = () => setForm({ ...form, features: [...form.features, ""] });
  const removeFeature = (i) => setForm({ ...form, features: form.features.filter((_, idx) => idx !== i) });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? "Edit Recharge Plan" : "Create Recharge Plan"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Plan Name</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Starter" />
            </div>
            <div>
              <Label>Sort Order</Label>
              <Input type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Credits</Label>
              <Input type="number" value={form.credits} onChange={e => setForm({ ...form, credits: e.target.value })} placeholder="500" />
            </div>
            <div>
              <Label>Price ($)</Label>
              <Input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="9.99" />
            </div>
          </div>
          <div>
            <Label>Price Per Message (display)</Label>
            <Input value={form.price_per_message} onChange={e => setForm({ ...form, price_per_message: e.target.value })} placeholder="0.02" />
          </div>
          <div className="flex items-center justify-between">
            <Label>Mark as Popular</Label>
            <Switch checked={form.popular} onCheckedChange={v => setForm({ ...form, popular: v })} />
          </div>
          <div className="flex items-center justify-between">
            <Label>Active</Label>
            <Switch checked={form.is_active} onCheckedChange={v => setForm({ ...form, is_active: v })} />
          </div>
          <div>
            <Label>Features</Label>
            <div className="space-y-2 mt-1">
              {form.features.map((f, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={f} onChange={e => updateFeature(i, e.target.value)} placeholder="Feature description" />
                  <Button variant="ghost" size="icon" onClick={() => removeFeature(i)}><X className="w-4 h-4" /></Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addFeature}><Plus className="w-4 h-4 mr-1" />Add Feature</Button>
            </div>
          </div>
          <Button onClick={handleSave} disabled={saveMutation.isPending} className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
            {saveMutation.isPending ? "Saving..." : plan ? "Update Plan" : "Create Plan"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}