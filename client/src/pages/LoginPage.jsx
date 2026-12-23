import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import ApiError from "../api/ApiError.js";
import styles from "./AuthPages.module.css";
function LoginPage() {
  const auth = useAuth();
  const [loginForm, setLoginForm] = useState({
    usernameOrEmail: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const isDisabled = isSubmitting;
  const location = useLocation();
  const successMessage = location.state?.message;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await auth.login(loginForm);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ message: err.message, errors: err.errors });
      } else setError({ message: "Connection error!", errors: null });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginForm({ ...loginForm, [name]: value });
  };

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h1>Login</h1>
          <p className={styles.error}>{error?.message}</p>

          <label htmlFor="login-username">Username or email</label>
          <input
            className={styles.input}
            value={loginForm.usernameOrEmail}
            type={"text"}
            id="login-username"
            name="usernameOrEmail"
            autoComplete="username"
            onChange={handleChange}
          />
          <p className={styles.error}>{error?.errors?.usernameOrEmail?.[0]}</p>
          <label htmlFor="login-password">Password</label>
          <input
            className={styles.input}
            value={loginForm.password}
            id="login-password"
            name="password"
            type={"password"}
            autoComplete="current-password"
            onChange={handleChange}
          />
          <p className={styles.error}>{error?.errors?.password?.[0]}</p>
          <button disabled={isDisabled} className={styles.button} type="submit">
            {isDisabled ? "Logging in..." : "Login"}
          </button>
        </form>
        <Link className={styles.switchLink} to="/register">
          Register
        </Link>
      </div>
      {successMessage && <p className={styles.success}> {successMessage}</p>}
    </section>
  );
}
export default LoginPage;
