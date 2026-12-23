import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import ApiError from "../api/ApiError.js";
import styles from "./AuthPages.module.css";

function RegisterPage() {
  const auth = useAuth();
  const [registerForm, setRegisterForm] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const isDisabled = isSubmitting;
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await auth.register(registerForm);
      navigate("/login", {
        replace: true,
        state: { message: "Account created, you can log in now" },
      });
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
    setRegisterForm({ ...registerForm, [name]: value });
  };

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <p className={styles.error}>{error?.message}</p>

        <form className={styles.form} noValidate onSubmit={handleSubmit}>
          <h1>Register</h1>
          <label htmlFor="reg-username">Username</label>
          <input
            className={styles.input}
            value={registerForm.username}
            type={"text"}
            id="reg-username"
            name="username"
            autoComplete="username"
            onChange={handleChange}
          />
          <p className={styles.error}>{error?.errors?.username?.[0]}</p>
          <label htmlFor="reg-email">Email</label>
          <input
            className={styles.input}
            value={registerForm.email}
            type={"email"}
            id="reg-email"
            name="email"
            autoComplete="email"
            onChange={handleChange}
          />
          <p className={styles.error}>{error?.errors?.email?.[0]}</p>
          <label htmlFor="reg-password">Password</label>
          <input
            className={styles.input}
            value={registerForm.password}
            id="reg-password"
            name="password"
            type={"password"}
            autoComplete="new-password"
            onChange={handleChange}
          />
          <p className={styles.error}>{error?.errors?.password?.[0]}</p>
          <button disabled={isDisabled} className={styles.button} type="submit">
            {isDisabled ? "Registering..." : "Register"}
          </button>
        </form>
        <Link to="/login" className={styles.switchLink}>
          You already have an account? Log in
        </Link>
      </div>
    </section>
  );
}
export default RegisterPage;
