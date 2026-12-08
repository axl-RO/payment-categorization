import { useState } from "react";
import { Link, useNavigate } from 'react-router-dom'
import { Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async(e) => {
    e.preventDefault()

    setError("")

    if(password !== confirmPassword){
      setError("Passwords do not match")
      return
    }

    setLoading(true)

    try{
      await register(name, email, password)
      navigate("/")
    }catch(error){
      setError(error.response?.data?.message || "Registration failed. Please try again")
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <Wallet size={30} />
          <h1>unnamed</h1>
        </div>

        <div className="auth-heading">
          <h2>Create yur account</h2>
          <p>Start managing your account with _______</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full name</label>
            <input id='name' type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required/>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input type="email" id="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required/>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}/>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input type="password" id="confirmPassword" placeholder="Enter your password again" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required/>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating account" : "Create account"}
          </button>
        </form>

        <p className="auth-header">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  )
}

export default Register