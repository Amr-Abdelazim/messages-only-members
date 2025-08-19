import { useState, useEffect } from "react";
import style from "../styles/RegisterStyle.module.css";
import { useNavigate } from "react-router-dom";
import useAppContext from "../AppContext";
export default function Register() {
  const [error, setError] = useState(null);
  const [passShow, setPassShow] = useState(false);
  const [rePassShow, setRePassShow] = useState(false);
  const { setAccessToken, setUser, accessToken } = useAppContext();
  const navigate = useNavigate();
  function handleLogin() {
    navigate("/login");
  }
  function handleBackHome() {
    navigate("/");
  }
  useEffect(() => {
    async function apiRefresh() {
      const refreshRes = await fetch("/api/refresh", {
        method: "POST",
        credentials: "include",
      });
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        if (data.user) setUser(data.user);
        return data.access_token;
      }
      return null;
    }
    (async () => {
      setAccessToken(await apiRefresh());
      if (accessToken) navigate("/");
    })();
  }, [accessToken]);
  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fname: formData.get("fname"),
          lname: formData.get("lname"),
          email: formData.get("email"),
          password: formData.get("password"),
          re_password: formData.get("re_password"),
        }),
      });

      const data = await response.json();
      if (data.error) setError(data.error);
      else navigate("/login");
    } catch (err) {
      console.log(err);
    }
  }
  return (
    <>
      <div className={style.main_container}>
        <div className={style.options}>
          <button onClick={handleBackHome}>Back to home</button>
          <button onClick={handleLogin} className={style.login_butn}>
            Login
          </button>
        </div>
        <form onSubmit={handleSubmit} className={style.form}>
          <label htmlFor="fname">
            First name:
            <input type="text" name="fname" />
          </label>
          <label htmlFor="lname">
            Last name:
            <input type="text" name="lname" />
          </label>
          <label htmlFor="email">
            Email:
            <input type="email" name="email" />
          </label>
          <label htmlFor="password">
            Password:
            <input type={passShow ? "text" : "password"} name="password" />
            <button type="button" onClick={() => setPassShow((prev) => !prev)}>
              {passShow ? "hide" : "show"}
            </button>
          </label>
          <label htmlFor="re_password">
            Confirm password:
            <input type={rePassShow ? "text" : "password"} name="re_password" />
            <button
              type="button"
              onClick={() => setRePassShow((prev) => !prev)}
            >
              {rePassShow ? "hide" : "show"}
            </button>
          </label>
          <button type="submit">Register</button>
          {error && <p className={style.error_msg}>{error}</p>}
        </form>
      </div>
    </>
  );
}
