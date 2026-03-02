import { Component, createRef } from "react";
import { useNavigate } from "react-router-dom";
import "../billingcss/billing.css";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";

/* ================= TYPES ================= */

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  purchased: number;
  sold: number;
  stock: number;
  image: string;
}

interface BillItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  total: number;
}

interface BillingProps {
  navigate: (path: string) => void;
}

interface BillingState {
  products: Product[];
  billItems: BillItem[];
  selectedCategory: string;
  showSummary: boolean;
  inventoryBackup: Product[];

  itemNumber: string;
  quantity: string;
  activeInput: "item" | "quantity";

  gstAmount: number;
  discountAmount: number;
  payableAmount: number;
  tenderAmount: number;
  changeAmount: number;
}

/* ================= CLASS COMPONENT ================= */

class BillingPage extends Component<BillingProps, BillingState> {
  printRef = createRef<HTMLDivElement>();
  billTableRef = createRef<HTMLDivElement>();


  constructor(props: BillingProps) {
    super(props);

    this.state = {
      products: [],
      billItems: [],
      selectedCategory: "all",
      showSummary: false,
      inventoryBackup: [],

      itemNumber: "",
      quantity: "",
      activeInput: "item",

      gstAmount: 0,
      discountAmount: 0,
      payableAmount: 0,
      tenderAmount: 0,
      changeAmount: 0,
    };
  }

  
async componentDidMount() {

  const res = await axios.get("http://localhost:5000/products");

  const normalized = res.data.map((item: any) => ({
    id: item._id.toString(),
    name: item.itemname,
    category: item.category,
    image: item.image,
    price: item.price,
    purchased: item.purchased,
    sold: item.sold,
    stock: item.stock
  }));

  this.setState({ products: normalized });
}

  /* ================= HELPERS ================= */

  totalAmount = () => {
    return this.state.billItems.reduce((sum, item) => sum + item.total, 0);
  };

/* ================= Scroll in table ================= */

componentDidUpdate(
  _prevProps: BillingProps,
  prevState: BillingState
) {
  if (prevState.billItems.length !== this.state.billItems.length) {
    const el = this.billTableRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight; //check dom and show data scroll automaticall
    }
  }
}

  /* ================= FILTER ================= */

filteredProducts = (): Product[] => {
  const { products, selectedCategory } = this.state;

  // EXACT SAME LOGIC AS JSX
  if (selectedCategory === "all") {
    return products;
  }

  return products.filter(item =>
    item.name.toLowerCase().includes(selectedCategory.toLowerCase())
  );
};

  /* ================= ADD TO BILL ================= */

  addToBill = async (product: Product, qty: number = 1) => {
  if (!product || product.stock < qty) return;
  await axios.patch(`http://localhost:5000/products/${product.id}/sell`, {
  qty
});

  this.setState(prev => {
    /*  TAKE BACKUP ONLY ON FIRST ADD */
    const inventoryBackup =
      prev.billItems.length === 0
        ? prev.products
        : prev.inventoryBackup;

    /* 1️ BILL ITEMS */
    const exist = prev.billItems.find(i => i.id === product.id);

    const billItems = exist
      ? prev.billItems.map(i =>
          i.id === product.id
            ? { ...i, qty: i.qty + qty, total: (i.qty + qty) * i.price }
            : i
        )
      : [
          ...prev.billItems,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            qty,
            total: qty * product.price,
          },
        ];

    /* 2️ UPDATE PRODUCTS */ //upgrade stock 
    const products = prev.products.map(p => {
      if (p.id === product.id) {
        const sold = Number(p.sold || 0) + qty;
        return { ...p, sold, stock: p.purchased - sold };
      }
      return p;
    });


    /*  DO NOT overwrite inventory fully here */
    //after complete this we update..
    return {
      billItems,      //upgrade bill
      products,        //live stock update
      inventoryBackup, //  IMPORTANT cancel safely
    };
  });
};

  /* ================= BILL SUMMARY ================= */

