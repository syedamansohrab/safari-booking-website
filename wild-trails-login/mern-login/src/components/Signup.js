import React, { useState } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import axios from "axios";
import "./Login.css"; // Reuse the same CSS for consistency

function Signup() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            await axios.post("http://localhost:5000/signup", {
                email,
                password,
            });
            alert("Signup Successful!");
        } catch (err) {
            alert("Signup Failed: " + err.response.data.message);
        }
    };

    return (
        <div className="login-container">
            <h2>Join Wildlife Explorer</h2>
            <form onSubmit={handleSignup} className="login-form">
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
                <button type="submit" className="login-button">Sign Up</button>
            </form>
            <p>
                Already have an account?{" "}
                <Link to="/" className="signup-link">Login</Link>
            </p>
        </div>
    );
}

export default Signup;
