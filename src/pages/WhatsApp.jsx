import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle,
  Plus,
  Send,
  Users,
  Zap,
  FileText,
  BarChart3,
  Settings,
  CheckCircle2,
  Clock,
  XCircle,
  Wifi,
  WifiOff,
  AlertCircle
} from "lucide-react";
import WhatsAppTemplateEditor from "../components/whatsapp/WhatsAppTemplateEditor";
import WhatsAppAutomationEditor from "../components/whatsapp/WhatsAppAutomationEditor";
import WhatsAppContacts from "../components/whatsapp/WhatsAppContacts";
import WhatsAppMessages from "../components/whatsapp/WhatsAppMessages";
import WhatsAppSettings from "../components/whatsapp/WhatsAppSettings";
import WhatsAppRecharge from "../components/whatsapp/WhatsAppRecharge";

export default function WhatsApp() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [showAutomationEditor, setShowAutomationEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [editingAutomation, setEditingAutomation] = useState(null);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    if (currentUser.organization_id) {
      const orgs = await base44.entities.Organization.filter({ id: currentUser.organization_id });
      if (orgs.length > 0) {
        setOrganization(orgs[0]);
        // Check if WhatsApp Business API is connected
        const settings = orgs[0].settings?.whatsapp;
        setApiConnected(settings?.api_key && settings?.phone_number_id);
      }
    }
  };

  const { data: templates = [] } = useQuery({
    queryKey: ['whatsappTemplates', organization?.id],
    queryFn: () => organization ? base44.entities.WhatsAppTemplate.filter({ organization_id: organization.id }) : [],
    enabled: !!organization,
  });

  const { data: automations = [] } = useQuery({
    queryKey: ['whatsappAutomations', organization?.id],
    queryFn: () => organization ? base44.entities.WhatsAppAutomation.filter({ organization_id: organization.id }) : [],
    enabled: !!organization,
  });

  const { data: contacts = [] } = useQuery({
    queryKey: ['whatsappContacts', organization?.id],
    queryFn: () => organization ? base44.entities.WhatsAppContact.filter({ organization_id: organization.id }) : [],
    enabled: !!organization,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['whatsappMessages', organization?.id],
    queryFn: () => organization ? base44.entities.WhatsAppMessage.filter({ organization_id: organization.id }) : [],
    enabled: !!organization,
  });

  const stats = [
    { 
      title: "Templates", 
      value: templates.length, 
      icon: FileText, 
      color: "from-blue-500 to-blue-600",
      approved: templates.filter(t => t.status === 'approved').length
    },
    { 
      title: "Automations", 
      value: automations.length, 
      icon: Zap, 
      color: "from-purple-500 to-purple-600",
      active: automations.filter(a => a.is_active).length
    },
    { 
      title: "Contacts", 
      value: contacts.length, 
      icon: Users, 
      color: "from-green-500 to-green-600",
      optedIn: contacts.filter(c => c.opt_in).length
    },
    { 
      title: "Messages Sent", 
      value: messages.filter(m => m.direction === 'outbound').length, 
      icon: Send, 
      color: "from-orange-500 to-orange-600",
      delivered: messages.filter(m => m.status === 'delivered').length
    },
  ];

  const handleEditTemplate = (template) => {
    setEditingTemplate(template);
    setShowTemplateEditor(true);
  };

  const handleCreateTemplate = () => {
    setEditingTemplate(null);
    setShowTemplateEditor(true);
  };

  const handleEditAutomation = (automation) => {
    setEditingAutomation(automation);
    setShowAutomationEditor(true);
  };

  const handleCreateAutomation = () => {
    setEditingAutomation(null);
    setShowAutomationEditor(true);
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">WhatsApp Business</h1>
            <p className="text-sm sm:text-base text-slate-600">Advanced automation and messaging platform</p>
          </div>
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-xl">
            <MessageCircle className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
        </div>

        {!apiConnected && (
          <Card className="border-0 shadow-xl bg-gradient-to-r from-orange-50 to-red-50 border-l-4 border-l-orange-500">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center flex-shrink-0">
                  <WifiOff className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
                    <h3 className="font-semibold text-slate-900 text-base sm:text-lg">WhatsApp Business API Not Connected</h3>
                  </div>
                  <p className="text-sm text-slate-700 mb-4">
                    Connect your WhatsApp Business API to start sending messages, creating templates, and automating conversations.
                  </p>
                  <Button 
                    onClick={() => document.querySelector('[value="settings"]')?.click()}
                    className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Connect WhatsApp API
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="border-0 shadow-lg bg-white/80 backdrop-blur">
              <CardHeader className="pb-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg mb-2`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                {stat.approved !== undefined && (
                  <p className="text-xs text-green-600 mt-1">{stat.approved} approved</p>
                )}
                {stat.active !== undefined && (
                  <p className="text-xs text-green-600 mt-1">{stat.active} active</p>
                )}
                {stat.optedIn !== undefined && (
                  <p className="text-xs text-green-600 mt-1">{stat.optedIn} opted in</p>
                )}
                {stat.delivered !== undefined && (
                  <p className="text-xs text-green-600 mt-1">{stat.delivered} delivered</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="templates" className="space-y-6">
          <TabsList className="bg-white shadow-md w-full justify-start overflow-x-auto flex-nowrap">
            <TabsTrigger value="templates" className="whitespace-nowrap">Templates</TabsTrigger>
            <TabsTrigger value="automations" className="whitespace-nowrap">Automations</TabsTrigger>
            <TabsTrigger value="contacts" className="whitespace-nowrap">Contacts</TabsTrigger>
            <TabsTrigger value="messages" className="whitespace-nowrap">Messages</TabsTrigger>
            <TabsTrigger value="analytics" className="whitespace-nowrap">Analytics</TabsTrigger>
            <TabsTrigger value="recharge" className="whitespace-nowrap">💳 Recharge</TabsTrigger>
            <TabsTrigger value="settings" className="whitespace-nowrap">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="templates">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <CardTitle className="text-lg sm:text-xl">Message Templates</CardTitle>
                  <Button onClick={handleCreateTemplate} className="bg-gradient-to-r from-green-600 to-emerald-600 w-full sm:w-auto">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Template
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {templates.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 mb-4">No templates created yet</p>
                    <Button onClick={handleCreateTemplate} variant="outline">
                      Create Your First Template
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {templates.map(template => (
                      <div 
                        key={template.id}
                        className="p-4 border-2 border-slate-200 rounded-xl hover:border-green-500 transition-all cursor-pointer active:scale-95"
                        onClick={() => handleEditTemplate(template)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-slate-900">{template.name}</h3>
                            <Badge variant="secondary" className="text-xs mt-1 capitalize">
                              {template.category}
                            </Badge>
                          </div>
                          <Badge className={
                            template.status === 'approved' ? 'bg-green-500' :
                            template.status === 'pending' ? 'bg-yellow-500' :
                            template.status === 'rejected' ? 'bg-red-500' :
                            'bg-slate-400'
                          }>
                            {template.status === 'approved' ? <CheckCircle2 className="w-3 h-3 mr-1" /> :
                             template.status === 'pending' ? <Clock className="w-3 h-3 mr-1" /> :
                             template.status === 'rejected' ? <XCircle className="w-3 h-3 mr-1" /> : null}
                            {template.status}
                          </Badge>
                        </div>
                        {template.header && (
                          <div className="mb-2 text-xs text-slate-600 font-semibold uppercase">
                            {template.header.type} Header
                          </div>
                        )}
                        <p className="text-sm text-slate-600 line-clamp-3">{template.body}</p>
                        {template.buttons && template.buttons.length > 0 && (
                          <div className="mt-3 flex gap-1 flex-wrap">
                            {template.buttons.map((btn, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {btn.text}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="automations">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <CardTitle className="text-lg sm:text-xl">Automation Workflows</CardTitle>
                  <Button onClick={handleCreateAutomation} className="bg-gradient-to-r from-purple-600 to-pink-600 w-full sm:w-auto">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Automation
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {automations.length === 0 ? (
                  <div className="text-center py-12">
                    <Zap className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 mb-4">No automations created yet</p>
                    <Button onClick={handleCreateAutomation} variant="outline">
                      Create Your First Automation
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {automations.map(automation => (
                      <div 
                        key={automation.id}
                        className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200 hover:shadow-lg transition-all cursor-pointer active:scale-95"
                        onClick={() => handleEditAutomation(automation)}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 mb-1 truncate">{automation.name}</h3>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                              <Badge variant="secondary" className="capitalize text-xs">
                                {automation.trigger_type}
                              </Badge>
                              {automation.trigger_value && (
                                <span className="text-xs truncate">→ "{automation.trigger_value}"</span>
                              )}
                              {automation.delay_minutes > 0 && (
                                <Badge variant="outline" className="text-xs">Delay: {automation.delay_minutes}m</Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <div className="text-left sm:text-right">
                              <p className="text-sm text-slate-600">{automation.sent_count} sent</p>
                            </div>
                            <Badge className={automation.is_active ? 'bg-green-500' : 'bg-slate-400'}>
                              {automation.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contacts">
            <WhatsAppContacts contacts={contacts} organization={organization} />
          </TabsContent>

          <TabsContent value="messages">
            <WhatsAppMessages messages={messages} contacts={contacts} />
          </TabsContent>

          <TabsContent value="analytics">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle>WhatsApp Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6">
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                    <p className="text-sm text-blue-900 mb-1">Message Delivery Rate</p>
                    <p className="text-2xl sm:text-3xl font-bold text-blue-600">
                      {messages.length > 0 
                        ? Math.round((messages.filter(m => m.status === 'delivered').length / messages.filter(m => m.direction === 'outbound').length) * 100)
                        : 0}%
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl">
                    <p className="text-sm text-green-900 mb-1">Read Rate</p>
                    <p className="text-2xl sm:text-3xl font-bold text-green-600">
                      {messages.length > 0 
                        ? Math.round((messages.filter(m => m.status === 'read').length / messages.filter(m => m.direction === 'outbound').length) * 100)
                        : 0}%
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl">
                    <p className="text-sm text-purple-900 mb-1">Response Rate</p>
                    <p className="text-2xl sm:text-3xl font-bold text-purple-600">
                      {messages.length > 0 
                        ? Math.round((messages.filter(m => m.direction === 'inbound').length / messages.filter(m => m.direction === 'outbound').length) * 100)
                        : 0}%
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3">Automation Performance</h3>
                    {automations.map(automation => (
                      <div key={automation.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg mb-2">
                        <span className="text-sm text-slate-900">{automation.name}</span>
                        <span className="text-sm font-semibold text-slate-600">{automation.sent_count} messages</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recharge">
            <WhatsAppRecharge organization={organization} />
          </TabsContent>

          <TabsContent value="settings">
            <WhatsAppSettings organization={organization} />
          </TabsContent>
        </Tabs>

        {showTemplateEditor && (
          <WhatsAppTemplateEditor
            open={showTemplateEditor}
            onOpenChange={setShowTemplateEditor}
            template={editingTemplate}
            organization={organization}
          />
        )}

        {showAutomationEditor && (
          <WhatsAppAutomationEditor
            open={showAutomationEditor}
            onOpenChange={setShowAutomationEditor}
            automation={editingAutomation}
            organization={organization}
            templates={templates}
          />
        )}
      </div>
    </div>
  );
}