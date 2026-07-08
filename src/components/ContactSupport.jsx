import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { MessageCircle, X, Mail, Phone, ExternalLink } from "lucide-react";

const typeIcons = {
  email: Mail,
  phone: Phone,
  whatsapp: MessageCircle,
};

const typeColors = {
  email: { bg: "bg-blue-100", icon: "text-blue-600", hover: "hover:border-blue-300 hover:bg-blue-50", hoverIcon: "group-hover:bg-blue-200" },
  phone: { bg: "bg-purple-100", icon: "text-purple-600", hover: "hover:border-purple-300 hover:bg-purple-50", hoverIcon: "group-hover:bg-purple-200" },
  whatsapp: { bg: "bg-green-100", icon: "text-green-600", hover: "hover:border-green-300 hover:bg-green-50", hoverIcon: "group-hover:bg-green-200" },
};

function getHref(type, value) {
  if (type === "email") return `mailto:${value}`;
  if (type === "phone") return `tel:${value}`;
  if (type === "whatsapp") return `https://wa.me/${value.replace(/\D/g, "")}`;
  return "#";
}

export default function ContactSupport() {
  const [open, setOpen] = useState(false);

  const { data: contacts = [] } = useQuery({
    queryKey: ["contactSupportConfig"],
    queryFn: () => base44.entities.ContactSupportConfig.filter({ is_active: true }, "sort_order"),
  });

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-72 p-5 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-bold text-slate-900 text-sm">Contact Support</p>
                <p className="text-xs text-green-500 font-medium">● Online now</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-slate-600 mb-4">How can we help you today? Choose a support option below.</p>

          {contacts.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No contact options available.</p>
          ) : (
            <div className="space-y-2">
              {contacts.map((contact) => {
                const Icon = typeIcons[contact.type] || MessageCircle;
                const colors = typeColors[contact.type] || typeColors.email;
                return (
                  <a
                    key={contact.id}
                    href={getHref(contact.type, contact.value)}
                    target={contact.type === "whatsapp" ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className={`flex items-center gap-3 p-3 rounded-xl border border-slate-200 transition-all group ${colors.hover}`}
                  >
                    <div className={`w-9 h-9 ${colors.bg} rounded-lg flex items-center justify-center ${colors.hoverIcon} transition-colors`}>
                      <Icon className={`w-4 h-4 ${colors.icon}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{contact.label}</p>
                      <p className="text-xs text-slate-500">{contact.description || contact.value}</p>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-400 ml-auto" />
                  </a>
                );
              })}
            </div>
          )}

          <p className="text-xs text-center text-slate-400 mt-4">We typically reply within a few hours</p>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform text-white"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
}