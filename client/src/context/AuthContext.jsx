import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api.js";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try{
        const response = await api.get("/auth/me")
        setUser(response.data.user)
      }catch(error){
        setUser(null)
      }finally{
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async(email, password) => {
    const response = await api.post("/auth/login", {
      email, password
    })

    setUser(response.data.user)
    return response.data
  }

  const register = async(name, email, password) => {
    const response = await api.post("/auth/register", {
      name, email, password
    })

    setUser(response.data.user)
    return response.data
  }

  const logout = async () => {
    try{
      await api.post("/auth/logout")
    }finally{
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value = {{
      user, loading, login, register, logout
    }}>{children}</AuthContext.Provider>
  )
}

export function useAuth(){
  return useContext(AuthContext)
}