
import React from "react";
import { useNavigate } from "react-router-dom";
import "../billingcss/menu.css";

const Menu: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="menu-container">
      <h1>Main Menu</h1>

      <div className="button-group">
        <button onClick={() => navigate("/billingpage")}>Billing</button>
        <button onClick={() => navigate("/inventorypage")}>Inventory</button>
        <button onClick={() => navigate("/itemrequestpage")}>Item Request</button>
        <button onClick={() => navigate("/salesreport")}>Sales Report</button>
        
      </div>
    </div>
  );
};

export default Menu;
