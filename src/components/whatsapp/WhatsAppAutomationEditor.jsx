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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

export default function WhatsAppAutomationEditor({ open, onOpenChange, automation, organization, templates }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: "",
    trigger_type: "keyword",
    trigger_value: "",
    template_id: "",
    delay_minutes: 0,
    is_active: true,
  });

  useEffect(() => {
    if (automation) {
      setFormData({
        name: automation.name,
        trigger_type: automation.trigger_type,
        trigger_value: automation.trigger_value || "",
        template_id: automation.template_id || "",
        delay_minutes: automation.delay_minutes || 0,
        is_active: automation.is_active,
      });
    } else {
      setFormData({
        name: "",
        trigger_type: "keyword",
        trigger_value: "",
        template_id: "",
        delay_minutes: 0,
        is_active: true,
      });
    }
  }, [automation, open]);

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (automation) {
        return base44.entities.WhatsAppAutomation.update(automation.id, data);
      }
      return base44.entities.WhatsAppAutomation.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['whatsappAutomations']);
      onOpenChange(false);
    },
  });

  const handleSave = () => {
    if (!organization || !formData.name) return;

    saveMutation.mutate({
      ...formData,
      organization_id: organization.id,
      sent_count: automation ? automation.sent_count : 0,
    });
  };

  const approvedTemplates = templates.filter(t => t.status === 'approved');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{automation ? 'Edit' : 'Create'} Automation</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div>
            <Label>Automation Name</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Welcome New Contacts"
            />
          </div>

          <div>
            <Label>Trigger Type</Label>
            <Select value={formData.trigger_type} onValueChange={(value) => setFormData({ ...formData, trigger_type: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="keyword">Keyword</SelectItem>
                <SelectItem value="new_contact">New Contact</SelectItem>
                <SelectItem value="schedule">Schedule</SelectItem>
                <SelectItem value="webhook">Webhook</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(formData.trigger_type === 'keyword' || formData.trigger_type === 'schedule') && (
            <div>
              <Label>
                {formData.trigger_type === 'keyword' ? 'Trigger Keyword' : 'Schedule (Cron Format)'}
              </Label>
              <Input
                value={formData.trigger_value}
                onChange={(e) => setFormData({ ...formData, trigger_value: e.target.value })}
                placeholder={formData.trigger_type === 'keyword' ? 'START, HELP, INFO' : '0 9 * * *'}
              />
              {formData.trigger_type === 'schedule' && (
                <p className="text-xs text-slate-500 mt-1">
                  Example: "0 9 * * *" runs daily at 9 AM
                </p>
              )}
            </div>
          )}

          <div>
            <Label>Select Template</Label>
            <Select value={formData.template_id} onValueChange={(value) => setFormData({ ...formData, template_id: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a template" />
              </SelectTrigger>
              <SelectContent>
                {approvedTemplates.map(template => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {approvedTemplates.length === 0 && (
              <p className="text-xs text-orange-600 mt-1">
                No approved templates available. Create and get approval for templates first.
              </p>
            )}
          </div>

          <div>
            <Label>Delay Before Sending: {formData.delay_minutes} minutes</Label>
            <Slider
              value={[formData.delay_minutes]}
              onValueChange={([value]) => setFormData({ ...formData, delay_minutes: value })}
              min={0}
              max={1440}
              step={5}
              className="mt-2"
            />
            <p className="text-xs text-slate-500 mt-1">
              Wait time before sending the message (0-1440 minutes / 24 hours)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-5 h-5 cursor-pointer"
            />
            <Label className="cursor-pointer">Automation is active</Label>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <h4 className="font-semibold text-purple-900 mb-2">How This Works</h4>
            <ul className="text-sm text-purple-700 space-y-1">
              <li>• {formData.trigger_type === 'keyword' && 'When someone sends the keyword, automation triggers'}
              {formData.trigger_type === 'new_contact' && 'When a new contact is added, automation triggers'}
              {formData.trigger_type === 'schedule' && 'Automation runs on the specified schedule'}
              {formData.trigger_type === 'webhook' && 'When webhook is called, automation triggers'}</li>
              <li>• Wait {formData.delay_minutes} minutes before sending</li>
              <li>• Send the selected WhatsApp template message</li>
            </ul>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600">
              {automation ? 'Update' : 'Create'} Automation
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}