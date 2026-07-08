import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Settings, Key, Smartphone, Globe, CheckCircle2 } from "lucide-react";

export default function WhatsAppSettings({ organization }) {
  const [apiKey, setApiKey] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [connected, setConnected] = useState(false);

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            WhatsApp Business API Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">Connection Status</h3>
              <p className="text-sm text-slate-600">
                {connected ? 'Connected to WhatsApp Business API' : 'Not connected'}
              </p>
            </div>
            <Badge className={connected ? 'bg-green-500' : 'bg-slate-400'}>
              {connected ? <CheckCircle2 className="w-4 h-4 mr-1" /> : null}
              {connected ? 'Connected' : 'Disconnected'}
            </Badge>
          </div>

          <div>
            <Label className="flex items-center gap-2 mb-2">
              <Key className="w-4 h-4" />
              WhatsApp Business API Key
            </Label>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
            />
            <p className="text-xs text-slate-500 mt-1">
              Get your API key from WhatsApp Business Platform
            </p>
          </div>

          <div>
            <Label className="flex items-center gap-2 mb-2">
              <Smartphone className="w-4 h-4" />
              Business Phone Number
            </Label>
            <Input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1234567890"
            />
            <p className="text-xs text-slate-500 mt-1">
              Your verified WhatsApp Business phone number
            </p>
          </div>

          <div>
            <Label className="flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4" />
              Webhook URL
            </Label>
            <Input
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://your-domain.com/whatsapp/webhook"
              disabled
            />
            <p className="text-xs text-slate-500 mt-1">
              Configure this URL in your WhatsApp Business Platform
            </p>
          </div>

          <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600">
            Save Settings & Connect
          </Button>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm text-slate-700">
            <li className="flex gap-3">
              <span className="font-bold text-green-600">1.</span>
              <span>Sign up for WhatsApp Business Platform at business.whatsapp.com</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-green-600">2.</span>
              <span>Verify your business and phone number</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-green-600">3.</span>
              <span>Get your API credentials from the platform</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-green-600">4.</span>
              <span>Enter your credentials above and connect</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-green-600">5.</span>
              <span>Create templates and set up automations</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}