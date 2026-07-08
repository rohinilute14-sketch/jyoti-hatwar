import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Check, CreditCard, Lock, ArrowLeft, Loader2, Smartphone } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Checkout() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedGateway, setSelectedGateway] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'upi'
  const [selectedUpiApp, setSelectedUpiApp] = useState(null);
  const [upiId, setUpiId] = useState('');
  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    cardName: "",
    expiry: "",
    cvv: ""
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    if (type === 'whatsapp_recharge') {
      setSelectedPlan({
        id: params.get('plan_id'),
        name: params.get('plan_name'),
        price: parseFloat(params.get('price')),
        annual_price: parseFloat(params.get('price')),
        credits: parseInt(params.get('credits')),
        features: [`${params.get('credits')} message credits`, 'WhatsApp Business API', '24/7 support'],
        isWhatsappRecharge: true
      });
    } else {
      const planSlug = params.get('plan');
      if (planSlug) loadPlan(planSlug);
    }
  }, []);

  const loadPlan = async (slug) => {
    const plans = await base44.entities.PricingPlan.filter({ slug });
    if (plans.length > 0) setSelectedPlan(plans[0]);
  };

  const { data: gateways = [] } = useQuery({
    queryKey: ['paymentGateways'],
    queryFn: () => base44.entities.PaymentGateway.filter({ is_enabled: true }),
  });

  useEffect(() => {
    const primaryGateway = gateways.find(g => g.is_primary);
    if (primaryGateway) setSelectedGateway(primaryGateway);
    else if (gateways.length > 0) setSelectedGateway(gateways[0]);
  }, [gateways]);

  const createBillingMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      if (user.organization_id) {
        return base44.entities.BillingHistory.create(data);
      }
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      const user = await base44.auth.me();
      if (user.organization_id && selectedPlan) {
        const price = selectedPlan.isWhatsappRecharge ? selectedPlan.price : (billingCycle === 'annual' ? selectedPlan.annual_price : selectedPlan.price);

        // Update WhatsApp credits if this is a recharge
        if (selectedPlan.isWhatsappRecharge && selectedPlan.credits) {
          const existing = await base44.entities.WhatsAppCredits.filter({ organization_id: user.organization_id });
          const now = new Date().toISOString();
          const newTx = {
            type: 'purchase',
            amount: selectedPlan.credits,
            plan: selectedPlan.name,
            date: now,
            description: `Purchased ${selectedPlan.credits} credits - ${selectedPlan.name} plan ($${price})`
          };
          if (existing.length > 0) {
            const rec = existing[0];
            await base44.entities.WhatsAppCredits.update(rec.id, {
              balance: (rec.balance || 0) + selectedPlan.credits,
              total_purchased: (rec.total_purchased || 0) + selectedPlan.credits,
              transactions: [...(rec.transactions || []), newTx]
            });
          } else {
            await base44.entities.WhatsAppCredits.create({
              organization_id: user.organization_id,
              balance: selectedPlan.credits,
              total_purchased: selectedPlan.credits,
              total_used: 0,
              transactions: [newTx]
            });
          }
        }

        await createBillingMutation.mutateAsync({
          organization_id: user.organization_id,
          invoice_number: `INV-${Date.now()}`,
          amount: price,
          currency: 'USD',
          status: 'paid',
          payment_method: paymentData.cardNumber.slice(-4) || paymentMethod,
          plan_name: selectedPlan.name,
          billing_period: selectedPlan.isWhatsappRecharge ? 'monthly' : billingCycle,
          payment_date: new Date().toISOString(),
          next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          description: selectedPlan.isWhatsappRecharge
            ? `WhatsApp Recharge - ${selectedPlan.name} (${selectedPlan.credits} credits)`
            : `${selectedPlan.name} Plan - ${billingCycle}`
        });
      }
      
      navigate(selectedPlan.isWhatsappRecharge ? createPageUrl("WhatsApp") : createPageUrl("Dashboard"));
    } catch (error) {
      console.error("Payment error:", error);
      setIsProcessing(false);
    }
  };

  const upiApps = [
    { id: 'phonepe', name: 'PhonePe', icon: '📱', color: 'from-purple-500 to-purple-700' },
    { id: 'googlepay', name: 'Google Pay', icon: '🔵', color: 'from-blue-500 to-blue-700' },
    { id: 'paytm', name: 'Paytm', icon: '💙', color: 'from-sky-400 to-blue-600' },
    { id: 'bhim', name: 'BHIM UPI', icon: '🇮🇳', color: 'from-orange-500 to-orange-700' },
  ];

  const gatewayLogos = {
    stripe: '💳',
    razorpay: '💎',
    cashfree: '💰',
    paypal: '🅿️',
    square: '⬜',
    paddle: '🚀'
  };

  if (!selectedPlan) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <p className="text-slate-600 mb-4">No plan selected</p>
            <Link to={createPageUrl("Pricing")}>
              <Button>View Plans</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const price = billingCycle === 'annual' ? selectedPlan.annual_price : selectedPlan.price;
  const savings = billingCycle === 'annual' ? (selectedPlan.price * 12 - selectedPlan.annual_price) : 0;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <Link to={createPageUrl("Pricing")} className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to pricing
        </Link>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                    <Lock className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-slate-700">Your payment information is secure and encrypted</p>
                  </div>

                  {/* Payment Type: Card vs UPI */}
                  <div>
                    <Label className="mb-3 block">Payment Type</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 font-medium transition-all ${
                          paymentMethod === 'card' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-blue-300'
                        }`}>
                        <CreditCard className="w-4 h-4" />
                        Credit / Debit Card
                      </button>
                      <button type="button"
                        onClick={() => setPaymentMethod('upi')}
                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 font-medium transition-all ${
                          paymentMethod === 'upi' ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-slate-200 text-slate-600 hover:border-purple-300'
                        }`}>
                        <Smartphone className="w-4 h-4" />
                        UPI
                      </button>
                    </div>
                  </div>

                  {/* Payment Gateway Selection */}
                  {gateways.length > 0 && (
                    <div>
                      <Label className="mb-3 block">Select Payment Method</Label>
                      <RadioGroup value={selectedGateway?.id} onValueChange={(value) => {
                        const gateway = gateways.find(g => g.id === value);
                        setSelectedGateway(gateway);
                      }}>
                        <div className="grid md:grid-cols-2 gap-3">
                          {gateways.map(gateway => (
                            <div key={gateway.id} className="relative">
                              <RadioGroupItem value={gateway.id} id={gateway.id} className="peer sr-only" />
                              <Label
                                htmlFor={gateway.id}
                                className="flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:bg-blue-50 hover:border-blue-300"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="text-2xl">{gatewayLogos[gateway.name]}</span>
                                  <div>
                                    <p className="font-semibold text-slate-900">{gateway.display_name}</p>
                                    <p className="text-xs text-slate-600">{gateway.supported_currencies?.join(', ')}</p>
                                  </div>
                                </div>
                                {gateway.is_primary && (
                                  <Badge className="bg-green-500">Recommended</Badge>
                                )}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </RadioGroup>
                    </div>
                  )}

                  {/* UPI Section */}
                  {paymentMethod === 'upi' && (
                    <div className="space-y-4">
                      <div>
                        <Label className="mb-3 block">Select UPI App</Label>
                        <div className="grid grid-cols-2 gap-3">
                          {upiApps.map(app => (
                            <button key={app.id} type="button"
                              onClick={() => setSelectedUpiApp(app.id)}
                              className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                                selectedUpiApp === app.id ? 'border-purple-500 bg-purple-50' : 'border-slate-200 hover:border-purple-300'
                              }`}>
                              <span className="text-2xl">{app.icon}</span>
                              <span className="font-medium text-slate-800 text-sm">{app.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <Label>Or Enter UPI ID</Label>
                        <Input
                          type="text"
                          placeholder="yourname@upi"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                        />
                        <p className="text-xs text-slate-500 mt-1">e.g. mobilenumber@paytm, name@okicici</p>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <p className="text-sm text-purple-900">📲 You will be redirected to your selected UPI app to complete the payment securely.</p>
                      </div>
                    </div>
                  )}

                  {/* Card Section */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <Label>Card Number</Label>
                        <Input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          value={paymentData.cardNumber}
                          onChange={(e) => setPaymentData({...paymentData, cardNumber: e.target.value})}
                          maxLength={19}
                          required
                        />
                      </div>
                      <div>
                        <Label>Cardholder Name</Label>
                        <Input
                          type="text"
                          placeholder="John Doe"
                          value={paymentData.cardName}
                          onChange={(e) => setPaymentData({...paymentData, cardName: e.target.value})}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Expiry Date</Label>
                          <Input
                            type="text"
                            placeholder="MM/YY"
                            value={paymentData.expiry}
                            onChange={(e) => setPaymentData({...paymentData, expiry: e.target.value})}
                            maxLength={5}
                            required
                          />
                        </div>
                        <div>
                          <Label>CVV</Label>
                          <Input
                            type="text"
                            placeholder="123"
                            value={paymentData.cvv}
                            onChange={(e) => setPaymentData({...paymentData, cvv: e.target.value})}
                            maxLength={4}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedGateway && (
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-900">
                        💡 Processing via <strong>{selectedGateway.display_name}</strong>
                        {selectedGateway.test_mode && ' (Test Mode)'}
                      </p>
                    </div>
                  )}

                  <div className="pt-4">
                    <Button 
                      type="submit" 
                      size="lg" 
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing Payment...
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          Complete Payment ${price}
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-center text-slate-500 mt-3">
                      By confirming, you agree to our Terms of Service and Privacy Policy
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="border-0 shadow-xl sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-2xl font-bold capitalize">{selectedPlan.name}</h3>
                    {selectedPlan.popular && (
                      <Badge className="bg-purple-500">Popular</Badge>
                    )}
                  </div>
                  
                  <div className="flex gap-2 mb-4">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`flex-1 px-4 py-2 rounded-lg transition-all ${
                        billingCycle === 'monthly'
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('annual')}
                      className={`flex-1 px-4 py-2 rounded-lg transition-all ${
                        billingCycle === 'annual'
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Annual
                    </button>
                  </div>
                </div>

                <div className="space-y-3 py-4 border-y border-slate-200">
                  {selectedPlan.features?.slice(0, 5).map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-sm text-slate-700">{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>${price}</span>
                  </div>
                  {billingCycle === 'annual' && savings > 0 && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Annual Savings</span>
                      <span>-${savings}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold text-slate-900 pt-3 border-t">
                    <span>Total</span>
                    <span>${price}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Billed {billingCycle === 'annual' ? 'annually' : 'monthly'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}