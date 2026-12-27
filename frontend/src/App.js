import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Auth from "./components/Auth";
import CreateUser from "./components/createUser";
import GuestHome from "./components/guestHome";
import IsUserHome from "./components/isUserHome";
import SubmitInternshipForm from "./components/submitInternshipForm";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5001";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("internship-user"));
  } catch (error) {
    return null;
  }
}

function confirmationParams() {
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
  const query = window.location.search.startsWith("?") ? window.location.search.slice(1) : "";
  const params = new URLSearchParams(hash || query);
  if (
    params.get("access_token") ||
    params.get("error") ||
    params.get("error_code") ||
    params.get("error_description")
  ) {
    return params;
  }
  return null;
}

function clearConfirmationUrl() {
  window.history.replaceState(null, "", window.location.pathname || "/");
}

function Home() {
  const [user, setUser] = useState(readUser);
  if (!user) {
    return <GuestHome />;
  }
  return <IsUserHome onLogout={() => setUser(null)} />;
}

function App() {
  const [ready, setReady] = useState(() => confirmationParams() === null);
  const [confirmError, setConfirmError] = useState("");

  useEffect(() => {
    const params = confirmationParams();
    if (!params) {
      return undefined;
    }

    const problem = params.get("error_description") || params.get("error");
    if (problem) {
      setConfirmError(problem);
      clearConfirmationUrl();
      setReady(true);
      return undefined;
    }

    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    if (!accessToken) {
      setReady(true);
      return undefined;
    }

    let cancelled = false;
    fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) {
          return;
        }
        if (!ok || !data.user) {
          setConfirmError(data.error || "Could not confirm that email link.");
          return;
        }
        localStorage.setItem(
          "internship-session",
          JSON.stringify({
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_at: params.get("expires_at") ? Number(params.get("expires_at")) : null,
          })
        );
        localStorage.setItem("internship-user", JSON.stringify(data.user));
      })
      .catch(() => {
        if (!cancelled) {
          setConfirmError("Could not reach the server.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          clearConfirmationUrl();
          setReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <BrowserRouter>
      {!ready ? (
        <main className="screen">
          <p className="note">Confirming your email.</p>
        </main>
      ) : confirmError ? (
        <main className="screen">
          <section className="panel">
            <h1>Email link problem</h1>
            <p className="error">{confirmError}</p>
            <p className="lede">Request a new confirmation email, or log in if you already confirmed.</p>
            <div className="actions">
              <a className="button" href="/login">
                Log in
              </a>
              <a className="button secondary" href="/signup">
                Create account
              </a>
            </div>
          </section>
        </main>
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/signup" element={<CreateUser />} />
          <Route path="/submit" element={<SubmitInternshipForm />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;
