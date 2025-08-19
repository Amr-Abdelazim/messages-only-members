import useAppContext from "./AppContext";
import { useState, useEffect, useRef } from "react";
import style from "./styles/HomeStyle.module.css";
import { useNavigate } from "react-router-dom";

function App() {
  const { accessToken, setAccessToken, user, setUser } = useAppContext();
  const [messages, setMessages] = useState([]);
  const [refreshTry, setRefreshTry] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]); // run when messages change

  async function handleLogout(user_id) {
    console.log(user_id);
    const response = await fetch("/api/logout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id,
      }),
    });
    const data = await response.json();
    console.log(data);
    setAccessToken(null);
    setUser(null);
    setRefreshTry(false);
    navigate("/login");
  }
  async function handleSubmit(e) {
    e.preventDefault();
    if (!accessToken) return;
    const formData = new FormData(e.target);
    const response = await fetch("/api/message/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        content: formData.get("content"),
        user_id: user.id,
      }),
    });
    const data = await response.json();
    console.log(data);
    setMessages((prev) => [
      {
        id: data.message_id,
        content: data.content,
        user_id: user.id,
        user_fname: user.fname,
        user_lname: user.lname,
        user_email: user.email,
        user_role: user.role,
        created_at: data.created_at,
      },
      ...prev,
    ]);
    setInputMessage("");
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

    async function fetchDataAuth() {
      const response = await fetch("/api/message/all", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data);
        console.log("messages:", data);
        return true;
      } else {
        if (refreshTry) return false;
        // token expired → refresh
        const newToken = await apiRefresh();
        if (newToken) {
          setAccessToken(newToken); // triggers re-run of useEffect
        }
        setRefreshTry(true);
      }

      return false;
    }

    async function fetchDataWithoutAuth() {
      const response = await fetch("/api/message/all", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data);
        console.log("public messages:", data);
      }
    }

    (async () => {
      const success = await fetchDataAuth();
      console.log(success, refreshTry);
      if (!success && refreshTry) {
        console.log("here");
        await fetchDataWithoutAuth();
      }
    })();
  }, [accessToken, refreshTry]);

  return (
    <>
      <div className={style.main_container}>
        <div className={style.navBar}>
          {user ? (
            <>
              <p>
                {user.role}:{user.fname} {user.lname}
              </p>
              <button onClick={() => handleLogout(user.id)}>Logout</button>
            </>
          ) : (
            <>
              <button onClick={() => navigate("/login")}>Login</button>
            </>
          )}
        </div>
        <div className={style.messages_container}>
          {messages
            .slice()
            .reverse()
            .map((message, idx) => {
              return (
                <div key={message.id} className={style.message_container}>
                  <div className={style.content_container}>
                    <p>{message.content}</p>
                  </div>
                  {message.user_email && (
                    <div className={style.message_info_container}>
                      <p className={style.sender}>
                        {message.user_role}:{message.user_fname}{" "}
                        {message.user_lname}
                      </p>
                      <p className={style.date}>{message.created_at}</p>
                    </div>
                  )}
                </div>
              );
            })}
          <div ref={bottomRef} />
        </div>
        <div className={style.form_container}>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Write message ..."
              disabled={user ? false : true}
              name="content"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
            />
            <button type="submit" disabled={user ? false : true}>
              Send
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default App;
