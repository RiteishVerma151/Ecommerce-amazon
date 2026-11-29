import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import styles from "./Auth.module.css";
import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import { useAuth } from "../../context/useAuth.js";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [step, setStep] = useState("email");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [gender, setGender] = useState("");
  const [role, setRole] = useState("user");
  const [registerPassword, setRegisterPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!email.trim()) {
      setError("Enter your email address.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await api.get("/auth/check-email", {
        params: {
          email: email.trim(),
        },
      });

      if (response.data.exists) {
        setStep("password");
      } else {
        setStep("register");
      }
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Something went wrong. Please try again.",
      );

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      if (!response.data.success) {
        const message =
          response.data.message ||
          "Login failed. Please try again.";

        setError(message);
        toast.error(message);
        return;
      }

      const userResponse = await api.get(
        "/auth/get-current-user",
      );

      if (!userResponse.data.success) {
        const message =
          "Unable to load your account information.";

        setError(message);
        toast.error(message);
        return;
      }

      setUser(userResponse.data.user);

      toast.success(
        response.data.message || "Login successful.",
      );

      navigate("/");
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Invalid email or password.",
      );

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!name.trim()) {
      setError("Enter your name.");
      return;
    }

    if (!mobile.trim()) {
      setError("Enter your mobile number.");
      return;
    }

    if (!gender) {
      setError("Select your gender.");
      return;
    }

    if (!role) {
      setError("Select your role.");
      return;
    }

    if (!registerPassword) {
      setError("Enter a password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const registerResponse = await api.post(
        "/auth/register",
        {
          name: name.trim(),
          email: email.trim(),
          password: registerPassword,
          mobile: mobile.trim(),
          gender,
          inviteCode: inviteCode.trim(),
          role,
        },
      );

      if (!registerResponse.data.success) {
        const message =
          registerResponse.data.message ||
          "Registration failed.";

        setError(message);
        toast.error(message);
        return;
      }

      const loginResponse = await api.post("/auth/login", {
        email: email.trim(),
        password: registerPassword,
      });

      if (!loginResponse.data.success) {
        const message =
          loginResponse.data.message ||
          "Registration successful, but login failed.";

        setError(message);
        toast.error(message);
        return;
      }

      const userResponse = await api.get(
        "/auth/get-current-user",
      );

      if (!userResponse.data.success) {
        const message =
          "Unable to load your account information.";

        setError(message);
        toast.error(message);
        return;
      }

      setUser(userResponse.data.user);

      toast.success(
        registerResponse.data.message ||
          "Account created successfully.",
      );

      navigate("/");
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Registration failed. Please try again.",
      );

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEmail = () => {
    setStep("email");
    setPassword("");
    setError("");
  };

  return (
    <div className={styles.container}>
      <img
        src="https://tse1.mm.bing.net/th/id/OIP.70dZDgT8j4oJrAggbRdV6gHaCO?pid=Api&P=0&h=180"
        alt="amazon"
        className={styles.logo}
      />

      <div className={styles.card}>
        {step === "email" && (
          <>
            <h1>Sign in</h1>

            <label>Email or mobile phone number</label>

            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleContinue();
                }
              }}
              autoFocus
            />

            {error && <p className={styles.error}>{error}</p>}

            <button
              className={styles.primaryBtn}
              onClick={handleContinue}
              disabled={loading}
            >
              {loading ? "Checking..." : "Continue"}
            </button>

            <p className={styles.terms}>
              By continuing, you agree to Amazon's Conditions of Use and Privacy
              Notice.
            </p>

            <a href="#">Need help?</a>

            <hr />

            <h4>Buying for work?</h4>

            <a href="#">Shop on Amazon Business</a>
          </>
        )}

        {step === "password" && (
          <>
            <h1>Sign in</h1>

            <div className={styles.accountInfo}>
              <span>{email}</span>

              <button onClick={handleChangeEmail}>Change</button>
            </div>

            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleLogin();
                }
              }}
              autoFocus
            />

            {error && <p className={styles.error}>{error}</p>}

            <button
              className={styles.primaryBtn}
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <a href="#" className={styles.forgotPassword}>
              Forgot your password?
            </a>

            <p className={styles.terms}>
              By continuing, you agree to Amazon's Conditions of Use and Privacy
              Notice.
            </p>
          </>
        )}

        {step === "register" && (
          <>
            <h1>Create account</h1>

            <div className={styles.accountInfo}>
              <span>{email}</span>

              <button onClick={handleChangeEmail}>Change</button>
            </div>

            <label>Your name</label>

            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              autoFocus
            />

            <label>Mobile number</label>

            <input
              type="tel"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value);
                setError("");
              }}
            />

            <label>Gender</label>

            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value);
                setError("");
              }}
              className={styles.select}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>

            <label>Role</label>

            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setError("");
              }}
              className={styles.select}
            >
              <option value="user">User</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </select>

            <label>Password</label>

            <input
              type="password"
              value={registerPassword}
              onChange={(e) => {
                setRegisterPassword(e.target.value);
                setError("");
              }}
            />

            <label>Invite Code (optional)</label>

            <input
              type="text"
              value={inviteCode}
              onChange={(e) => {
                setInviteCode(e.target.value);
                setError("");
              }}
            />

            {error && <p className={styles.error}>{error}</p>}

            <button
              className={styles.primaryBtn}
              onClick={handleRegister}
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>

            <p className={styles.terms}>
              By creating an account, you agree to Amazon's Conditions of Use
              and Privacy Notice.
            </p>
          </>
        )}
      </div>

      {step === "email" && (
        <div className={styles.newAccount}>
          <span>New to Amazon?</span>

          <button
            className={styles.secondaryBtn}
            onClick={handleContinue}
          >
            Create your Amazon account
          </button>
        </div>
      )}
    </div>
  );
};

export default Login;