
import React, { Component } from "react";
import { useNavigate } from "react-router-dom";
import "../billingcss/inventory.css";
import {Modal,Upload,Button,Drawer,message,DatePicker} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import "antd/dist/reset.css";
import axios from "axios"



/*  Interface for Item */ //modal for a row
interface InventoryItem {
  _id?: string;
  itemname: string;
  price: number;
  purchased: number;
  sold: number;
  stock: number;
  date: Dayjs | null;
  image: string;

}

/*  Interface for State */
interface InventoryState {
  items: InventoryItem[];   // full inventorylist,remaining fields like showform,draweropen,edit index

  itemname: string;
  price: number;
  purchased: number;
  sold: number;
  date: Dayjs | null;
  image: string;

  showForm: boolean;
  drawerOpen: boolean;
  editIndex: number | null;
}

/*  Props */   //class component la navigate usepanna - props pass pandrom
interface InventoryProps {
  navigate: ReturnType<typeof useNavigate>;
}

class Inventorypage extends Component<InventoryProps, InventoryState> {
  constructor(props: InventoryProps) {
    super(props);
/*
const stored = localStorage.getItem("inventory");

const parsedItems: InventoryItem[] = stored
  ? JSON.parse(stored).map((item: any) => ({
      ...item,
      date: item.date ? dayjs(item.date) : null, 
    }))
  : [];
*/
this.state = {
  items: [],
  itemname: "",
  price: 0,
  purchased: 0,
  sold: 0,
  date: null,
  image: "",
  showForm: false,
  drawerOpen: false,
  editIndex: null,
};

  }

loadItems = async () => {
  const res = await axios.get("http://localhost:5000/items");

  const formatted = res.data.map((item: any) => ({
    ...item,
    date: item.date ? dayjs(item.date) : null,
  }));

  this.setState({ items: formatted });
}



async componentDidMount() {
  this.loadItems();
  window.dispatchEvent(new Event("inventoryRefresh"));
}




  /*  INPUT CHANGE */  //for form creation
  handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    this.setState({
      [name]:
        name === "price" || name === "purchased" || name === "sold"
          ? Number(value)
          : value,
    } as any); // as any means take anything name= "string" or number
  };

  /*  IMAGE UPLOAD */
  handleUploadChange = (info: any) => {
  const file = info.fileList?.[0]?.originFileObj;
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    this.setState({ image: reader.result as string });
  };
  reader.readAsDataURL(file);
};


  /*  SAVE */
  handleSave = async () => {
    const { itemname, price, purchased, sold, date, image } = this.state;

    if (!itemname || !price || !date || !image) {
      message.error("fill all the details");
      return;
    }/*
const newId =
    items.length > 0 ? items[items.length - 1].id + 1 : 1; //already have id
   */ const newItem = {
      itemname,
      price,
      purchased,
      sold,
      stock: purchased - sold,
      /*date: date ? dayjs(date).toISOString() as any : null,*/
      date,
      image,
    };

    const res = await axios.post("http://localhost:5000/items", newItem)
     this.setState({
       items: [...this.state.items, res.data],
       showForm: false,
  });
  
  
  };

  /*  DELETE */
 handleDelete = async (id:string) => {
  await axios.delete(`http://localhost:5000/items/${id}`);

  this.setState({
    items: this.state.items.filter(item => item._id !== id),
  });
 }

  /*  OPEN EDIT */
