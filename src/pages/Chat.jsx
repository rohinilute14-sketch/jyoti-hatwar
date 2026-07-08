import React from "react";
import "./chat.css";

function Chat() {
  return (
    <div className="chat-container">

      {/* LEFT SIDEBAR */}
      <div className="sidebar">
        <h2 className="logo">SocialFlow</h2>

        <ul className="menu">
          <li>Dashboard</li>
          <li>Content Calendar</li>
          <li>Posts</li>
          <li>Analytics</li>
          <li>Social Accounts</li>
          <li>Team</li>
          <li className="active">Chat</li>
          <li>Billing</li>
        </ul>
      </div>

      {/* TEAM MEMBERS */}
      <div className="team">
        <h3>Team Members</h3>

        <div className="member">
          <div className="avatar">C</div>
          <div>
            <p>Chandrika</p>
            <span className="you">You</span>
          </div>
        </div>
      </div>

      {/* CHAT SECTION */}
      <div className="chat-box">

        <div className="chat-header">
          <h3>Team Chat</h3>
        </div>

        <div className="chat-body">

          <div className="date">March 25, 2026</div>

          <div className="message left">
            Hi Yogi Ashok Sonawane, you’ve been invited...
          </div>

          <div className="message right">
            Welcome to the team 🎉
          </div>

          <div className="message left">
            Your invitation has been accepted
          </div>

        </div>

        <div className="chat-input">
          <input type="text" placeholder="Type a message..." />
          <button>Send</button>
        </div>

      </div>

    </div>
  );
}

export default Chat;