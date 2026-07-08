import React, { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditCard, Lock } from "lucide-react";

export default function PaymentMethodDialog({ open, onOpenChange, organizationId }) {
  const queryClient = useQueryClient();
  const [paymentData, setPaymentData] = useState({
    card_type: "visa",
    last_four: "",
    cardholder_name: "",
    expiry_month: "",
    expiry_year: "",
    billing_address: {
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "USA"
    }
  });

  const addPaymentMethodMutation = useMutation({
    mutationFn: (data) => base44.entities.PaymentMethod.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['paymentMethods']);
      onOpenChange(false);
      setPaymentData({
        card_type: "visa",
        last_four: "",
        cardholder_name: "",
        expiry_month: "",
        expiry_year: "",
        billing_address: {
          street: "",
          city: "",
          state: "",
          zip: "",
          country: "USA"
        }
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!organizationId) return;
    
    addPaymentMethodMutation.mutate({
      ...paymentData,
      organization_id: organizationId,
      is_default: true
    });
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) {
      setPaymentData({...paymentData, last_four: value});
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Add Payment Method
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <Lock className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-slate-700">Your payment information is secure and encrypted</p>
          </div>

          <div>
            <Label>Card Type</Label>
            <Select value={paymentData.card_type} onValueChange={(value) => setPaymentData({...paymentData, card_type: value})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="visa">💳 Visa</SelectItem>
                <SelectItem value="mastercard">💳 Mastercard</SelectItem>
                <SelectItem value="amex">💳 American Express</SelectItem>
                <SelectItem value="discover">💳 Discover</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Card Number (Last 4 Digits)</Label>
            <Input
              type="text"
              placeholder="4242"
              value={paymentData.last_four}
              onChange={handleCardNumberChange}
              maxLength={4}
              required
            />
            <p className="text-xs text-slate-500 mt-1">For security, we only store the last 4 digits</p>
          </div>

          <div>
            <Label>Cardholder Name</Label>
            <Input
              type="text"
              placeholder="John Doe"
              value={paymentData.cardholder_name}
              onChange={(e) => setPaymentData({...paymentData, cardholder_name: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Expiry Month</Label>
              <Select value={paymentData.expiry_month} onValueChange={(value) => setPaymentData({...paymentData, expiry_month: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Month" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({length: 12}, (_, i) => i + 1).map(month => (
                    <SelectItem key={month} value={month.toString().padStart(2, '0')}>
                      {month.toString().padStart(2, '0')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Expiry Year</Label>
              <Select value={paymentData.expiry_year} onValueChange={(value) => setPaymentData({...paymentData, expiry_year: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({length: 10}, (_, i) => new Date().getFullYear() + i).map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">Billing Address</h3>
            <div className="space-y-4">
              <div>
                <Label>Street Address</Label>
                <Input
                  type="text"
                  placeholder="123 Main St"
                  value={paymentData.billing_address.street}
                  onChange={(e) => setPaymentData({
                    ...paymentData,
                    billing_address: {...paymentData.billing_address, street: e.target.value}
                  })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>City</Label>
                  <Input
                    type="text"
                    placeholder="New York"
                    value={paymentData.billing_address.city}
                    onChange={(e) => setPaymentData({
                      ...paymentData,
                      billing_address: {...paymentData.billing_address, city: e.target.value}
                    })}
                    required
                  />
                </div>
                <div>
                  <Label>State</Label>
                  <Input
                    type="text"
                    placeholder="NY"
                    value={paymentData.billing_address.state}
                    onChange={(e) => setPaymentData({
                      ...paymentData,
                      billing_address: {...paymentData.billing_address, state: e.target.value}
                    })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>ZIP Code</Label>
                  <Input
                    type="text"
                    placeholder="10001"
                    value={paymentData.billing_address.zip}
                    onChange={(e) => setPaymentData({
                      ...paymentData,
                      billing_address: {...paymentData.billing_address, zip: e.target.value}
                    })}
                    required
                  />
                </div>
                <div>
                  <Label>Country</Label>
                  <Input
                    type="text"
                    placeholder="USA"
                    value={paymentData.billing_address.country}
                    onChange={(e) => setPaymentData({
                      ...paymentData,
                      billing_address: {...paymentData.billing_address, country: e.target.value}
                    })}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600">
              Add Payment Method
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}