import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  CreditCard, 
  TrendingUp, 
  CheckCircle2, 
  Star,
  History,
  MessageCircle,
  Plus,
  ArrowUpCircle,
  ArrowDownCircle
} from "lucide-react";
import { format } from "date-fns";

const RECHARGE_PLANS = [
  {
    id: "starter",
    name: "Starter",
    credits: 500,
    price: 9.99,
    pricePerMessage: "0.02",
    color: "from-blue-500 to-blue-600",
    bgColor: "from-blue-50 to-blue-100",
    borderColor: "border-blue-200",
    popular: false,
    features: ["500 messages", "Basic templates", "24/7 support"]
  },
  {
    id: "growth",
    name: "Growth",
    credits: 2000,
    price: 29.99,
    pricePerMessage: "0.015",
    color: "from-green-500 to-emerald-600",
    bgColor: "from-green-50 to-emerald-100",
    borderColor: "border-green-300",
    popular: true,
    features: ["2,000 messages", "All templates", "Priority support", "Analytics"]
  },
  {
    id: "pro",
    name: "Pro",
    credits: 5000,
    price: 59.99,
    pricePerMessage: "0.012",
    color: "from-purple-500 to-purple-600",
    bgColor: "from-purple-50 to-purple-100",
    borderColor: "border-purple-200",
    popular: false,
    features: ["5,000 messages", "All templates", "Dedicated support", "Advanced analytics", "API access"]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    credits: 20000,
    price: 199.99,
    pricePerMessage: "0.01",
    color: "from-orange-500 to-red-500",
    bgColor: "from-orange-50 to-red-50",
    borderColor: "border-orange-200",
    popular: false,
    features: ["20,000 messages", "Custom templates", "Account manager", "Custom analytics", "Full API", "SLA guarantee"]
  }
];

