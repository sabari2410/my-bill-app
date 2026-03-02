
import { Component } from "react";
import { connect } from "react-redux";
import { useNavigate, type NavigateFunction } from "react-router-dom";

import type { RootState } from "../store/store";
import type { ItemRequest } from "../store/itemRequest/itemRequest.types"


import {
  addRequest,
  loadRequests,
  updateStatus,
} from "../store/itemRequest/itemRequest.actions";

interface Props {
  requests: ItemRequest[];

  addRequest: (req: ItemRequest) => Promise<void>;
  loadRequests: () => Promise<void>;
  updateStatus: (id: string, status: "Accepted" | "Rejected") => Promise<void>;

 navigate: NavigateFunction;
}

interface State {
  name: string;
  qty: string;
  expectedDate: string;

  showModal: boolean;
  selectedRequest: any | null;
}


class ItemRequestPage extends Component<Props, State> {

  state: State = {
    name: "",
    qty: "",
    expectedDate: "",

    showModal: false,
  selectedRequest: null,
  };

  componentDidMount() {
    this.props.loadRequests();
  }

goToMenu = () => {
    this.props.navigate("/");
  };

  add = () => {
    const { name, qty, expectedDate } = this.state;
    if (!name || !qty || !expectedDate) return;

    this.props.addRequest({
      name,
      qty: Number(qty),
      expectedDate,
      status: "Pending",
    });

    this.setState({ name: "", qty: "", expectedDate: "" });
  };

handleAccept = () => {
  const req = this.state.selectedRequest;
  if (!req) return;

  this.props.updateStatus(req.id || req._id, "Accepted");

  this.setState({
    showModal: false,
    selectedRequest: null,
  });
};

handleReject = () => {
  const req = this.state.selectedRequest;
  if (!req) return;

  this.props.updateStatus(req.id || req._id, "Rejected");

  this.setState({
    showModal: false,
    selectedRequest: null,
  });
};

  render() {
    const { name, qty, expectedDate } = this.state;
    const { requests } = this.props;
  
    return (
  <div className="container mt-4">
    <div className="card shadow">
      <div className="card-body">

        <h3 className="text-center mb-4">📦 Item Request</h3>
      <div className ="d-flex justify-content-end mb-3">
       <button className="btn btn-secondary " onClick={this.goToMenu}>
            Menu
          </button></div>
        {/* FORM */}
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <label className="form-label">Item Name</label>
            <input
              className="form-control"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ name: e.target.value })
              }
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Quantity</label>
            <input
              type="number"
              className="form-control"
              value={qty}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ qty: e.target.value })
              }
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Expected Date</label>
            <input
              type="date"
              className="form-control"
              value={expectedDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ expectedDate: e.target.value })
              }
            />
          </div>
        </div>

        <div className="text-end mb-4">
          <button className="btn btn-primary" onClick={this.add}>
            ➕ Add Request
          </button>
        </div>


{this.state.showModal && this.state.selectedRequest && (
  <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,0.5)" }}>
    <div className="modal-dialog modal-dialog-centered">
      <div className="modal-content">

        <div className="modal-header">
          <h5 className="modal-title">📦 Request Approval</h5>
          <button
            className="btn-close"
            onClick={() => this.setState({ showModal: false })}
          />
        </div>

        <div className="modal-body">
          <p><b>Item name:</b> {this.state.selectedRequest.name}</p>
          <p><b>Quantity:</b> {this.state.selectedRequest.qty}</p>
        </div>

        <div className="modal-footer">
          <button
            className="btn btn-success"
            onClick={this.handleAccept}
          >
            ✅ Accept
          </button>

          <button
            className="btn btn-danger"
            onClick={this.handleReject}
          >
            ❌ Reject
          </button>
        </div>

      </div>
    </div>
  </div>
)}


        {/* TABLE */}
        <div className="table-responsive" style={{ maxHeight: "300px", overflowY: "auto"}}>
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark sticky-top">
              <tr>
                <th>S.No</th>
                <th>Item</th>
                <th>Qty</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((r: any, i: number) => (
                <tr key={r._id}>
                  <td>{i + 1}</td>
                  <td>{r.name}</td>
                  <td>{r.qty}</td>
                  <td>{r.expectedDate}</td>
                  <td
                    onClick={() =>
                      r.status === "Pending" &&
                      this.setState({
                      showModal: true,
                      selectedRequest: r,
                      })
                    }
                    className={
                      r.status === "Pending"
                        ? "text-warning fw-bold"
                        : r.status === "Accepted"
                        ? "text-success fw-bold"
                        : "text-danger fw-bold"
                    }
                    style={{ cursor: "pointer" }}
                  >
                    {r.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  </div>
);
    
  }
}

const mapState = (state: RootState) => ({
  requests: state.itemRequest.requests,
});


const Connected = connect(mapState, {
  addRequest,
  loadRequests,
  updateStatus,
})(ItemRequestPage);


const Wrapper = (props: any) => {
  const navigate = useNavigate();

  return (
    <Connected
      {...props}
      navigate={navigate}
    />
  );
};

export default Wrapper;


