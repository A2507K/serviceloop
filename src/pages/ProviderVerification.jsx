import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Upload,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import "./ProviderVerification.css";

const API = "http://localhost:5000/api";

function ProviderVerification() {
  const [identityDocument, setIdentityDocument] = useState(null);
  const [skillDocument, setSkillDocument] = useState(null);

  const [verification, setVerification] = useState({
    status: "Not Submitted",
    adminRemarks: "",
    submittedAt: null,
    reviewedAt: null,
  });

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("serviceloop_token");

  // FETCH VERIFICATION STATUS

  const fetchVerification = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch verification.");
      }

      setVerification(
        data.user.verification || {
          status: "Not Submitted",
          adminRemarks: "",
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerification();
  }, []);

  // SUBMIT DOCUMENTS

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!identityDocument || !skillDocument) {
      setError("Please select both documents.");
      return;
    }

    const formData = new FormData();

    formData.append("identityDocument", identityDocument);
    formData.append("skillDocument", skillDocument);

    try {
      setUploading(true);

      const response = await fetch(
        `${API}/professionals/verification-documents`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Document submission failed.");
      }

      setMessage(data.message);

      setIdentityDocument(null);
      setSkillDocument(null);

      await fetchVerification();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const getStatusIcon = () => {
    switch (verification.status) {
      case "Approved":
        return <CheckCircle2 size={25} />;

      case "Rejected":
        return <XCircle size={25} />;

      case "Pending":
        return <Clock size={25} />;

      default:
        return <AlertCircle size={25} />;
    }
  };

  if (loading) {
    return (
      <div className="verification-loading">
        <RefreshCw size={25} className="verification-spin" />
        <p>Loading verification details...</p>
      </div>
    );
  }

  const canSubmit =
    verification.status === "Not Submitted" ||
    verification.status === "Rejected";

  return (
    <div className="verification-page">

      <div className="verification-heading">
        <div>
          <span className="verification-eyebrow">
            PROVIDER ACCOUNT
          </span>

          <h1>Provider Verification</h1>

          <p>
            Submit your documents to become a verified ServiceLoop professional.
          </p>
        </div>

        <div className="verification-heading-icon">
          <ShieldCheck size={30} />
        </div>
      </div>

      {/* STATUS CARD */}

      <div className={`verification-status-card ${verification.status.toLowerCase().replace(" ", "-")}`}>
        <div className="verification-status-icon">
          {getStatusIcon()}
        </div>

        <div>
          <span>VERIFICATION STATUS</span>
          <h2>{verification.status}</h2>

          <p>
            {verification.status === "Approved"
              ? "Congratulations! Your provider account is verified."
              : verification.status === "Pending"
                ? "Your documents are submitted and waiting for admin review."
                : verification.status === "Rejected"
                  ? "Your documents were rejected. Review the admin remarks and submit again."
                  : "Your documents have not been submitted yet."}
          </p>
        </div>
      </div>

      {/* ADMIN REMARKS */}

      {verification.status === "Rejected" &&
        verification.adminRemarks && (
          <div className="verification-remarks">
            <AlertCircle size={21} />

            <div>
              <h3>Admin Remarks</h3>
              <p>{verification.adminRemarks}</p>
            </div>
          </div>
        )}

      {/* SUBMISSION FORM */}

      {canSubmit && (
        <form
          className="verification-form"
          onSubmit={handleSubmit}
        >
          <div className="verification-section-heading">
            <h2>Submit Your Documents</h2>
            <p>Both documents are required for verification.</p>
          </div>

          <div className="verification-upload-grid">

            {/* IDENTITY DOCUMENT */}

            <div className="verification-upload-card">
              <div className="verification-upload-icon">
                <FileText size={25} />
              </div>

              <h3>Identity Proof</h3>

              <p>
                Upload a clear image of an identity document.
              </p>

              <label className="verification-file-label">
                <Upload size={18} />

                {identityDocument
                  ? identityDocument.name
                  : "Choose Identity Document"}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setIdentityDocument(e.target.files[0] || null)
                  }
                />
              </label>
            </div>

            {/* SKILL DOCUMENT */}

            <div className="verification-upload-card">
              <div className="verification-upload-icon">
                <ShieldCheck size={25} />
              </div>

              <h3>Skill Certificate</h3>

              <p>
                Upload a certificate or proof of professional skills.
              </p>

              <label className="verification-file-label">
                <Upload size={18} />

                {skillDocument
                  ? skillDocument.name
                  : "Choose Skill Certificate"}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setSkillDocument(e.target.files[0] || null)
                  }
                />
              </label>
            </div>

          </div>

          <div className="verification-note">
            <AlertCircle size={18} />
            <p>
              Accepted formats: JPG, JPEG, PNG and WEBP.
              Both documents must be uploaded.
            </p>
          </div>

          {error && (
            <div className="verification-message error">
              {error}
            </div>
          )}

          {message && (
            <div className="verification-message success">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="verification-submit"
            disabled={uploading}
          >
            {uploading ? (
              <>
                <RefreshCw size={18} className="verification-spin" />
                Uploading Documents...
              </>
            ) : (
              <>
                <Upload size={18} />
                Submit for Verification
              </>
            )}
          </button>

        </form>
      )}

      {/* PENDING MESSAGE */}

      {verification.status === "Pending" && (
        <div className="verification-info">
          <Clock size={23} />
          <div>
            <h3>Under Review</h3>
            <p>
              Your documents have been received. Please wait for the
              administrator to review your application.
            </p>
          </div>
        </div>
      )}

      {/* APPROVED MESSAGE */}

      {verification.status === "Approved" && (
        <div className="verification-info approved-info">
          <CheckCircle2 size={23} />
          <div>
            <h3>Verification Completed!</h3>
            <p>
              Your documents have been approved. You are now a
              verified ServiceLoop provider.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}

export default ProviderVerification;