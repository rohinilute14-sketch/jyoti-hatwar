import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditCard, Check, Settings, Plus, Eye, EyeOff, AlertCircle, Save } from "lucide-react";
import { toast } from "sonner";

export default function PaymentGatewaySettings() {
  const queryClient = useQueryClient();
  const [showAddGateway, setShowAddGateway] = useState(false);
  const [editingGateway, setEditingGateway] = useState(null);
  const [showApiKey, setShowApiKey] = useState({});
  const [gatewayData, setGatewayData] = useState({
    name: "stripe",
    display_name: "",
    is_enabled: false,
    is_primary: false,
    api_key: "",
    api_secret: "",
    test_mode: true,
    supported_currencies: ["USD"]
  });

  const { data: gateways = [] } = useQuery({
    queryKey: ['paymentGateways'],
    queryFn: () => base44.entities.PaymentGateway.list(),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (editingGateway) {
        return base44.entities.PaymentGateway.update(editingGateway.id, data);
      }
      return base44.entities.PaymentGateway.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['paymentGateways']);
      setShowAddGateway(false);
      setEditingGateway(null);
      resetForm();
      toast.success('Gateway saved successfully!');
    },
  });

  const toggleGatewayMutation = useMutation({
    mutationFn: ({ id, is_enabled }) => base44.entities.PaymentGateway.update(id, { is_enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries(['paymentGateways']);
    },
  });

  const setPrimaryMutation = useMutation({
    mutationFn: async (id) => {
      // Set all to non-primary first
      await Promise.all(
        gateways.map(g => base44.entities.PaymentGateway.update(g.id, { is_primary: false }))
      );
      // Set selected as primary
      return base44.entities.PaymentGateway.update(id, { is_primary: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['paymentGateways']);
    },
  });

  const resetForm = () => {
    setGatewayData({
      name: "stripe",
      display_name: "",
      is_enabled: false,
      is_primary: false,
      api_key: "",
      api_secret: "",
      test_mode: true,
      supported_currencies: ["USD"]
    });
  };

  const handleEdit = (gateway) => {
    setEditingGateway(gateway);
    setGatewayData({
      name: gateway.name,
      display_name: gateway.display_name,
      is_enabled: gateway.is_enabled,
      is_primary: gateway.is_primary,
      api_key: gateway.api_key || "",
      api_secret: gateway.api_secret || "",
      test_mode: gateway.test_mode,
      supported_currencies: gateway.supported_currencies || ["USD"]
    });
    setShowAddGateway(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate(gatewayData);
  };

  const gatewayProviders = [
    { 
      value: "stripe", 
      label: "Stripe", 
      logo: "💳", 
      description: "Popular payment processor",
      keyLabel: "Publishable Key",
      secretLabel: "Secret Key",
      currencies: ["USD", "EUR", "GBP", "CAD", "AUD"],
      docs: "https://stripe.com/docs"
    },
    { 
      value: "paypal", 
      label: "PayPal", 
      logo: "💰", 
      description: "Global payment solution",
      keyLabel: "Client ID",
      secretLabel: "Secret",
      currencies: ["USD", "EUR", "GBP", "CAD", "AUD"],
      docs: "https://developer.paypal.com"
    },
    { 
      value: "razorpay", 
      label: "Razorpay", 
      logo: "💵", 
      description: "India's leading payment gateway",
      keyLabel: "Key ID",
      secretLabel: "Key Secret",
      currencies: ["INR", "USD", "EUR", "GBP"],
      docs: "https://razorpay.com/docs"
    },
    { 
      value: "cashfree", 
      label: "Cashfree", 
      logo: "💸", 
      description: "Complete payment solution for India",
      keyLabel: "App ID",
      secretLabel: "Secret Key",
      currencies: ["INR"],
      docs: "https://docs.cashfree.com"
    },
    { 
      value: "square", 
      label: "Square", 
      logo: "⬜", 
      description: "All-in-one payments",
      keyLabel: "Application ID",
      secretLabel: "Access Token",
      currencies: ["USD", "CAD", "GBP", "AUD", "JPY"],
      docs: "https://developer.squareup.com"
    },
    { 
      value: "paddle", 
      label: "Paddle", 
      logo: "🚀", 
      description: "Payment infrastructure for SaaS",
      keyLabel: "Vendor ID",
      secretLabel: "API Key",
      currencies: ["USD", "EUR", "GBP"],
      docs: "https://developer.paddle.com"
    },
  ];

  const getProviderInfo = (name) => {
    return gatewayProviders.find(p => p.value === name) || gatewayProviders[0];
  };

  const selectedProvider = getProviderInfo(gatewayData.name);

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Payment Gateway Configuration</CardTitle>
              <p className="text-sm text-slate-600 mt-1">Configure payment processors to accept customer payments</p>
            </div>
            <Button
              onClick={() => {
                setEditingGateway(null);
                resetForm();
                setShowAddGateway(true);
              }}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Gateway
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {gateways.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No Payment Gateways Configured</h3>
              <p className="text-slate-600 mb-6">Add your first payment gateway to start accepting payments</p>
              <Button 
                onClick={() => {
                  setEditingGateway(null);
                  resetForm();
                  setShowAddGateway(true);
                }}
                className="bg-gradient-to-r from-blue-600 to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Gateway
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gateways.map(gateway => {
                const provider = getProviderInfo(gateway.name);
                return (
                  <div 
                    key={gateway.id}
                    className={`p-6 rounded-xl border-2 transition-all ${
                      gateway.is_enabled 
                        ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200' 
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2 sm:gap-3">
                        {gateway.is_primary && (
                          <Badge className="bg-green-500">
                            <Check className="w-3 h-3 mr-1" />
                            Primary
                          </Badge>
                        )}
                        <Badge className={gateway.is_enabled ? 'bg-blue-500' : 'bg-slate-400'}>
                          {gateway.is_enabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                        {gateway.test_mode && (
                          <Badge variant="outline" className="border-orange-300 text-orange-700">
                            Test Mode
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 mb-4 p-3 bg-white rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">{provider.keyLabel}:</span>
                        <div className="flex items-center gap-2">
                          <code className="text-xs">
                            {showApiKey[gateway.id] 
                              ? gateway.api_key 
                              : `${'•'.repeat(20)}`}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowApiKey({...showApiKey, [gateway.id]: !showApiKey[gateway.id]})}
                          >
                            {showApiKey[gateway.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Currencies:</span>
                        <span className="font-medium">{gateway.supported_currencies?.join(', ')}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 sm:flex-none"
                        onClick={() => handleEdit(gateway)}
                      >
                        <Settings className="w-3 h-3 mr-1" />
                        Configure
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
                        onClick={() => saveMutation.mutate({
                          name: gateway.name,
                          display_name: gateway.display_name,
                          is_enabled: gateway.is_enabled,
                          is_primary: gateway.is_primary,
                          api_key: gateway.api_key,
                          api_secret: gateway.api_secret,
                          test_mode: gateway.test_mode,
                          supported_currencies: gateway.supported_currencies
                        })}
                        disabled={saveMutation.isPending}
                      >
                        <Save className="w-3 h-3 mr-1" />
                        Save
                      </Button>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={gateway.is_enabled}
                          onCheckedChange={(checked) => toggleGatewayMutation.mutate({ 
                            id: gateway.id, 
                            is_enabled: checked 
                          })}
                        />
                      </div>
                      {!gateway.is_primary && gateway.is_enabled && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPrimaryMutation.mutate(gateway.id)}
                        >
                          Set Primary
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gateway Information Card */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="text-lg">Supported Payment Gateways</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gatewayProviders.map(provider => (
              <div key={provider.value} className="p-4 bg-white rounded-lg border border-slate-200">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{provider.logo}</span>
                  <div>
                    <h4 className="font-semibold text-slate-900">{provider.label}</h4>
                    <p className="text-xs text-slate-600">{provider.description}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {provider.currencies.slice(0, 4).map(curr => (
                    <Badge key={curr} variant="secondary" className="text-xs">{curr}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showAddGateway} onOpenChange={setShowAddGateway}>
        <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingGateway ? 'Configure Payment Gateway' : 'Add Payment Gateway'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6 pt-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-medium mb-1">Secure Configuration</p>
                  <p className="text-xs">All API keys and secrets are encrypted and stored securely. Never share your credentials.</p>
                </div>
              </div>
            </div>

            <div>
              <Label>Payment Provider *</Label>
              <Select 
                value={gatewayData.name} 
                onValueChange={(value) => {
                  const provider = getProviderInfo(value);
                  setGatewayData({
                    ...gatewayData, 
                    name: value, 
                    display_name: provider.label,
                    supported_currencies: provider.currencies
                  });
                }}
                disabled={!!editingGateway}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {gatewayProviders.map(provider => (
                    <SelectItem key={provider.value} value={provider.value}>
                      <div className="flex items-center gap-2">
                        <span>{provider.logo}</span>
                        <span>{provider.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500 mt-1">{selectedProvider.description}</p>
            </div>

            <div>
              <Label>Display Name *</Label>
              <Input
                value={gatewayData.display_name}
                onChange={(e) => setGatewayData({...gatewayData, display_name: e.target.value})}
                placeholder={`${selectedProvider.label} Payments`}
                required
              />
            </div>

            <div>
              <Label>{selectedProvider.keyLabel} *</Label>
              <Input
                type="text"
                value={gatewayData.api_key}
                onChange={(e) => setGatewayData({...gatewayData, api_key: e.target.value})}
                placeholder={
                  selectedProvider.value === 'razorpay' ? 'rzp_test_...' :
                  selectedProvider.value === 'cashfree' ? 'CF...' :
                  selectedProvider.value === 'stripe' ? 'pk_test_...' :
                  'Enter your key'
                }
                required
              />
              <a href={selectedProvider.docs} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-1 inline-block">
                View {selectedProvider.label} Documentation →
              </a>
            </div>

            <div>
              <Label>{selectedProvider.secretLabel} *</Label>
              <Input
                type="password"
                value={gatewayData.api_secret}
                onChange={(e) => setGatewayData({...gatewayData, api_secret: e.target.value})}
                placeholder={
                  selectedProvider.value === 'razorpay' ? 'Secret key' :
                  selectedProvider.value === 'cashfree' ? 'Secret key' :
                  selectedProvider.value === 'stripe' ? 'sk_test_...' :
                  'Enter your secret'
                }
                required
              />
            </div>

            <div>
              <Label>Supported Currencies</Label>
              <Input
                value={gatewayData.supported_currencies?.join(', ')}
                onChange={(e) => setGatewayData({
                  ...gatewayData, 
                  supported_currencies: e.target.value.split(',').map(c => c.trim())
                })}
                placeholder="USD, EUR, GBP"
              />
              <p className="text-xs text-slate-500 mt-1">
                Recommended: {selectedProvider.currencies.join(', ')}
              </p>
            </div>

            <div className="space-y-4 border-t pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable Gateway</Label>
                  <p className="text-sm text-slate-600">Accept payments through this gateway</p>
                </div>
                <Switch
                  checked={gatewayData.is_enabled}
                  onCheckedChange={(checked) => setGatewayData({...gatewayData, is_enabled: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Test Mode (Sandbox)</Label>
                  <p className="text-sm text-slate-600">Use test/sandbox environment for development</p>
                </div>
                <Switch
                  checked={gatewayData.test_mode}
                  onCheckedChange={(checked) => setGatewayData({...gatewayData, test_mode: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Primary Gateway</Label>
                  <p className="text-sm text-slate-600">Default payment method for customers</p>
                </div>
                <Switch
                  checked={gatewayData.is_primary}
                  onCheckedChange={(checked) => setGatewayData({...gatewayData, is_primary: checked})}
                />
              </div>
            </div>

            {(selectedProvider.value === 'razorpay' || selectedProvider.value === 'cashfree') && (
              <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-900 font-medium mb-2">
                  🇮🇳 {selectedProvider.label} Setup Guide
                </p>
                <ul className="text-xs text-amber-800 space-y-1 ml-4">
                  <li>• Login to your {selectedProvider.label} Dashboard</li>
                  <li>• Navigate to Settings → API Keys</li>
                  <li>• Generate {gatewayData.test_mode ? 'Test' : 'Live'} mode credentials</li>
                  <li>• Copy the {selectedProvider.keyLabel} and {selectedProvider.secretLabel}</li>
                  <li>• Configure webhook URL in {selectedProvider.label} dashboard</li>
                </ul>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowAddGateway(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? 'Saving...' : (editingGateway ? 'Update Gateway' : 'Add Gateway')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}