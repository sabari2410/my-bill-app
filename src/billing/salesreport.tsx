import { Component } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { DatePicker } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import axios from "axios";
const { RangePicker } = DatePicker;

/* ================= TYPES ================= */

interface SaleItem {
  name: string;
  qty: number;
  total: number;
  date: string; // YYYY-MM-DD
}

interface GroupedSale {
  qty: number;
  total: number;
}

interface SalesProps {
  navigate: (path: string) => void;
}

interface SalesState {
  salesData: SaleItem[];
  filteredData: SaleItem[];
  fromDate: string;
  toDate: string;
  quickFilter: string;
}

/* ================= CLASS COMPONENT ================= */

class SalesReportPage extends Component<SalesProps, SalesState> {
  constructor(props: SalesProps) {
    super(props);

    this.state = {
      salesData: [],
      filteredData: [],
      fromDate: "",
      toDate: "",
      quickFilter: "",
    };
  }

  /* ================= LOAD SALES ================= */

 async componentDidMount() {
  const res = await axios.get("http://localhost:5000/salesrep");

  this.setState({
    salesData: res.data,
    filteredData: res.data
  });
}


  /* ================= QUICK FILTER ================= */
applyQuickFilter = (value: string) => {
  const { salesData } = this.state;

  // 👉 CUSTOM MODE
  if (value === "custom") {
    this.setState({
      quickFilter: "custom",
      fromDate: "",
      toDate: "",
      filteredData: salesData,
    });
    return;
  }

  this.setState({ quickFilter: value, fromDate: "", toDate: "" });

  if (!value) {
    this.setState({ filteredData: salesData });
    return;
  }

  const now = new Date();
  let start: Date;
  let end: Date;

  switch (value) {
    case "today":
      start = new Date();
      start.setHours(0, 0, 0, 0);
      end = new Date();
      end.setHours(23, 59, 59, 999);
      break;

    case "yesterday":
      start = new Date();
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end = new Date();
      end.setDate(end.getDate() - 1);
      end.setHours(23, 59, 59, 999);
      break;

    case "thisWeek":
      start = new Date();
      start.setDate(now.getDate() - now.getDay());
      start.setHours(0, 0, 0, 0);
      end = new Date();
      end.setHours(23, 59, 59, 999);
      break;

    case "thisMonth":
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date();
      end.setHours(23, 59, 59, 999);
      break;

    case "thisYear":
      start = new Date(now.getFullYear(), 0, 1);
      end = new Date();
      end.setHours(23, 59, 59, 999);
      break;

    default:
      this.setState({ filteredData: salesData });
      return;
  }

  const result = salesData.filter(item => {
    const d = new Date(item.date + "T00:00:00");
    return d >= start && d <= end;
  });

  this.setState({ filteredData: result });
};

  /* ================= CUSTOM RANGE FILTER (ANTD) ================= */

  onRangeChange = (
    dates: null | (Dayjs | null)[]
  ) => {
    if (!dates || !dates[0] || !dates[1]) {
      this.setState({ fromDate: "", toDate: "" });
      return;
    }

    this.setState({
      fromDate: dates[0].format("YYYY-MM-DD"),
      toDate: dates[1].format("YYYY-MM-DD"),
      quickFilter: "",
    });
  };

  applyCustomFilter = () => {
    const { fromDate, toDate, salesData } = this.state;
    if (!fromDate || !toDate) return;

    const start = new Date(fromDate + "T00:00:00");
    const end = new Date(toDate + "T23:59:59");

    const result = salesData.filter(item => {
      const d = new Date(item.date + "T00:00:00");
      return d >= start && d <= end;
    });

    this.setState({ filteredData: result, quickFilter: "custom"});
  };

  /* ================= CLEAR FILTER ================= */

  clearFilter = () => {
    this.setState({
      fromDate: "",
      toDate: "",
      quickFilter: "",
      filteredData: [],
    });
  };

  /* ================= GROUP DATA ================= */
       //record<keytype, valuetype> eg: tea : {qty:5, total: 200}
  getGroupedData = (): Record<string, GroupedSale> => {
    const grouped: Record<string, GroupedSale> = {};

    this.state.filteredData.forEach(item => {
      if (!grouped[item.name]) {
        grouped[item.name] = { qty: 0, total: 0 };   //first time initialze the item
      }
      grouped[item.name].qty += Number(item.qty || 0);
      grouped[item.name].total += Number(item.total) || 0;
    });

    return grouped;
  };

  /* ================= RENDER ================= */

  render() {
    const { navigate } = this.props;
    const { quickFilter, fromDate, toDate } = this.state;
    const groupedData = this.getGroupedData();

    return (
      <div className="container mt-4">

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>📊 Sales Report</h2>
          <button className="btn btn-secondary" onClick={() => navigate("/")}>
            Menu
          </button>
        </div>

        {/* FILTER SECTION */}
        <div className="card mb-4 shadow-sm">
          <div className="card-body row g-3 align-items-end">

            <div className="col-md-3">
              <label className="form-label">Quick Filter</label>
              <select
                className="form-select"
                value={quickFilter}
                onChange={(e) => this.applyQuickFilter(e.target.value)}
              >
                <option value="custom">Custom</option>
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="thisWeek">This Week</option>
                <option value="thisMonth">This Month</option>
                <option value="thisYear">This Year</option>
              </select>
            </div>

            <div className="col-md-5">
              <label className="form-label">Date : From - To</label>
              <RangePicker
                style={{ width: "100%" }}
                value={
                  fromDate && toDate
                    ? [dayjs(fromDate), dayjs(toDate)]
                    : null
                }
                onChange={this.onRangeChange}
              />
            </div>

            <div className="col-md-4 d-flex gap-2">
              <button className="btn btn-primary w-100" onClick={this.applyCustomFilter}>
                Apply
              </button>
              <button className="btn btn-outline-secondary w-100" onClick={this.clearFilter}>
                Clear
              </button>
            </div>

          </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-dark ">
              <tr>
                <th className=" text-center">S.No</th>
                <th className="text-center">Item Name</th>
                <th className="text-center">Sold Qty</th>
                <th className="text-center">Amount</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(groupedData).length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-muted">
                    No sales data found
                  </td>
                </tr>
              )}

              {Object.entries(groupedData).map(([name, data], index) => (
                <tr key={name}>
                  <td>{index + 1}</td>
                  <td>{name}</td>
                  <td>{data.qty}</td>
                  <td>₹ {Number(data.total || 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    );
  }
}
//object.means => taking object as array
/* ================= NAVIGATE WRAPPER ================= */

const SalesReportWithNavigate = () => {
  const navigate = useNavigate();
  return <SalesReportPage navigate={navigate} />;
};

export default SalesReportWithNavigate;