openEditDrawer = (index: number) => {
  const item = this.state.items[index]; //presents a clicked edit row item so we use item.itemname for show old data in form
 if (!item) return;
  this.setState({
    itemname: item.itemname,
    price: item.price,
    purchased: item.purchased,
    sold: item.sold,
    date: item.date ? dayjs(item.date) : null,
    image: item.image,

    drawerOpen: true,
    editIndex: index,
  });
};
/*
// for itemrequest accept
handleInventoryRefresh = (e: StorageEvent) => {
  if (e.key === "inventoryRefresh") {
    const stored = localStorage.getItem("inventory");

    const parsedItems: InventoryItem[] = stored
      ? JSON.parse(stored).map((item: any) => ({
          ...item,
          date: item.date ? dayjs(item.date) : null,
        }))
      : [];

    this.setState({ items: parsedItems });
  }
};
*/

  /*  UPDATE */
  handleUpdate = async () => {
    const { editIndex, items } = this.state; //this state refer user given value in edit
    if (editIndex === null) return;
 const id = items[editIndex]._id;
      const updatedItem ={
      itemname: this.state.itemname,
      price: this.state.price,
      purchased: this.state.purchased,
      sold: this.state.sold,
      stock: this.state.purchased - this.state.sold,
      date: this.state.date,
      image: this.state.image,
    };
   
    const res = await axios.put(`http://localhost:5000/items/${id}`, updatedItem);

    const newItems = [...items];
    newItems[editIndex] = res.data;


    this.setState({
      items: newItems,
      drawerOpen: false,
      editIndex: null,
    });
  };


  render() {
    const { navigate } = this.props;
    const {
      showForm,
      items,
       itemname,
      price,
      purchased,
      sold,
      date,
      drawerOpen,
    } = this.state;

    return (
      <div className="inventory-page">
        {/* HEADER */}
        <div className="inventory-header">
          <div className="header-left">
          <div className="card shadow-sm">
    <div className="card-body py-3 px-4 text-center ">
      <small className="text-muted">Total Items</small>
      <h5 className="mb-0 fw-bold">{this.state.items.length}</h5>
    </div>
  </div>  

          </div>
           <div className="header-center"><h2>Inventory Management</h2></div>
          <div className="header-right">
            <Button type="primary" onClick={() => this.setState({ showForm: true,
      itemname: "",
      price: 0,
      purchased: 0,
      sold: 0,
      date: null,
      image: "", 
      })}>
              Add Item
            </Button>
            <Button onClick={() => navigate("/billingpage")} style={{ marginLeft: 8, backgroundColor: "#baabc6"
 }}>
              Bill Page
            </Button>
            <Button onClick={() => navigate("/")} >
              Menu
            </Button>
          </div>
        </div>

        {/* ADD MODAL */}
        <Modal
  open={showForm}
  footer={null}
  onCancel={() => this.setState({ showForm: false })}
>
  <div className="inventory-form-card">

    {/* IMAGE */}
    <div className="inventory-form-image-box">
      {this.state.image ? (
        <img src={this.state.image} />
      ) : (
        <Upload
          beforeUpload={() => false}
          showUploadList={false}
          onChange={this.handleUploadChange}
        >
          <div className="inventory-form-upload">
            <UploadOutlined />
          </div>
        </Upload>
      )}
    </div>

    {/* FORM GRID */}
    <div className="inventory-form-grid">

      <div>
        <label className="inventory-label">Item Name</label>
        <input
          className="inventory-form-input"
          name="itemname"
          value={itemname}
          onChange={this.handleChange}
        />
      </div>

      <div>
        <label className="inventory-label">Price</label>
        <input
          className="inventory-form-input"
          type="number"
          name="price"
          value={price || ""}
          onChange={this.handleChange}
        />
      </div>

      <div>
        <label className="inventory-label">Purchased</label>
        <input
          className="inventory-form-input"
          type="number"
          name="purchased"
          value={purchased || ""}
          onChange={this.handleChange}
        />
      </div>

      <div>
        <label className="inventory-label">Sold</label>
        <input
          className="inventory-form-input"
          type="number"
          name="sold"
          value={sold || ""}
          onChange={this.handleChange}
        />
      </div>

      <div className="inventory-form-full">
        <label className="inventory-label">Date</label>
       <DatePicker className="inventory-form-input inventory-form-full" value={date} onChange={(d)=>this.setState({date:d})}/>
            
      </div>

    </div>

    {/* ACTIONS */}
    <div className="inventory-form-actions">
      <button className="inventory-form-save" onClick={this.handleSave}>
        Save
      </button>
      <button
        className="inventory-form-cancel"
        onClick={() => this.setState({ showForm: false })}
      >
        Cancel
      </button>
    </div>

  </div>
</Modal>


        {/* TABLE */}
        <div className="inventory-table">
          <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Purchased</th>
              <th>Sold</th>
              <th>Stock</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>

  {items.map((item, index) => (
    <tr key={item._id}>
      <td>{index + 1}</td>

      <td className="item-cell">
        {item.image && <img src={item.image} />}
       
      </td>
        <td>{item.itemname}</td>
      <td>{item.price}</td>
      <td>{item.purchased}</td>
      <td>{item.sold}</td>
      <td>{item.stock}</td>
      <td>{item.date ? dayjs(item.date).format("DD-MM-YYYY") : ""}</td>

      <td className="action-cell">
        <button className="edit-btn" onClick={() => this.openEditDrawer(index)}>
          Edit
        </button>
        <button className="delete-btn" onClick={() => this.handleDelete(item._id!)}>
          Delete
        </button>
      </td>
    </tr>
  ))}
</tbody>

        </table>
</div>
        {/* EDIT DRAWER */}
       <Drawer
  title="Edit Item"
  open={drawerOpen}
  onClose={() => this.setState({ drawerOpen: false })}
>
  <div className="inventory-form-grid">
   <div className="inventory-form-image-box">
  {this.state.image ? (
    <div className="edit-image-wrapper">
      <img src={this.state.image} />

      {/* EDIT ICON */}
      <Upload
        beforeUpload={() => false}
        showUploadList={false}
        onChange={this.handleUploadChange}
      >
        <div className="edit-image-icon">
          <UploadOutlined />
        </div>
      </Upload>
    </div>
  ) : (
    <Upload
      beforeUpload={() => false}
      showUploadList={false}
      onChange={this.handleUploadChange}
    >
      <div className="inventory-form-upload">
        <UploadOutlined />
      </div>
    </Upload>
  )}
</div>
    <div>
      <label className="inventory-label">Item Name</label>
      <input className="inventory-form-input" name="itemname" value={itemname} onChange={this.handleChange} />
    </div>

    <div>
      <label className="inventory-label">Price</label>
      <input className="inventory-form-input" type="number" name="price" value={price} onChange={this.handleChange} />
    </div>

    <div>
      <label className="inventory-label">Purchased</label>
      <input className="inventory-form-input" type="number" name="purchased" value={purchased} onChange={this.handleChange} />
    </div>

    <div>
      <label className="inventory-label">Sold</label>
      <input className="inventory-form-input" type="number" name="sold" value={sold} onChange={this.handleChange} />
    </div>
<div className="inventory-form-full">
      <label className="inventory-label">Date</label>
      <DatePicker
        className="inventory-form-input inventory-form-full"
        value={this.state.date}
        onChange={(d) => this.setState({ date: d })}
        format="DD-MM-YYYY"
      />
    </div>


  </div>

  <div className="inventory-form-actions">
    <button className="inventory-form-save" onClick={this.handleUpdate}>
      Update
    </button>
  </div>
</Drawer>

      </div>
    );
  }
}

/* Wrapper */
const InventoryWithNavigate = () => {
  const navigate = useNavigate();
  return <Inventorypage navigate={navigate} />;
};

export default InventoryWithNavigate;





