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
import { Switch } from "@/components/ui/switch";
import { Plus, X, Save } from "lucide-react";

export default function PricingPlanEditor({ open, onOpenChange, plan }) {
  const queryClient = useQueryClient();
  const [planData, setPlanData] = useState({
    name: "",
    slug: "",
    price: 0,
    annual_price: 0,
    features: [],
    limits: {
      posts_per_month: 0,
      social_accounts: 0,
      team_members: 0,
      workspaces: 1
    },
    has_image_editor: false,
    has_graphic_design: false,
    is_active: true,
    popular: false
  });
  const [featureInput, setFeatureInput] = useState("");

  useEffect(() => {
    if (plan) {
      setPlanData({
        name: plan.name || "",
        slug: plan.slug || "",
        price: plan.price || 0,
        annual_price: plan.annual_price || 0,
        features: plan.features || [],
        limits: plan.limits || {
          posts_per_month: 0,
          social_accounts: 0,
          team_members: 0,
          workspaces: 1
        },
        has_image_editor: plan.has_image_editor || false,
        has_graphic_design: plan.has_graphic_design || false,
        is_active: plan.is_active ?? true,
        popular: plan.popular || false
      });
    } else {
      setPlanData({
        name: "",
        slug: "",
        price: 0,
        annual_price: 0,
        features: [],
        limits: {
          posts_per_month: 0,
          social_accounts: 0,
          team_members: 0,
          workspaces: 1
        },
        has_image_editor: false,
        has_graphic_design: false,
        is_active: true,
        popular: false
      });
    }
  }, [plan, open]);

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (plan) {
        return base44.entities.PricingPlan.update(plan.id, data);
      } else {
        return base44.entities.PricingPlan.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['pricingPlans']);
      onOpenChange(false);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(planData);
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setPlanData({
        ...planData,
        features: [...planData.features, featureInput.trim()]
      });
      setFeatureInput("");
    }
  };

  const removeFeature = (index) => {
    setPlanData({
      ...planData,
      features: planData.features.filter((_, i) => i !== index)
    });
  };

  const generateSlug = (name) => {
    return name.toLowerCase().replace(/\s+/g, '_');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? 'Edit Pricing Plan' : 'Create New Pricing Plan'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Plan Name *</Label>
              <Input
                value={planData.name}
                onChange={(e) => {
                  setPlanData({
                    ...planData,
                    name: e.target.value,
                    slug: generateSlug(e.target.value)
                  });
                }}
                placeholder="Professional"
                required
              />
            </div>
            <div>
              <Label>Slug *</Label>
              <Input
                value={planData.slug}
                onChange={(e) => setPlanData({...planData, slug: e.target.value})}
                placeholder="professional"
                required
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Monthly Price ($) *</Label>
              <Input
                type="number"
                value={planData.price}
                onChange={(e) => setPlanData({...planData, price: parseFloat(e.target.value) || 0})}
                placeholder="99"
                required
              />
            </div>
            <div>
              <Label>Annual Price ($) *</Label>
              <Input
                type="number"
                value={planData.annual_price}
                onChange={(e) => setPlanData({...planData, annual_price: parseFloat(e.target.value) || 0})}
                placeholder="949"
                required
              />
              <p className="text-xs text-slate-500 mt-1">
                Suggested: ${(planData.price * 12 * 0.8).toFixed(2)} (20% discount)
              </p>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">Plan Limits</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Workspaces</Label>
                <Input
                  type="number"
                  value={planData.limits.workspaces}
                  onChange={(e) => setPlanData({
                    ...planData,
                    limits: {...planData.limits, workspaces: parseInt(e.target.value) || 1}
                  })}
                  placeholder="1"
                />
              </div>
              <div>
                <Label>Posts per Month</Label>
                <Input
                  type="number"
                  value={planData.limits.posts_per_month}
                  onChange={(e) => setPlanData({
                    ...planData,
                    limits: {...planData.limits, posts_per_month: parseInt(e.target.value) || 0}
                  })}
                  placeholder="100"
                />
                <p className="text-xs text-slate-500 mt-1">Use 999999 for unlimited</p>
              </div>
              <div>
                <Label>Social Accounts</Label>
                <Input
                  type="number"
                  value={planData.limits.social_accounts}
                  onChange={(e) => setPlanData({
                    ...planData,
                    limits: {...planData.limits, social_accounts: parseInt(e.target.value) || 0}
                  })}
                  placeholder="5"
                />
              </div>
              <div>
                <Label>Team Members</Label>
                <Input
                  type="number"
                  value={planData.limits.team_members}
                  onChange={(e) => setPlanData({
                    ...planData,
                    limits: {...planData.limits, team_members: parseInt(e.target.value) || 0}
                  })}
                  placeholder="5"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">Features</h3>
            <div className="flex gap-2 mb-3">
              <Input
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                placeholder="Add a feature..."
                className="flex-1"
              />
              <Button type="button" onClick={addFeature} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {planData.features.map((feature, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="text-sm">{feature}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFeature(index)}
                  >
                    <X className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Image Editor</Label>
                  <p className="text-sm text-slate-600">Enable image editor feature</p>
                </div>
                <Switch
                  checked={planData.has_image_editor}
                  onCheckedChange={(checked) => setPlanData({...planData, has_image_editor: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Graphic Design</Label>
                  <p className="text-sm text-slate-600">Enable graphic design tools</p>
                </div>
                <Switch
                  checked={planData.has_graphic_design}
                  onCheckedChange={(checked) => setPlanData({...planData, has_graphic_design: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Active Plan</Label>
                  <p className="text-sm text-slate-600">Make this plan available for purchase</p>
                </div>
                <Switch
                  checked={planData.is_active}
                  onCheckedChange={(checked) => setPlanData({...planData, is_active: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Popular Badge</Label>
                  <p className="text-sm text-slate-600">Mark as the most popular plan</p>
                </div>
                <Switch
                  checked={planData.popular}
                  onCheckedChange={(checked) => setPlanData({...planData, popular: checked})}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
              disabled={saveMutation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? 'Saving...' : (plan ? 'Update Plan' : 'Create Plan')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}