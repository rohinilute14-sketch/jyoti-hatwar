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
import { Loader2, CheckCircle, Shield } from "lucide-react";

export default function OAuthSimulator({ open, onOpenChange, platform, organizationId, onSuccess }) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState('auth'); // auth, loading, success
  const [accountData, setAccountData] = useState({
    username: '',
    password: ''
  });

  useEffect(() => {
    if (open) {
      setStep('auth');
      setAccountData({ username: '', password: '' });
    }
  }, [open]);

  const connectMutation = useMutation({
    mutationFn: async (data) => {
      // Simulate OAuth delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      return base44.entities.SocialAccount.create(data);
    },
    onSuccess: () => {
      setStep('success');
      queryClient.invalidateQueries(['socialAccounts']);
      setTimeout(() => {
        onOpenChange(false);
        onSuccess?.();
      }, 1500);
    },
    onError: (error) => {
      console.error('Error connecting account:', error);
      setStep('auth');
      // You could add error state here
    },
  });

  const handleConnect = (e) => {
    e.preventDefault();
    setStep('loading');
    
    connectMutation.mutate({
      organization_id: organizationId,
      platform: platform?.value,
      account_name: accountData.username,
      account_id: `${platform?.value}_${Date.now()}`,
      status: 'connected',
      followers_count: Math.floor(Math.random() * 50000) + 1000,
      last_synced: new Date().toISOString()
    });
  };

  if (!platform) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{platform.icon}</span>
            Connect {platform.label}
          </DialogTitle>
        </DialogHeader>

        {step === 'auth' && (
          <form onSubmit={handleConnect} className="space-y-6 pt-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-medium mb-1">Secure OAuth Connection</p>
                  <p className="text-xs">We'll redirect you to {platform.label} to authorize access. We only request permissions needed for posting and analytics.</p>
                </div>
              </div>
            </div>

            <div>
              <Label>{platform.label} Username/Email</Label>
              <Input
                type="text"
                placeholder={`your${platform.value}account`}
                value={accountData.username}
                onChange={(e) => setAccountData({...accountData, username: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Password (Demo Only)</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={accountData.password}
                onChange={(e) => setAccountData({...accountData, password: e.target.value})}
                required
              />
              <p className="text-xs text-slate-500 mt-1">
                This is a demo. In production, you'll be redirected to {platform.label} for secure authentication.
              </p>
            </div>

            <div className="space-y-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
              <p className="font-semibold">We'll be able to:</p>
              <ul className="space-y-1 ml-4">
                <li>• View your profile information</li>
                <li>• Post content on your behalf</li>
                <li>• Access your analytics and insights</li>
                <li>• Manage comments and messages</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                type="submit" 
                className={`flex-1 bg-gradient-to-r ${platform.color}`}
                disabled={!accountData.username || !accountData.password}
              >
                Authorize Access
              </Button>
            </div>
          </form>
        )}

        {step === 'loading' && (
          <div className="py-12 text-center">
            <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${platform.color} flex items-center justify-center`}>
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Connecting to {platform.label}</h3>
            <p className="text-sm text-slate-600">Please wait while we establish a secure connection...</p>
          </div>
        )}

        {step === 'success' && (
          <div className="py-12 text-center">
            <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${platform.color} flex items-center justify-center`}>
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Successfully Connected!</h3>
            <p className="text-sm text-slate-600">Your {platform.label} account has been connected to SocialFlow</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}