import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import ApiError from "../api/ApiError.js";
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
    <section id="center">
      <p>{error?.message}</p>
      <div className="Login-card">
        <form onSubmit={handleSubmit}>
          <h1>Login</h1>
          <label htmlFor="login-username">Username or email</label>
          <input
            className="input"
            value={loginForm.usernameOrEmail}
            type={"text"}
            id="login-username"
            name="usernameOrEmail"
            autoComplete="username"
            onChange={handleChange}
          ></input>
          <p>{error?.errors?.usernameOrEmail?.[0]}</p>
          <label htmlFor="login-password">Password</label>
          <input
            className="input"
            value={loginForm.password}
            id="login-password"
            name="password"
            type={"password"}
            autoComplete="current-password"
            onChange={handleChange}
          ></input>
          <p>{error?.errors?.password?.[0]}</p>
          <button disabled={isDisabled} className="submit-bttn" type="submit">
            {isDisabled ? "Logging in..." : "Login"}
          </button>
        </form>
        <Link to="/register">Register</Link>
      </div>
      {successMessage && <p className="success"> {successMessage}</p>}
    </section>
  );
}
export default LoginPage;
