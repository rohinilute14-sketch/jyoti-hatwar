import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Wallet, Building2, CheckCircle2, Zap, Star, ArrowRight, Lock } from "lucide-react";

const PAYMENT_METHODS = [
  {
    id: "credit_card",
    name: "Credit / Debit Card",
    description: "Visa, Mastercard, Amex",
    icon: CreditCard,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "Pay with your PayPal account",
    icon: Wallet,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
  },
  {
    id: "bank_transfer",
    name: "Bank Transfer",
    description: "Direct bank / wire transfer",
    icon: Building2,
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
  },
];

export default function PaymentOptionsModal({ open, onClose, plan, onConfirm, isProcessing }) {
  const [selectedMethod, setSelectedMethod] = useState("credit_card");

  if (!plan) return null;

  const handleConfirm = () => {
    onConfirm(plan, selectedMethod);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-green-600" />
            Complete Your Purchase
          </DialogTitle>
        </DialogHeader>

        {/* Plan Summary */}
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{plan.name} Plan</p>
                <p className="text-xs text-slate-500">{plan.credits?.toLocaleString()} message credits</p>
              </div>
            </div>
            {plan.popular && (
              <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs flex items-center gap-1">
                <Star className="w-3 h-3" /> Popular
              </Badge>
            )}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="text-sm text-slate-600">Total</span>
            <span className="text-2xl font-bold text-slate-900">${plan.price}</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div>
          <p className="text-sm font-semibold text-slate-700 mb-3">Select Payment Method</p>
          <div className="space-y-2">
            {PAYMENT_METHODS.map((method) => (
              <button
                key={method.id}
                onClick={() => setSelectedMethod(method.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                  selectedMethod === method.id
                    ? `${method.border} ${method.bg}`
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className={`w-10 h-10 rounded-lg ${method.bg} flex items-center justify-center flex-shrink-0`}>
                  <method.icon className={`w-5 h-5 ${method.color}`} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 text-sm">{method.name}</p>
                  <p className="text-xs text-slate-500">{method.description}</p>
                </div>
                {selectedMethod === method.id && (
                  <CheckCircle2 className={`w-5 h-5 ${method.color} flex-shrink-0`} />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Secure Notice */}
        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-lg p-2">
          <Lock className="w-3.5 h-3.5 flex-shrink-0" />
          <span>Your payment is secured with 256-bit SSL encryption</span>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1" disabled={isProcessing}>
            Cancel
          </Button>
          <Button
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white"
            onClick={handleConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                Pay ${plan.price}
                <ArrowRight className="w-4 h-4" />
              </div>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}