handleBillClick = async () => {
  /* ===== EXISTING CALCULATIONS ===== */
  const total = this.totalAmount();
  const gst = total * 0.05;
  const discount = total * 0.02;
  const payable = total + gst - discount;


await axios.post("http://localhost:5000/salesrep", {
  items: this.state.billItems,
  totalAmount: total,
  gst,
  discount,
  payable
});

this.setState({
    showSummary: true,
    gstAmount: gst,
    discountAmount: discount,
    payableAmount: payable,
  });

};

  /* ================= NEW BILL ================= */

  handlenewbill = () => {
    this.setState({
      billItems: [],
      showSummary: false,
      gstAmount: 0,
      discountAmount: 0,
      payableAmount: 0,
      tenderAmount: 0,
      changeAmount: 0,
    });
  };

  /* ================= TENDER ================= */

  handleTenderClick = (value: number) => {
    this.setState(prev => {
      const tender = prev.tenderAmount + value;
      return {
        tenderAmount: tender,
        changeAmount: tender - prev.payableAmount,
      };
    });
  };

  /* ================= CANCEL ITEM ================= */

  handleCancelItem = () => {
    const { billItems, products } = this.state;
    if (!billItems.length) return;

    const lastItem = billItems[billItems.length - 1];

    const updatedProducts = products.map(item => {
      if (item.name === lastItem.name) {
        const sold = Math.max(Number(item.sold || 0) - lastItem.qty, 0);
        return { ...item, sold, stock: item.purchased - sold };
      }
      return item;
    });

   /* localStorage.setItem("inventory", JSON.stringify(updatedProducts));*/

    this.setState({
      billItems: billItems.slice(0, -1),
      products: updatedProducts,
    });
  };

  /* ================= PRINT ================= */

  handlePrintBill = () => {
    window.print();
  };

  /* ================= CANCEL BILL ================= */
  handleCancelBill = () => {
  if (!this.state.billItems.length) return;

  this.setState(prev => {
    /* 🔥 RESTORE INVENTORY */
    localStorage.setItem(
      "inventory",
      JSON.stringify(prev.inventoryBackup)
    );

    return {
      products: prev.inventoryBackup,
      billItems: [],
      inventoryBackup: [],
      showSummary: false,
      gstAmount: 0,
      discountAmount: 0,
      payableAmount: 0,
      tenderAmount: 0,
      changeAmount: 0,
    };
  });
};

  

  /* ================= ADD BY NUMBER ================= */

  handleAddByNumber = () => {
    const index = Number(this.state.itemNumber) - 1;
    const qty = Number(this.state.quantity);

    if (isNaN(index) || isNaN(qty) || qty <= 0) return;

    const product = this.state.products[index];
    if (!product) return;
    if (product.stock < qty) return;

    this.addToBill(product, qty);

    this.setState({ itemNumber: "", quantity: "" });
  };

  handleKeyClick = (num: string) => {
    if (this.state.activeInput === "item") {
      this.setState({ itemNumber: this.state.itemNumber + num });   // for add 1 and 2 = 12 in box
    } else {
      this.setState({ quantity: this.state.quantity + num });
    }
  };

  /* ================= SALES SAVE ================= */
