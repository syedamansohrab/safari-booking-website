import React, { useState } from "react";
import axios from "axios";
import "./Login.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post("http://localhost:5000/login", {
                email,
                password,
            });
            alert("Login Successful!");
            localStorage.setItem("token", response.data.token);

            // Redirect to main.html
            window.location.href = "/main.html";
        } catch (err) {
            alert("Login Failed: " + err.response.data.message);
        }
    };

    return (
        <div className="login-container">
            <h2>Welcome to Wild Trails India</h2>
            <form onSubmit={handleLogin} className="login-form">
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit" className="login-button">Login</button>
            </form>
            <p>
                Don't have an account?{" "}
                <a href="/signup" className="signup-link">Sign Up</a>
            </p>
        </div>
    );
}

export default Login;
