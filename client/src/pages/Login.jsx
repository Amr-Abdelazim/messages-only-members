import style from "../styles/LoginStyle.module.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAppContext from "../AppContext";
import { useEffect } from "react";
export default function Login() {
  const [passShow, setPassShow] = useState(false);
  const [error, setError] = useState(null);
  const { setAccessToken, setUser, accessToken } = useAppContext();
  const [role, setRole] = useState("");
  const navigate = useNavigate();
  function handleRegister() {
    navigate("/register");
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
    const postedData = {
      email: formData.get("email"),
      password: formData.get("password"),
    };
    if (role === "admin") postedData.admin_secret = formData.get("secretCode");
    if (role === "member")
      postedData.member_secret = formData.get("secretCode");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(postedData),
      });
      const data = await response.json();
      if (response.status < 300) {
        console.log(data.access_token);
        console.log(data.user);
        setAccessToken(data.access_token);
        setUser(data.user);
      } else if (data.error) setError(data.error);
    } catch (err) {
      console.log(err);
    }
  }
  return (
    <div className={style.main_container}>
      <div className={style.options}>
        <button className={style.home_btn} onClick={handleBackHome}>
          Back to home
        </button>
        <button className={style.register_btn} onClick={handleRegister}>
          Register
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">
          Email:
          <input type="email" name="email" required />
        </label>
        <label htmlFor="password">
          Password:
          <input
            type={passShow ? "text" : "password"}
            name="password"
            required
          />
          <button type="button" onClick={() => setPassShow((prev) => !prev)}>
            {passShow ? "hide" : "show"}
          </button>
        </label>
        <div className={style.roles}>
          <label>
            <input
              type="radio"
              name="role"
              value="user"
              onChange={(e) => setRole(e.target.value)}
            />
            User
          </label>
          <label>
            <input
              type="radio"
              name="role"
              value="member"
              onChange={(e) => setRole(e.target.value)}
            />
            Member
          </label>
          <label>
            <input
              type="radio"
              name="role"
              value="admin"
              onChange={(e) => setRole(e.target.value)}
            />
            Admin
          </label>
        </div>

        {(role === "member" || role === "admin") && (
          <div className={style.secret_input}>
            <input
              type="text"
              placeholder="Enter secret code"
              name="secretCode"
            />
          </div>
        )}
        <button type="submit" className={style.login_btn}>
          Login
        </button>
        {error && <p className={style.error_msg}>{error}</p>}
      </form>
    </div>
  );
}