/*
  saveSalesData = (billItems: BillItem[]) => {
    const oldSales = JSON.parse(localStorage.getItem("salesData") || "[]");
    const today = new Date().toISOString().slice(0, 10);

    const newSales = billItems.map(item => ({
      name: item.name,
      qty: item.qty,
      total: item.total,
      date: today,
    }));

    localStorage.setItem(
      "salesData",
      JSON.stringify([...oldSales, ...newSales])
    );*/
  


  /* ================= RENDER ================= */

  render() {
    const {
      billItems,
      showSummary,
      changeAmount,
      gstAmount,
      discountAmount,
      payableAmount,
      tenderAmount,
      itemNumber,
      quantity,
    } = this.state;

    const totalAmount = this.totalAmount();
    //const filteredProducts = this.filteredProducts();

    return (
      
        <div className="billing-container">
       <div className="top-area">
     
         {/* LEFT SECTION */}
         <div className="left-section">
     
           {/* BILLING UPPER */}
           {!showSummary && (
             <div className="billing-upper">
     
               <div className="total-price-box">
                 Total price: ₹ {totalAmount}
               </div>
     
               <div className="bill-area">
                 <div className="bill-table-container"
                 ref={this.billTableRef}
                     style={{
                       height: "260px",     
                       overflowY: "auto",   
                     }}>
                   <table className="bill-table">
                     <thead>
                       <tr>
                         <th>Item</th>
                         <th>Quantity</th>
                         <th>Unit Price</th>
                         <th>Total Price</th>
                       </tr>
                     </thead>
                     <tbody>
                    {billItems.map((item, index) => (
                       <tr key={index}>
                         <td>{item.name}</td>
                         <td>{item.qty}</td>
                         <td>{item.price}</td>
                         <td>{item.total}</td>
                       </tr>
                    ))}
                     </tbody>
                   </table>
                 </div>
               </div>
     
             </div>
           )}
     
           {/* BILL SUMMARY */}
           {showSummary && (
             <div className="bill-summary" id="bill-summary-box">
     
               <div className="change-top">
                 <span className="a">
                   change: <span >₹ {Number(changeAmount || 0).toFixed(2)}</span>
                 </span>
               </div>
     
               <table className="summary-table">
                 <tbody>
                   <tr>
                     <td>Amount</td>
                     <td > {Number(totalAmount || 0).toFixed(2)}</td>
                   </tr>
                   <tr>
                     <td>GST Amount</td>
                     <td >₹ {Number(gstAmount || 0).toFixed(2)}</td>
                   </tr>
                   <tr>
                     <td>Discount</td>
                     <td >₹ {Number(discountAmount || 0).toFixed(2)}</td>
                   </tr>
                   <tr>
                     <td>Payable</td>
                     <td >₹ {Number(payableAmount || 0).toFixed(2)}</td>
                   </tr>
                   <tr>
                     <td>Tender</td>
                     <td >₹ {tenderAmount.toFixed(2)}</td>
                   </tr>
                   <tr className="change-row">
                     <td>Change</td>
                     <td >₹ {Number(changeAmount || 0).toFixed(2)}</td>
                   </tr>
                 </tbody>
               </table>
                   <div ref={this.printRef} className="print-area">
  <h2 style={{ textAlign: "center" }}>Billing Summary</h2>
  <hr />
    
  <table className="bill-table" style={{ width: "100%", border: "1" }}>
    <thead>
      <tr>
        <th>Item</th>
        <th>Qty</th>
        <th>Price</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      {billItems.map((item, index) => (
        <tr key={index}>
          <td>{item.name}</td>
          <td>{item.qty}</td>
          <td>₹ {item.price}</td>
          <td>₹ {item.total}</td>
        </tr>
      ))}
    </tbody>
  </table>
  <hr />
  <div className="row mt-3">

  <div >
    <table className="table table-sm table-bordered">
      <tbody>
        <tr>
          <td className="col-9">Amount</td>
          <td className="text-end, col-3">₹ {totalAmount.toFixed(2)}</td>
        </tr>

        <tr>
          <td className="col-9">GST (5%)</td>
          <td className="text-end, col-3">₹ {gstAmount.toFixed(2)}</td>
        </tr>

        <tr>
          <td className="col-9">Discount (2%)</td>
          <td className="text-end, col-3">₹ {discountAmount.toFixed(2)}</td>
        </tr>

        <tr className="fw-bold">
          <td>Payable</td>
          <td className="text-end, col-3">₹ {payableAmount.toFixed(2)}</td>
        </tr>

        <tr>
          <td className="col-9">Tender</td>
          <td className="text-end, col-3">₹ {tenderAmount.toFixed(2)}</td>
        </tr>

        <tr className="fw-bold">
          <td className="col-9">Change</td>
          <td className="text-end, col-3">₹ {changeAmount.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>

<hr />

  <p style={{ textAlign: "center" }}>Thank You 🙏</p>
</div>
             </div>
           )}
     
         {/*  <div id="print-area" style={{ display: "none" }}></div> */}
     
           {/* ITEM ENTRY SECTION */}
           <div className="item-entry-section">
     
             <div className="item-input-row">
               <div className="field">
                 <label>Item Number</label>
                 <input type="number" 
                 value={itemNumber}
                onClick={() => this.setState({ activeInput: "item" })}
                onChange={(e) => this.setState({ itemNumber: e.target.value })}
                 />
               </div>
     
               <div className="field">
                 <label>Quantity</label>
                 <input type="number" 
                 value={quantity}
                 onClick ={ () => this.setState({ activeInput: "quantity"})}
                 onChange={(e) => this.setState({ quantity : e.target.value} )}/>
               </div>
     
               <button className="adds-btn"  onClick={this.handleAddByNumber}>Add</button>
             </div>
         <div className="keypad-wrapper">
               <div className="keypad">
               <button onClick={() => this.handleKeyClick("7")} >7</button><button onClick={() => this.handleKeyClick("8")}>8</button><button onClick={() => this.handleKeyClick("9")}>9</button>
               <button onClick={() => this.handleKeyClick("4")}>4</button><button onClick={() => this.handleKeyClick("5")}>5</button><button onClick={() => this.handleKeyClick("6")}>6</button>
               <button onClick={() => this.handleKeyClick("1")}>1</button><button onClick={() => this.handleKeyClick("2")}>2</button><button onClick={() => this.handleKeyClick("3")}>3</button>
               <button onClick={() => this.handleKeyClick("0")}>0</button><button>.</button><button>-</button>
             </div>
     
             <div className="wide">
               <button className="wide blue" onClick={() => this.setState({ itemNumber: "", quantity: ""})}>AC</button>
               <button className="wide blue" onClick={() => this.setState({ itemNumber: "" })}>Clear</button>
             </div>
           
           </div>
           </div>
         </div>
     
         {/* RIGHT PANE */}
         <div className="right-pane">
     
           <div className="top-right">
     
             {/* CATEGORY */}
             <div className="middle-section">
               <div className="category-container ">
     
                 <button className="cat-btn arrow btn-up"> ▲ </button>
     
                 <div className="cat-list bg-grey p-2 rounded">
                  <div className="d-grid gap-1 text-center">
                <button  className="btn btn-outline-light fw-semibold" onClick={() => this.setState({ selectedCategory: "all" })}>All items</button>
                <button  className="btn btn-outline-light fw-semibold" onClick={() => this.setState({ selectedCategory: "tea" })}>tea</button>
                <button  className="btn btn-outline-light fw-semibold" onClick={() => this.setState({ selectedCategory: "coffee" })}>coffee</button>
                <button  className="btn btn-outline-light fw-semibold" onClick={() => this.setState({ selectedCategory: "juice" })}>Juices</button>
                <button  className="btn btn-outline-light fw-semibold" onClick={() => this.setState({ selectedCategory: "bun" })}>Bun</button>
                <button  className="btn btn-outline-light fw-semibold" onClick={() => this.setState({ selectedCategory: "samosa" })}>samosa</button>
                 </div>
     </div>
                 <button className="cat-btn arrow btn-down"> ▼ </button>
     
               </div>
             </div>
     
             {/* PRODUCT GRID */}
             <div className="right-section">
               <div className="product-grid">
                 {this.filteredProducts().map(item => (
                   <div key={item.id}
                   className={`product-card ${item.stock <= 0 ? 'disabled-card' : ''}`}                   
                   onClick={() => this.addToBill(item)}>
     
                     <img
                       src={item.image}
                       //onError={(e) => (e.target.src = "/no-image.png")}
                     />
                     <p>{item.name}</p>
                     <p>₹ {item.price}</p>
     
                     {item.stock <= 0 && <span className="out-label">OUT OF STOCK</span>}
                     {item.stock > 0 && <span className="stock-label">Stock: {item.stock}</span>}
                   </div>
                 ))}
               </div>
             </div>
     
           </div>
     
           {/* ACTION BUTTONS */}
           <div className="action-buttons-section">
             <div className="action-buttons">
     
               <button className="btn orange" onClick={this.handlenewbill}  >New Bill</button>
               <button className="btn-color-big" onClick={() => this.handleTenderClick(2)} >$2</button>
               <button className="btn-color-big" onClick={() => this.handleTenderClick(5)} >$5</button>
               <button className="btn-color-big" onClick={() => this.handleTenderClick(10)} >$10</button>
               <button className="btn-color-big" onClick={() => this.handleTenderClick(50)} >$50</button>
               <button className="btn-color-big" onClick={() => this.handleTenderClick(100)} >$100</button>
     
               <button className="btn orange" onClick={this.handleBillClick}>
                 ▶ Bill
               </button>
               <button className="btn green" onClick={this.handlePrintBill} >Print</button>
                <button className="btn orange" onClick={this.handleCancelBill}>
                 Cancel Bill
               </button>
                 <button className="btn-color-big" onClick={this.handleCancelItem} >Cancel Item</button>
                   
                    <button className="btn orange"onClick={ () => this.props.navigate("/inventorypage")}>Inventory</button>
                    <button className="btn-color-big"onClick={ () =>  this.props.navigate("/")}>Menu</button>
             </div>
           </div>
     
         </div>
     
       </div>
     </div>
     
    
    );
  }
}

/* ================= NAVIGATE WRAPPER ================= */

const BillingWithNavigate = () => {
  const navigate = useNavigate();
  return <BillingPage navigate={navigate} />;
};

export default BillingWithNavigate;