export default function WhatsAppRecharge({ organization }) {
  const queryClient = useQueryClient();
  const [purchasing, setPurchasing] = useState(null);
  const [showSuccess, setShowSuccess] = useState(null);
  const navigate = useNavigate();

  const { data: dbPlans = [] } = useQuery({
    queryKey: ['whatsappRechargePlans'],
    queryFn: () => base44.entities.WhatsAppRechargePlan.list('sort_order'),
  });

  const activePlans = dbPlans.filter(p => p.is_active !== false).length > 0
    ? dbPlans.filter(p => p.is_active !== false)
    : RECHARGE_PLANS;

  const { data: credits = null } = useQuery({
    queryKey: ['whatsappCredits', organization?.id],
    queryFn: async () => {
      const results = await base44.entities.WhatsAppCredits.filter({ organization_id: organization.id });
      return results[0] || null;
    },
    enabled: !!organization,
  });

  const purchaseMutation = useMutation({
    mutationFn: async (plan) => {
      const now = new Date().toISOString();
      const newTransaction = {
        type: "purchase",
        amount: plan.credits,
        plan: plan.name,
        date: now,
        description: `Purchased ${plan.credits} credits - ${plan.name} plan ($${plan.price})`
      };

      if (credits) {
        const updatedTransactions = [...(credits.transactions || []), newTransaction];
        return base44.entities.WhatsAppCredits.update(credits.id, {
          balance: (credits.balance || 0) + plan.credits,
          total_purchased: (credits.total_purchased || 0) + plan.credits,
          transactions: updatedTransactions
        });
      } else {
        return base44.entities.WhatsAppCredits.create({
          organization_id: organization.id,
          balance: plan.credits,
          total_purchased: plan.credits,
          total_used: 0,
          transactions: [newTransaction]
        });
      }
    },
    onSuccess: (_, plan) => {
      queryClient.invalidateQueries(['whatsappCredits']);
      setPurchasing(null);
      setShowSuccess(plan.name);
      setTimeout(() => setShowSuccess(null), 4000);
    }
  });

  const handleRechargeClick = (plan) => {
    navigate(createPageUrl(`Checkout?type=whatsapp_recharge&plan_id=${plan.id}&plan_name=${encodeURIComponent(plan.name)}&credits=${plan.credits}&price=${plan.price}`));
  };

  const balance = credits?.balance || 0;
  const totalUsed = credits?.total_used || 0;
  const totalPurchased = credits?.total_purchased || 0;
  const usagePercent = totalPurchased > 0 ? Math.round((totalUsed / totalPurchased) * 100) : 0;
  const transactions = [...(credits?.transactions || [])].reverse();

  return (
    <div className="space-y-6">

      {/* Balance Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white col-span-1">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <MessageCircle className="w-8 h-8 opacity-80" />
              <p className="text-green-100 font-medium">Available Credits</p>
            </div>
            <p className="text-4xl font-bold">{balance.toLocaleString()}</p>
            <p className="text-green-100 text-sm mt-1">messages remaining</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <ArrowUpCircle className="w-6 h-6 text-blue-500" />
              <p className="text-slate-600 font-medium text-sm">Total Purchased</p>
            </div>
            <p className="text-3xl font-bold text-slate-900">{totalPurchased.toLocaleString()}</p>
            <p className="text-slate-500 text-xs mt-1">all time credits</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-6 h-6 text-purple-500" />
              <p className="text-slate-600 font-medium text-sm">Usage Rate</p>
            </div>
            <p className="text-3xl font-bold text-slate-900">{usagePercent}%</p>
            <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low balance warning */}
      {balance < 100 && balance >= 0 && (
        <Card className="border-0 shadow-md bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-l-amber-500">
          <CardContent className="p-4 flex items-center gap-3">
            <Zap className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              <span className="font-semibold">Low balance! </span>
              You have {balance} credits left. Recharge to keep sending messages.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Recharge Plans */}
      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-green-600" />
            Recharge Plans
          </CardTitle>
          <p className="text-sm text-slate-600">Choose a plan to top up your message credits</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activePlans.map(plan => (
              <div
                key={plan.id}
                className={`relative rounded-2xl border-2 p-5 transition-all ${plan.borderColor} ${
                  plan.popular ? 'shadow-xl scale-[1.02]' : 'shadow-md hover:shadow-lg'
                } bg-gradient-to-b ${plan.bgColor}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1 flex items-center gap-1 shadow-lg">
                      <Star className="w-3 h-3" />
                      Most Popular
                    </Badge>
                  </div>
                )}

                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-3 shadow-md`}>
                  <Zap className="w-5 h-5 text-white" />
                </div>

                <h3 className="font-bold text-slate-900 text-lg">{plan.name}</h3>
                <div className="mt-2 mb-3">
                  <span className="text-3xl font-bold text-slate-900">${plan.price}</span>
                  <p className="text-xs text-slate-500 mt-0.5">${plan.price_per_message || plan.pricePerMessage}/message</p>
                </div>

                <div className="bg-white/60 rounded-lg p-3 mb-4 text-center">
                  <p className="text-2xl font-bold text-slate-900">{plan.credits.toLocaleString()}</p>
                  <p className="text-xs text-slate-600">message credits</p>
                </div>

                <ul className="space-y-1.5 mb-5">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
                  onClick={() => handleRechargeClick(plan)}
                  disabled={purchasing === plan.id}
                >
                  {purchasing === plan.id ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Recharge
                    </div>
                  )}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-600" />
            Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-10">
              <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No transactions yet</p>
              <p className="text-sm text-slate-400 mt-1">Your recharge history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'purchase' ? 'bg-green-100' : 
                      tx.type === 'usage' ? 'bg-red-100' : 'bg-yellow-100'
                    }`}>
                      {tx.type === 'purchase' ? (
                        <ArrowUpCircle className="w-5 h-5 text-green-600" />
                      ) : tx.type === 'usage' ? (
                        <ArrowDownCircle className="w-5 h-5 text-red-500" />
                      ) : (
                        <Star className="w-5 h-5 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{tx.description}</p>
                      <p className="text-xs text-slate-500">{tx.date ? format(new Date(tx.date), "MMM d, yyyy 'at' h:mm a") : 'N/A'}</p>
                    </div>
                  </div>
                  <div className={`text-right font-bold ${
                    tx.type === 'purchase' || tx.type === 'bonus' ? 'text-green-600' : 'text-red-500'
                  }`}>
                    {tx.type === 'purchase' || tx.type === 'bonus' ? '+' : '-'}{tx.amount?.toLocaleString()} credits
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}