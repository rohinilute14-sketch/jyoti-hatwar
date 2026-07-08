import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"; // Added Dialog imports
import { User, Building2, Upload, Save, Plus, Trash2, Check } from "lucide-react"; // Added Plus, Trash2, Check
import { toast } from "sonner";

export default function Settings() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [userOrganizations, setUserOrganizations] = useState([]);
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false); // New state for dialog
  const [profileData, setProfileData] = useState({
    full_name: "",
    email: "",
    phone: "",
    timezone: ""
  });
  const [orgData, setOrgData] = useState({ // Data for the currently selected/active organization
    name: "",
    logo_url: ""
  });
  const [newOrgData, setNewOrgData] = useState({ // Data for a new organization being created
    name: "",
    logo_url: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  // Helper function for page redirection, assuming a simple path structure
  const createPageUrl = (path) => `/${path.toLowerCase()}`;

  const loadData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    setProfileData({
      full_name: currentUser.full_name || "",
      email: currentUser.email || "",
      phone: currentUser.phone || "",
      timezone: currentUser.timezone || ""
    });

    // Load all organizations owned by this user
    if (currentUser.email) {
      const ownedOrgs = await base44.entities.Organization.filter({ owner_email: currentUser.email });
      setUserOrganizations(ownedOrgs);
    }

    if (currentUser.organization_id) {
      const orgs = await base44.entities.Organization.filter({ id: currentUser.organization_id });
      if (orgs.length > 0) {
        setOrganization(orgs[0]);
        setOrgData({ // Populate orgData with the current organization's details
          name: orgs[0].name || "",
          logo_url: orgs[0].logo_url || ""
        });
      }
    }
  };

  const updateProfileMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      toast.success("Profile updated successfully!");
      queryClient.invalidateQueries(['user']);
    },
  });

  // Removed the original createOrgMutation as creation is now handled by createNewOrgMutation via dialog.

  const updateOrgMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Organization.update(id, data),
    onSuccess: () => {
      toast.success("Workspace updated successfully!");
      queryClient.invalidateQueries(['organizations']);
      loadData(); // Reload data to ensure the list is up-to-date
    },
  });

  const createNewOrgMutation = useMutation({
    mutationFn: (data) => base44.entities.Organization.create(data),
    onSuccess: async (newOrg) => {
      toast.success("Workspace created successfully!");
      await loadData(); // Reload data to get new organization list and set the current one
      setShowCreateWorkspace(false); // Close the dialog
      setNewOrgData({ name: "", logo_url: "" }); // Clear form for new creation
      // Optionally switch to the new org immediately, or let the user choose
      if (userOrganizations.length === 0) { // If this was the first org, switch to it
        await base44.auth.updateMe({ organization_id: newOrg.id });
        window.location.href = createPageUrl("Dashboard");
      }
    },
    onError: (error) => {
      toast.error(`Failed to create workspace: ${error.message || 'An unknown error occurred'}`);
    }
  });

  const deleteOrgMutation = useMutation({
    mutationFn: (id) => base44.entities.Organization.delete(id),
    onSuccess: (_, id) => {
      toast.success("Workspace deleted successfully!");
      queryClient.invalidateQueries(['organizations']);
      loadData();
      if (organization && organization.id === id) {
        setOrganization(null);
        setOrgData({ name: "", logo_url: "" });
      }
    },
    onError: (error) => {
      toast.error(`Failed to delete workspace: ${error.message || 'An unknown error occurred'}`);
    }
  });

  const handleUpdateProfile = () => {
    updateProfileMutation.mutate(profileData);
  };

  // This function now ONLY handles updating the CURRENTLY SELECTED workspace.
  const handleCreateOrUpdateOrg = () => {
    if (organization && organization.id) {
      updateOrgMutation.mutate({ id: organization.id, data: orgData });
    } else {
      toast.error("No workspace selected to update. Please select one or create a new one.");
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      updateProfileMutation.mutate({ avatar_url: file_url });
    } catch (error) {
      toast.error("Failed to upload avatar.");
      console.error("Avatar upload error:", error);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setOrgData({...orgData, logo_url: file_url}); // Updates logo for the currently selected org
    } catch (error) {
      toast.error("Failed to upload logo.");
      console.error("Logo upload error:", error);
    }
  };

  // New handler for creating a new workspace from the dialog
  const handleCreateNewWorkspace = () => {
    if (!user || !user.email) {
      toast.error("User email is not available to create an organization.");
      return;
    }
    if (!newOrgData.name) {
      toast.error("Workspace name is required.");
      return;
    }
    createNewOrgMutation.mutate({
      ...newOrgData,
      owner_email: user.email,
      subscription_plan: 'free',
      subscription_status: 'trial',
      trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
    });
  };

  // New handler for switching workspaces
  const handleSwitchWorkspace = async (orgId) => {
    const selectedOrg = userOrganizations.find(o => o.id === orgId);
    if (selectedOrg) {
      setOrganization(selectedOrg);
      setOrgData({ name: selectedOrg.name, logo_url: selectedOrg.logo_url || "" });
      await base44.auth.updateMe({ organization_id: orgId });
      toast.success(`Switched to ${selectedOrg.name}`);
      window.location.href = createPageUrl("Dashboard"); // Redirect to Dashboard after switching
    } else {
      toast.error("Selected workspace not found.");
    }
  };

  // New handler for deleting workspaces
  const handleDeleteWorkspace = (orgId) => {
    if (confirm("Are you sure you want to delete this workspace? This action cannot be undone.")) {
      deleteOrgMutation.mutate(orgId);
    }
  };


  return (
    <div className="p-4 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Settings</h1>
          <p className="text-sm sm:text-base text-slate-600">Manage your account and workspace settings</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="bg-white shadow-md w-full flex-wrap h-auto">
            <TabsTrigger value="profile" className="flex-1 sm:flex-none text-xs sm:text-sm">Profile</TabsTrigger>
            <TabsTrigger value="workspace" className="flex-1 sm:flex-none text-xs sm:text-sm whitespace-nowrap">Current Workspace</TabsTrigger> {/* Changed label */}
            <TabsTrigger value="workspaces" className="flex-1 sm:flex-none text-xs sm:text-sm whitespace-nowrap">
              All Workspaces ({userOrganizations.length}) {/* Changed label */}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <User className="w-4 h-4 sm:w-5 sm:h-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
                  <Avatar className="w-20 h-20 sm:w-24 sm:h-24 border-4 border-blue-100">
                    <AvatarImage src={user?.avatar_url} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xl sm:text-2xl">
                      {user?.full_name?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center sm:text-left">
                    <label className="cursor-pointer">
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                      <Button variant="outline" asChild size="sm" className="w-full sm:w-auto">
                        <span>
                          <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                          Change Avatar
                        </span>
                      </Button>
                    </label>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2">JPG, PNG or GIF (max. 2MB)</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs sm:text-sm">Full Name</Label>
                    <Input
                      value={profileData.full_name}
                      onChange={(e) => setProfileData({...profileData, full_name: e.target.value})}
                      placeholder="John Doe"
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Email</Label>
                    <Input
                      value={profileData.email}
                      disabled
                      className="bg-slate-50 text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Phone</Label>
                    <Input
                      value={profileData.phone}
                      onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                      placeholder="+1 234 567 8900"
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Timezone</Label>
                    <Input
                      value={profileData.timezone}
                      onChange={(e) => setProfileData({...profileData, timezone: e.target.value})}
                      placeholder="America/New_York"
                      className="text-sm"
                    />
                  </div>
                </div>

                <Button onClick={handleUpdateProfile} className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workspace">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  Current Workspace Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {!organization ? (
                  <div className="p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-xs sm:text-sm text-blue-900">
                      ℹ️ You haven't selected a workspace yet. Please create one or switch to an existing workspace from the "All Workspaces" tab.
                    </p>
                    <Button onClick={() => setShowCreateWorkspace(true)} className="mt-4 w-full sm:w-auto text-sm">Create New Workspace</Button>
                  </div>
                ) : (
                  <>
                    <div className="p-3 sm:p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                      <div className="flex items-center gap-3 sm:gap-4">
                        {organization.logo_url && (
                          <img src={organization.logo_url} alt={organization.name} className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg border-2 border-white shadow" />
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{organization.name}</h3>
                          <div className="flex gap-2 mt-1 flex-wrap">
                            <Badge className="capitalize text-xs">{organization.subscription_plan}</Badge>
                            <Badge variant={organization.subscription_status === 'active' ? 'default' : 'secondary'} className="text-xs">
                              {organization.subscription_status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs sm:text-sm">Workspace Name</Label>
                      <Input
                        value={orgData.name}
                        onChange={(e) => setOrgData({...orgData, name: e.target.value})}
                        placeholder="My Company"
                        className="text-sm"
                      />
                    </div>

                    <div>
                      <Label className="text-xs sm:text-sm">Workspace Logo</Label>
                      <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                        {orgData.logo_url && (
                          <img src={orgData.logo_url} alt="Logo" className="w-16 h-16 rounded-lg border-2 border-slate-200" />
                        )}
                        <label className="cursor-pointer w-full sm:w-auto">
                          <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                          <Button variant="outline" asChild size="sm" className="w-full sm:w-auto">
                            <span>
                              <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                              Upload Logo
                            </span>
                          </Button>
                        </label>
                      </div>
                    </div>

                    <Button onClick={handleCreateOrUpdateOrg} className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600">
                      <Save className="w-4 h-4 mr-2" />
                      Update Workspace
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workspaces">
            <div className="space-y-6">
              <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold mb-2">Manage Your Workspaces</h2>
                      <p className="text-sm sm:text-base text-white/80">You own {userOrganizations.length} workspace{userOrganizations.length !== 1 ? 's' : ''}</p>
                    </div>
                    <Button
                      onClick={() => setShowCreateWorkspace(true)}
                      variant="secondary"
                      size="lg"
                      className="w-full sm:w-auto"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create New
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {userOrganizations.length === 0 ? (
                <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
                  <CardContent className="text-center py-12">
                    <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg sm:text-xl font-semibold text-slate-900 mb-2">No Workspaces Yet</h3>
                    <p className="text-sm sm:text-base text-slate-600 mb-6 px-4">Create your first workspace to get started with SocialFlow</p>
                    <Button
                      onClick={() => setShowCreateWorkspace(true)}
                      size="lg"
                      className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create Your First Workspace
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {userOrganizations.map(org => (
                    <Card 
                      key={org.id} 
                      className={`border-2 transition-all hover:shadow-xl ${
                        org.id === organization?.id
                          ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300 shadow-lg'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <CardHeader>
                        <div className="flex flex-col sm:flex-row items-start justify-between gap-2">
                          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                            {org.logo_url ? (
                              <img src={org.logo_url} alt={org.name} className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 border-white shadow-md" />
                            ) : (
                              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl sm:text-2xl shadow-md">
                                {org.name?.[0]?.toUpperCase()}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-slate-900 text-base sm:text-lg truncate">{org.name}</h3>
                              <p className="text-xs sm:text-sm text-slate-600">{org.team_size || 0} members</p>
                            </div>
                          </div>
                          {org.id === organization?.id && (
                            <Badge className="bg-green-500 text-xs">
                              <Check className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex gap-2 flex-wrap">
                          <Badge className="capitalize text-xs">{org.subscription_plan}</Badge>
                          <Badge variant={org.subscription_status === 'active' ? 'default' : 'secondary'} className="text-xs">
                            {org.subscription_status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 p-2 sm:p-3 bg-white rounded-lg border border-slate-200">
                          <div className="text-center">
                            <p className="text-[10px] sm:text-xs text-slate-600">Posts</p>
                            <p className="text-sm sm:text-base font-bold text-slate-900">{org.monthly_post_limit || '∞'}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] sm:text-xs text-slate-600">Team</p>
                            <p className="text-sm sm:text-base font-bold text-slate-900">{org.team_size || 0}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] sm:text-xs text-slate-600">Status</p>
                            <p className="text-[10px] sm:text-xs font-bold text-slate-900 capitalize">{org.subscription_status}</p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {org.id === organization?.id ? (
                            <Button variant="outline" className="flex-1 text-xs sm:text-sm" size="sm" disabled>
                              <Check className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                              Current
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              className="flex-1 text-xs sm:text-sm"
                              size="sm"
                              onClick={() => handleSwitchWorkspace(org.id)}
                            >
                              Switch To
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 sm:h-9 sm:w-9 text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteWorkspace(org.id)}
                          >
                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Dialog for creating a new workspace */}
        <Dialog open={showCreateWorkspace} onOpenChange={setShowCreateWorkspace}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Workspace</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label>Workspace Name *</Label>
                <Input
                  value={newOrgData.name}
                  onChange={(e) => setNewOrgData({...newOrgData, name: e.target.value})}
                  placeholder="My New Workspace"
                />
              </div>

              <div>
                <Label>Workspace Logo (Optional)</Label>
                <div className="flex items-center gap-4 mt-2">
                  {newOrgData.logo_url && (
                    <img src={newOrgData.logo_url} alt="Logo" className="w-16 h-16 rounded-lg border-2 border-slate-200" />
                  )}
                  <label className="cursor-pointer">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={async (e) => {
                        const file = e.target.files[0];
                        if (file) {
                          try {
                            const { file_url } = await base44.integrations.Core.UploadFile({ file });
                            setNewOrgData({...newOrgData, logo_url: file_url});
                          } catch (error) {
                            toast.error("Failed to upload logo.");
                            console.error("Logo upload error:", error);
                          }
                        }
                      }} 
                      className="hidden" 
                    />
                    <Button variant="outline" asChild>
                      <span>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Logo
                      </span>
                    </Button>
                  </label>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  ✨ Your new workspace will start with a 14-day free trial on the Free plan. You can upgrade anytime!
                </p>
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowCreateWorkspace(false);
                    setNewOrgData({ name: "", logo_url: "" }); // Clear form on cancel
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateNewWorkspace}
                  disabled={!newOrgData.name} // Disable if name is empty
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Create Workspace
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}