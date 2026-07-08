import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useTheme } from "@/lib/ThemeContext";
import {
  LayoutDashboard,
  Calendar,
  FileText,
  BarChart3,
  Users,
  Settings,
  Share2,
  CreditCard,
  Shield,
  Menu,
  Image as ImageIcon,
  X,
  ChevronDown,
  LogOut,
  Plus,
  MessageSquare,
  MessageCircle,
  Sun,
  Moon
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const navigationItems = [
  { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard, roles: ["admin", "user"] },
  { title: "Content Calendar", url: createPageUrl("Calendar"), icon: Calendar, roles: ["admin", "user"] },
  { title: "Posts", url: createPageUrl("Posts"), icon: FileText, roles: ["admin", "user"] },
  { title: "Analytics", url: createPageUrl("Analytics"), icon: BarChart3, roles: ["admin", "user"] },
  { title: "Social Accounts", url: createPageUrl("SocialAccounts"), icon: Share2, roles: ["admin", "user"] },
  { title: "WhatsApp", url: createPageUrl("WhatsApp"), icon: MessageSquare, roles: ["admin", "user"] },
  { title: "Team", url: createPageUrl("Team"), icon: Users, roles: ["admin", "user"] },
  { title: "Chat", url: createPageUrl("Chat"), icon: MessageCircle, roles: ["admin", "user"] },
  { title: "Image Editor", url: createPageUrl("ImageEditor"), icon: ImageIcon, roles: ["admin", "user"] },
  { title: "Billing", url: createPageUrl("Billing"), icon: CreditCard, roles: ["admin", "user"] },
  { title: "Admin Panel", url: createPageUrl("AdminPanel"), icon: Settings, roles: ["admin", "user"] },
  { title: "Super Admin", url: createPageUrl("SuperAdmin"), icon: Shield, roles: ["admin"], superAdminOnly: true },
];

function LayoutInner({ children }) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { setOpenMobile, isMobile } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [organization, setOrganization] = useState(null);
  const [userOrganizations, setUserOrganizations] = useState([]);

  useEffect(() => {
    if (user) {
      loadOrganizationData();
    }
  }, [user]);

  const loadOrganizationData = async () => {
    try {
      const ownedOrgs = await base44.entities.Organization.filter({ owner_email: user.email });
      const memberOrgs = await base44.entities.TeamMember.filter({ user_email: user.email, status: 'active' });

      const memberOrgIds = memberOrgs.map(m => m.organization_id);
      const memberOrgDetails = memberOrgIds.length > 0
        ? await Promise.all(memberOrgIds.map(id => base44.entities.Organization.filter({ id })))
        : [];

      const allOrgsRaw = [...ownedOrgs, ...memberOrgDetails.flat()];
      const uniqueOrgIds = new Set(allOrgsRaw.map(org => org.id));
      const allOrgs = Array.from(uniqueOrgIds).map(id => allOrgsRaw.find(org => org.id === id));

      setUserOrganizations(allOrgs);

      if (user.organization_id) {
        const orgs = await base44.entities.Organization.filter({ id: user.organization_id });
        if (orgs.length > 0) {
          setOrganization(orgs[0]);
        }
      } else if (allOrgs.length > 0) {
        setOrganization(allOrgs[0]);
        await base44.auth.updateMe({ organization_id: allOrgs[0].id });
      }
    } catch (error) {
      console.error("Error loading organizations:", error);
    }
  };

  const handleOrganizationSwitch = async (orgId) => {
    const selectedOrg = userOrganizations.find(o => o.id === orgId);
    if (selectedOrg) {
      setOrganization(selectedOrg);
      await base44.auth.updateMe({ organization_id: orgId });
      window.location.reload();
    }
  };

  const filteredNavItems = navigationItems.filter(item => {
    if (!user) return true; // Show all while loading or default
    if (item.superAdminOnly && user.role !== 'admin') return false;
    if (item.roles && !item.roles.includes(user.role)) return false;
    return true;
  });

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar className="border-r border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        <SidebarHeader className="border-b border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-200">
              <Share2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight leading-none mb-1">SocialFlow</h2>
              <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-widest">Media Suite</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="p-3">
          {organization && (
            <div className="mb-4">
              {userOrganizations.length > 1 ? (
                <div className="space-y-2">
                  <Select value={organization.id} onValueChange={handleOrganizationSwitch}>
                    <SelectTrigger className="w-full bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500 transition-all rounded-xl shadow-sm h-14">
                      <SelectValue>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-blue-200 dark:shadow-blue-900">
                            {organization.logo_url ? (
                              <img src={organization.logo_url} alt={organization.name} className="w-full h-full rounded-lg object-cover" />
                            ) : (
                              organization.name?.[0]?.toUpperCase()
                            )}
                          </div>
                          <div className="flex-1 text-left">
                            <div className="font-bold text-slate-900 dark:text-white text-sm truncate">{organization.name}</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-tighter font-semibold">{organization.subscription_plan}</div>
                          </div>
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900">
                      {userOrganizations.map(org => (
                        <SelectItem key={org.id} value={org.id} className="rounded-lg m-1 dark:focus:bg-slate-800">
                          <div className="flex items-center gap-3 py-1">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 font-bold text-xs">
                              {org.logo_url ? (
                                <img src={org.logo_url} alt={org.name} className="w-full h-full rounded-lg object-cover" />
                              ) : (
                                org.name?.[0]?.toUpperCase()
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-slate-900 dark:text-white">{org.name}</div>
                              <Badge variant="secondary" className="text-[9px] px-1.5 py-0 uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                {org.subscription_plan}
                              </Badge>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-100 dark:shadow-blue-900">
                    {organization.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white text-sm truncate">{organization.name}</div>
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-none uppercase font-bold">
                      {organization.subscription_plan}
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          )}

          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-3 py-4">
              Main Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredNavItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname === item.url}
                      className={`h-11 rounded-xl mb-1 transition-all duration-200 group ${
                        location.pathname === item.url 
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-blue-900 hover:bg-blue-700' 
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Link to={item.url} onClick={handleNavClick} className="flex items-center gap-3 px-4">
                        <item.icon className={`w-[18px] h-[18px] transition-transform duration-200 ${location.pathname === item.url ? 'scale-110' : 'group-hover:scale-110'}`} />
                        <span className="font-semibold text-sm tracking-tight">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-slate-100 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-sm space-y-3">
          {/* THEME TOGGLE */}
          <div className="bg-white/50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-100 dark:border-slate-700 flex justify-between items-center h-12 shadow-inner">
            <button 
              onClick={() => setTheme("light")}
              className={`flex-1 h-full py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 text-xs font-bold leading-none ${theme === 'light' ? 'bg-white shadow-sm text-blue-600 ring-1 ring-slate-100' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Sun className="w-4 h-4" />
              <span>Light</span>
            </button>
            <button 
              onClick={() => setTheme("dark")}
              className={`flex-1 h-full py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 text-xs font-bold leading-none ${theme === 'dark' ? 'bg-slate-900 text-slate-100 shadow-sm shadow-black/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-400'}`}
            >
              <Moon className="w-4 h-4" />
              <span>Dark</span>
            </button>
          </div>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger className="w-full outline-none focus:outline-none">
                <div className="flex items-center gap-3 p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all duration-200 cursor-pointer border border-transparent hover:border-slate-100 group">
                  <Avatar className="w-10 h-10 border-2 border-white dark:border-slate-800 shadow-sm ring-1 ring-slate-100 dark:ring-slate-800">
                    <AvatarImage src={user.avatar_url} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-sm">
                      {user.full_name?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-bold text-slate-900 dark:text-white text-sm truncate leading-tight">{user.full_name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-medium">{user.email}</p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-64 p-2 rounded-2xl shadow-2xl border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 mb-2">
                <div className="px-3 py-2 mb-1 border-b border-slate-50 dark:border-slate-800">
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">Logged in as</p>
                   <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.full_name}</p>
                </div>
                {user.role === 'admin' && (
                  <>
                    <DropdownMenuItem asChild className="rounded-lg h-10 cursor-pointer dark:focus:bg-slate-800 focus:bg-slate-50">
                      <Link to={createPageUrl("SuperAdmin")}>
                        <Shield className="w-4 h-4 mr-3 text-blue-500" />
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Super Admin Panel</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-slate-50 dark:bg-slate-800" />
                  </>
                )}
                <DropdownMenuItem asChild className="rounded-lg h-10 cursor-pointer dark:focus:bg-slate-800 focus:bg-slate-50">
                  <Link to={createPageUrl("Settings")}>
                    <Settings className="w-4 h-4 mr-3 text-slate-500" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Account Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-50 dark:bg-slate-800" />
                <DropdownMenuItem onClick={() => logout()} className="text-red-600 rounded-lg h-10 cursor-pointer hover:bg-red-50 focus:bg-red-50 dark:hover:bg-red-900/20 dark:focus:bg-red-900/20 font-bold transition-colors">
                  <LogOut className="w-4 h-4 mr-3" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </SidebarFooter>
      </Sidebar>

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6 py-4 lg:hidden sticky top-0 z-20">
          <div className="flex items-center justify-between">
            <SidebarTrigger className="hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-lg transition-colors text-slate-600 dark:text-slate-400" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Share2 className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">SocialFlow</h1>
            </div>
            <div className="w-10"></div> {/* Spacer for symmetry */}
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-slate-50/30 dark:bg-slate-950/30">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function Layout({ children }) {
  const location = useLocation();
  const publicPages = ['Pricing', 'Checkout', 'Home', 'admin'];
  const isPublicPage = publicPages.some(page => location.pathname.toLowerCase().includes(page.toLowerCase()));

  if (isPublicPage) {
    return <div className="min-h-screen bg-white shadow-inner">
      {children}
    </div>;
  }

  return (
    <SidebarProvider>
      <LayoutInner children={children} />
    </SidebarProvider>
  );
}