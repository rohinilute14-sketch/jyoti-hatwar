import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Check } from "lucide-react";

export default function ConnectAccountDialog({ open, onOpenChange, platforms, onPlatformSelect }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Connect Social Media Account</DialogTitle>
          <p className="text-sm text-slate-600">Choose a platform to connect</p>
        </DialogHeader>
        
        <div className="grid md:grid-cols-2 gap-4 pt-4">
          {platforms.map(platform => (
            <div 
              key={platform.value}
              className="p-4 border-2 border-slate-200 rounded-xl hover:border-blue-400 transition-all cursor-pointer"
              onClick={() => {
                onPlatformSelect(platform);
                onOpenChange(false);
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${platform.color} flex items-center justify-center text-2xl shadow-lg`}>
                  {platform.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{platform.label}</h3>
                  <p className="text-xs text-slate-500">{platform.description}</p>
                </div>
              </div>
              
              <div className="space-y-1 mb-3">
                {platform.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                    <Check className="w-3 h-3 text-green-600" />
                    {feature}
                  </div>
                ))}
              </div>

              <Button 
                className={`w-full bg-gradient-to-r ${platform.color} hover:opacity-90`}
                size="sm"
              >
                <ExternalLink className="w-3 h-3 mr-2" />
                Connect
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}