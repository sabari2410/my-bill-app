import React from 'react'
import { BrowserRouter as Router,Route,Routes } from "react-router-dom";

import Menu from './billing/menu'
import BillingPage from './billing/billingpage'
import Inventorypage from './billing/inventorypage';
import ItemRequestPage from './billing/itemrequestpage';
import SalesReportPage from './billing/salesreport'; 
import "antd/dist/reset.css";

import './App.css'

 const App: React.FC = () =>{

  return (
          <Router>
    <Routes>
      <Route path="/" element={<Menu />} />
      <Route path="/billingpage" element={<BillingPage />} />  
       <Route path="/inventorypage" element={<Inventorypage />} />  
        <Route path="/itemrequestpage" element={<ItemRequestPage />} />  
         <Route path="/salesreport" element={<SalesReportPage />} />  
           
    </Routes>
  </Router>

  )
}

export default App;