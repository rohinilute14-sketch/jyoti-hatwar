import React from "react";
import "./billing.css";

function Billing() {
  return (
    <div className="billing-container">
      
      {/* Top Card */}
      <div className="plan-card">
        <div>
          <h4>Current Plan</h4>
          <h2>Free</h2>
          <p>Trial ends Nov 19, 2025</p>
          <p>$0/month</p>
          <p>Total spent: $49.98</p>
        </div>

        <div className="billing-date">
          <p>Next billing date</p>
          <h3>May 2, 2026</h3>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="billing-grid">

        {/* Plan Features */}
        <div className="card">
          <h3>Plan Features</h3>
          <ul>
            <li>✔ 1 social account</li>
            <li>✔ 10 posts per month</li>
            <li>✔ Basic analytics</li>
            <li>✔ 1 team member</li>
          </ul>
        </div>

        {/* Usage Limits */}
        <div className="card">
          <h3>Usage Limits</h3>

          <p>Posts per month</p>
          <div className="progress">
            <div style={{ width: "100%" }}></div>
          </div>

          <p>Social accounts</p>
          <div className="progress">
            <div style={{ width: "20%" }}></div>
          </div>

          <p>Team members</p>
          <div className="progress">
            <div style={{ width: "20%" }}></div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="card">
          <h3>Payment Methods</h3>
          <p>No payment methods added</p>
          <button>Add Payment Method</button>
        </div>

      </div>

      {/* Billing History */}
      <div className="history">
        <h3>Billing History</h3>

        <div className="invoice">
          <div>
            <h4>INV-1775109505027</h4>
            <p>Starter Plan - monthly</p>
          </div>
          <span>$10.00</span>
        </div>

        <div className="invoice">
          <div>
            <h4>INV-1775109290146</h4>
            <p>Starter Plan - monthly</p>
          </div>
          <span>$10.00</span>
        </div>

        <div className="invoice">
          <div>
            <h4>INV-1775104387482</h4>
            <p>Starter Plan - monthly</p>
          </div>
          <span>$10.00</span>
        </div>

      </div>
    </div>
  );
}

export default Billing;