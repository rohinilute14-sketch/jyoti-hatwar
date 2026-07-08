import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Zap, Crown, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [channelCounts, setChannelCounts] = useState({});

  const getChannels = (planId) => channelCounts[planId] || 1;
  const getPlanMaxChannels = (planSlug) => planSlug === 'free' ? 3 : 20;
  const setChannels = (planId, planSlug, val) => setChannelCounts(prev => ({ ...prev, [planId]: Math.max(1, Math.min(getPlanMaxChannels(planSlug), val)) }));

  const { data: plans = [] } = useQuery({
    queryKey: ['pricingPlans'],
    queryFn: () => base44.entities.PricingPlan.filter({ is_active: true }),
  });

  const planIcons = {
    free: Zap,
    starter: Star,
    professional: Crown,
    enterprise: Crown
  };

  const planColors = {
    free: 'from-slate-500 to-slate-600',
    starter: 'from-blue-500 to-blue-600',
    professional: 'from-purple-500 to-purple-600',
    enterprise: 'from-orange-500 to-orange-600'
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full mb-6">
            <Share2 className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">SocialFlow Pricing</span>
          </div>
          <h1 className="text-5xl font-bold text-slate-900 mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Choose the perfect plan for your social media needs. Start free, upgrade anytime.
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 mb-12">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${
              billingCycle === 'monthly'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('annual')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all relative ${
              billingCycle === 'annual'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Annual
            <Badge className="absolute -top-2 -right-2 bg-green-500">Save 20%</Badge>
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {plans.map((plan) => {
            const Icon = planIcons[plan.slug] || Star;
            const price = billingCycle === 'annual' ? plan.annual_price : plan.price;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative border-0 shadow-2xl hover:scale-105 transition-transform ${
                  plan.popular ? 'ring-4 ring-purple-500 ring-offset-4' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-8">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${planColors[plan.slug]} flex items-center justify-center shadow-xl`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold mb-2">{plan.name}</CardTitle>
                  <div className="flex items-baseline justify-center gap-1">
                   <span className="text-5xl font-bold text-slate-900">
                     ${(price * getChannels(plan.id)).toFixed(2)}
                   </span>
                   <span className="text-slate-600">/{billingCycle === 'annual' ? 'year' : 'month'}</span>
                  </div>

                  {/* Channel selector */}
                  <div className="flex items-center justify-center gap-3 mt-4 bg-slate-50 rounded-xl px-4 py-2 border border-slate-200">
                   <span className="text-sm font-semibold text-slate-600">Channels</span>
                   <div className="flex items-center gap-2">
                     <button
                         onClick={() => setChannels(plan.id, plan.slug, getChannels(plan.id) - 1)}
                         className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-700 font-bold text-lg transition-colors"
                       >−</button>
                       <span className="text-base font-bold text-slate-900 w-5 text-center">{getChannels(plan.id)}</span>
                       <button
                         onClick={() => setChannels(plan.id, plan.slug, getChannels(plan.id) + 1)}
                         disabled={getChannels(plan.id) >= getPlanMaxChannels(plan.slug)}
                         className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-700 font-bold text-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                       >+</button>
                   </div>
                  </div>
                  </CardHeader>
                
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    {plan.features?.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-green-600" />
                        </div>
                        <span className="text-slate-700 text-sm">{feature}</span>
                      </div>
                    ))}
                    {plan.has_image_editor && (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-green-600" />
                        </div>
                        <span className="text-slate-700 text-sm font-medium">Image Editor</span>
                      </div>
                    )}
                    {plan.has_graphic_design && (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-green-600" />
                        </div>
                        <span className="text-slate-700 text-sm font-medium">Graphic Design Tools</span>
                      </div>
                    )}
                  </div>

                  {plan.limits && (
                    <div className="pt-4 border-t space-y-2">
                      <div className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-900">{plan.limits.workspaces || 1}</span> workspaces
                      </div>
                      <div className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-900">{plan.limits.posts_per_month}</span> posts/month
                      </div>
                      <div className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-900">{plan.limits.social_accounts}</span> social accounts
                      </div>
                      <div className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-900">{plan.limits.team_members}</span> team members
                      </div>
                    </div>
                  )}

                  <Link to={createPageUrl(`Checkout?plan=${plan.slug}&channels=${getChannels(plan.id)}`)} className="block">
                    <Button 
                      className={`w-full py-6 text-lg font-semibold ${
                        plan.popular
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                      }`}
                    >
                      Get Started
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <p className="text-slate-600 mb-4">Need a custom solution?</p>
          <Button variant="outline" size="lg" className="border-2">
            Contact Sales
          </Button>
        </div>
      </div>
    </div>
  );
}