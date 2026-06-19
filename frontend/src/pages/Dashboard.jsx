import { useEffect, useState } from "react";
import api from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({
    total_invoices: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    total_amount: 0,
  });

  const [invoices, setInvoices] = useState([]);

  const [vendorSearch, setVendorSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadMessage, setUploadMessage] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = () => {
    api
      .get("/dashboard/stats")
      .then((response) => {
        setStats(response.data);
      })
      .catch((error) => {
        console.log(error);
      });

    api
      .get("/invoices")
      .then((response) => {
        setInvoices(response.data);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const searchInvoices = () => {
    api
      .get(
        `/invoices/search?vendor_name=${vendorSearch}&status=${statusFilter}`
      )
      .then((response) => {
        setInvoices(response.data);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const exportExcel = () => {
    window.open(
      "http://127.0.0.1:8000/export/excel",
      "_blank"
    );
  };


  const openInvoiceDetails = (invoice) => {
    setSelectedInvoice(invoice);
    setShowModal(true);
  };
  const updateStatus = (invoiceId, status) => {
    api
      .put(`/invoices/${invoiceId}/status`, {
        status: status,
      })
      .then(() => {
        loadDashboard();
        setShowModal(false);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  const deleteInvoice = (invoiceId) => {
    api
      .delete(`/invoices/${invoiceId}`)
      .then(() => {
        loadDashboard();
        setShowModal(false);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const uploadInvoice = async () => {

    if (selectedFiles.length === 0) {
      setUploadMessage(
        "Please select at least one PDF"
      );
      return;
    }

    const formData = new FormData();

    selectedFiles.forEach((file) => {
      formData.append("files", file);
    });

    try {

      const response = await api.post(
        "/upload-multiple",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      console.log(response.data);

      setUploadMessage(
        `${selectedFiles.length} invoice(s) uploaded successfully`
      );

      setSelectedFiles([]);

      loadDashboard();

    } catch (error) {

      console.log(error);

      setUploadMessage(
        "Upload failed"
      );
    }
  };

  const cardStyle = {
    backgroundColor: "#1e293b",
    padding: "25px",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  };

  const thStyle = {
    padding: "15px",
    backgroundColor: "#0f172a",
    borderBottom: "1px solid #334155",
  };

  const tdStyle = {
    padding: "15px",
    textAlign: "center",
    borderBottom: "1px solid #334155",
  };

  const getStatusStyle = (status) => {
    if (status === "Approved") {
      return {
        backgroundColor: "#22c55e",
        color: "white",
        padding: "8px 14px",
        borderRadius: "20px",
        fontWeight: "bold",
      };
    }

    if (status === "Pending") {
      return {
        backgroundColor: "#facc15",
        color: "black",
        padding: "8px 14px",
        borderRadius: "20px",
        fontWeight: "bold",
      };
    }

    if (status === "Rejected") {
      return {
        backgroundColor: "#ef4444",
        color: "white",
        padding: "8px 14px",
        borderRadius: "20px",
        fontWeight: "bold",
      };
    }

    return {
      backgroundColor: "#64748b",
      color: "white",
      padding: "8px 14px",
      borderRadius: "20px",
    };
  };

  return (
    <>
      <div style={{ padding: "30px" }}>
        <h1
          style={{
            textAlign: "center",
            marginBottom: "40px",
          }}
        >
          AI Invoice Processing Dashboard
        </h1>
        <div
          style={{
            backgroundColor: "#1e293b",
            padding: "20px",
            borderRadius: "12px",
            marginBottom: "30px",
          }}
        >
          <h2>Upload New Invoice</h2>

          <input
            type="file"
            id="invoice-upload"
            multiple
            accept=".pdf"
            style={{ display: "none" }}
            onChange={(e) =>
              setSelectedFiles(Array.from(e.target.files))
            }
          />

          <label
            htmlFor="invoice-upload"
            style={{
              backgroundColor: "#2563eb",
              color: "white",
              padding: "12px 20px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              display: "inline-block",
            }}
          >
            📄 Choose Invoices
          </label>

          <span
            style={{
              marginLeft: "15px",
              color: "#cbd5e1",
            }}
          >
            {selectedFiles.length > 0
              ? `${selectedFiles.length} file(s) selected`
              : "No files selected"}
          </span>
          <ul style={{ marginTop: "10px" }}>
            {selectedFiles.map((file, index) => (
              <li key={index}>
                {file.name}
              </li>
            ))}
          </ul>

          <button
            onClick={uploadInvoice}
            style={{
              marginLeft: "15px",
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Upload Invoice
          </button>

          <p
            style={{
              marginTop: "10px",
              color: "#22c55e",
            }}
          >
            {uploadMessage}
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >
          <div style={cardStyle}>
            <h3>Total Invoices</h3>
            <h1>{stats.total_invoices}</h1>
          </div>

          <div style={cardStyle}>
            <h3>Approved</h3>
            <h1>{stats.approved}</h1>
          </div>

          <div style={cardStyle}>
            <h3>Pending</h3>
            <h1>{stats.pending}</h1>
          </div>

          <div style={cardStyle}>
            <h3>Rejected</h3>
            <h1>{stats.rejected}</h1>
          </div>

          <div style={cardStyle}>
            <h3>Total Amount</h3>
            <h1>₹{stats.total_amount}</h1>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "15px",
            marginTop: "40px",
            marginBottom: "20px",
            alignItems: "center",
          }}
        >
          <input
            type="text"
            placeholder="Search Vendor"
            value={vendorSearch}
            onChange={(e) => setVendorSearch(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "none",
              width: "250px",
            }}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "none",
            }}
          >
            <option value="">All Status</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>

          <button
            onClick={searchInvoices}
            style={{
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Search
          </button>

          <button
            onClick={loadDashboard}
            style={{
              backgroundColor: "#16a34a",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Reset
          </button>

          <button
            onClick={exportExcel}
            style={{
              backgroundColor: "#f59e0b",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Export Excel
          </button>
        </div>

        <h2
          style={{
            marginTop: "20px",
            marginBottom: "20px",
            textAlign: "center",
          }}
        >
          Invoice List
        </h2>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            backgroundColor: "#1e293b",
            borderRadius: "10px",
            overflow: "hidden",
          }}
        >
          <thead>
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Invoice Number</th>
              <th style={thStyle}>Vendor</th>
              <th style={thStyle}>Invoice Date</th>
              <th style={thStyle}>Amount</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>

          <tbody>
            {invoices.map((invoice) => (
              <tr
                key={invoice.id}
                onClick={() => openInvoiceDetails(invoice)}
                style={{ cursor: "pointer" }}
              >
                <td style={tdStyle}>{invoice.id}</td>
                <td style={tdStyle}>{invoice.invoice_number}</td>
                <td style={tdStyle}>{invoice.vendor_name}</td>
                <td style={tdStyle}>{invoice.invoice_date}</td>
                <td style={tdStyle}>₹{invoice.total_amount}</td>

                <td style={tdStyle}>
                  <span style={getStatusStyle(invoice.status)}>
                    {invoice.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && selectedInvoice && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
          }}
        >
          <div
            style={{
              backgroundColor: "#1e293b",
              padding: "30px",
              borderRadius: "12px",
              width: "500px",
              color: "white",
            }}
          >
            <h2>Invoice Details</h2>

            <p><strong>ID:</strong> {selectedInvoice.id}</p>
            <p><strong>Invoice Number:</strong> {selectedInvoice.invoice_number}</p>
            <p><strong>Vendor:</strong> {selectedInvoice.vendor_name}</p>
            <p><strong>Invoice Date:</strong> {selectedInvoice.invoice_date}</p>
            <p><strong>Amount:</strong> ₹{selectedInvoice.total_amount}</p>
            <p><strong>Status:</strong> {selectedInvoice.status}</p>
            <p><strong>Created At:</strong> {selectedInvoice.created_at || "N/A"}</p>

            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "20px",
                justifyContent: "center",
              }}
            >
              <button
                onClick={() =>
                  updateStatus(selectedInvoice.id, "Approved")
                }
                style={{
                  backgroundColor: "#22c55e",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Approve
              </button>

              <button
                onClick={() =>
                  updateStatus(selectedInvoice.id, "Rejected")
                }
                style={{
                  backgroundColor: "#ef4444",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Reject
              </button>

              <button
                onClick={() =>
                  deleteInvoice(selectedInvoice.id)
                }
                style={{
                  backgroundColor: "#b91c1c",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Delete
              </button>

              <button
                onClick={() => setShowModal(false)}
                style={{
                  backgroundColor: "#64748b",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Dashboard;