import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, ArrowUp, ArrowDown, CheckCheck } from "lucide-react";
import { format } from "date-fns";

export default function WhatsAppMessages({ messages, contacts }) {
  const sortedMessages = [...messages].sort((a, b) => 
    new Date(b.created_date) - new Date(a.created_date)
  );

  const getContactName = (phoneNumber) => {
    const contact = contacts.find(c => c.phone_number === phoneNumber);
    return contact?.name || phoneNumber;
  };

  return (
    <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">Message History ({messages.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No messages yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedMessages.map(message => (
              <div 
                key={message.id}
                className={`p-3 sm:p-4 rounded-xl border-2 ${
                  message.direction === 'outbound' 
                    ? 'bg-green-50 border-green-200 sm:ml-8' 
                    : 'bg-blue-50 border-blue-200 sm:mr-8'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start justify-between mb-2 gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {message.direction === 'outbound' ? (
                      <ArrowUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <ArrowDown className="w-4 h-4 text-blue-600" />
                    )}
                    <span className="font-semibold text-slate-900 text-sm sm:text-base truncate">
                      {getContactName(message.phone_number)}
                    </span>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {message.message_type}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      {format(new Date(message.created_date), "MMM d, h:mm a")}
                    </p>
                    {message.direction === 'outbound' && (
                      <Badge className={
                        message.status === 'read' ? 'bg-blue-500' :
                        message.status === 'delivered' ? 'bg-green-500' :
                        message.status === 'sent' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }>
                        {message.status === 'read' && <CheckCheck className="w-3 h-3 mr-1" />}
                        {message.status}
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="text-slate-700">{message.content}</p>
                {message.media_url && (
                  <div className="mt-2">
                    <img src={message.media_url} alt="" className="max-w-xs rounded-lg" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}