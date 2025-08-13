"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LogIn, LogOut, UserPlus, Shield, Mail, Lock, User, AlertCircle, CheckCircle, KeyRound } from "lucide-react"

interface AccountManagerProps {
  isLoggedIn: boolean
  setIsLoggedIn: (loggedIn: boolean) => void
  currentUser: string
  setCurrentUser: (user: string) => void
}

export default function AccountManager({
  isLoggedIn,
  setIsLoggedIn,
  currentUser,
  setCurrentUser,
}: AccountManagerProps) {
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState<"signin" | "signup" | "reset">("signin")
  const [loginField, setLoginField] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [resetEmail, setResetEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, message: "" })

  const validatePassword = (pwd: string) => {
    const minLength = pwd.length >= 8
    const hasUpper = /[A-Z]/.test(pwd)
    const hasLower = /[a-z]/.test(pwd)
    const hasNumber = /\d/.test(pwd)
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd)

    const score = [minLength, hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length

    let message = ""
    if (score === 0) message = ""
    else if (score < 3) message = "Weak password"
    else if (score < 5) message = "Good password"
    else message = "Strong password"

    return { score, message, isValid: score >= 4 }
  }

  const checkAdminCredentials = (username: string, pwd: string) => {
    return username === "admin" && pwd === "Admin123!"
  }

  useEffect(() => {
    const savedAuth = localStorage.getItem("bookshelf_auth")
    if (savedAuth) {
      const { isLoggedIn: savedLoggedIn, user, role } = JSON.parse(savedAuth)
      setIsLoggedIn(savedLoggedIn)
      setCurrentUser(user)
    }
  }, [])

  useEffect(() => {
    if (authMode === "signup" && password) {
      setPasswordStrength(validatePassword(password))
    }
  }, [password, authMode])

  const saveAuthState = (loggedIn: boolean, user: string, role = "user") => {
    localStorage.setItem("bookshelf_auth", JSON.stringify({ isLoggedIn: loggedIn, user, role }))
  }

  const handleLogin = async () => {
    if (!loginField.trim() || !password.trim()) {
      setError("Please fill in all fields")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      if (checkAdminCredentials(loginField, password)) {
        setIsLoggedIn(true)
        setCurrentUser("Administrator")
        saveAuthState(true, "Administrator", "admin")
        setShowAuth(false)
        resetForm()
        setIsLoading(false)
        return
      }

      const savedUsers = JSON.parse(localStorage.getItem("bookshelf_users") || "{}")
      const userKey = loginField.includes("@") ? loginField : `user_${loginField}`

      if (savedUsers[userKey] && savedUsers[userKey].password === password) {
        const userName = savedUsers[userKey].name
        setIsLoggedIn(true)
        setCurrentUser(userName)
        saveAuthState(true, userName, "user")
        setShowAuth(false)
        resetForm()
      } else {
        setError("Invalid username/email or password")
      }
    } catch (err) {
      setError("Login failed. Please try again.")
    }

    setIsLoading(false)
  }

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please fill in all fields")
      return
    }

    const passwordValidation = validatePassword(password)
    if (!passwordValidation.isValid) {
      setError("Password must be at least 8 characters with uppercase, lowercase, number, and special character")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const savedUsers = JSON.parse(localStorage.getItem("bookshelf_users") || "{}")
      const userKey = email

      if (savedUsers[userKey]) {
        setError("An account with this email already exists")
        setIsLoading(false)
        return
      }

      savedUsers[userKey] = {
        name: name.trim(),
        email: email.trim(),
        password: password, // In production, this should be hashed
        createdAt: new Date().toISOString(),
        role: "user",
      }

      localStorage.setItem("bookshelf_users", JSON.stringify(savedUsers))

      const userPrefsKey = `bookshelf_user_${email.trim()}`
      const existingPrefs = JSON.parse(localStorage.getItem(userPrefsKey) || "{}")
      const updatedPrefs = {
        ...existingPrefs,
        fullName: name.trim(),
        email: email.trim(),
      }
      localStorage.setItem(userPrefsKey, JSON.stringify(updatedPrefs))

      setIsLoggedIn(true)
      setCurrentUser(name.trim())
      saveAuthState(true, name.trim(), "user")
      setShowAuth(false)
      resetForm()
    } catch (err) {
      setError("Account creation failed. Please try again.")
    }

    setIsLoading(false)
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setCurrentUser("")
    saveAuthState(false, "", "user")
    resetForm()
  }

  const handleResetPassword = async () => {
    if (!resetEmail.trim()) {
      setError("Please enter your email address")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(resetEmail)) {
      setError("Please enter a valid email address")
      return
    }

    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))

      const savedUsers = JSON.parse(localStorage.getItem("bookshelf_users") || "{}")

      if (savedUsers[resetEmail]) {
        // In a real app, this would send an email with a reset link
        // For demo purposes, we'll generate a temporary password
        const tempPassword = "TempPass123!"
        savedUsers[resetEmail].password = tempPassword
        localStorage.setItem("bookshelf_users", JSON.stringify(savedUsers))

        setSuccess(
          `Password reset successful! Your temporary password is: ${tempPassword}. Please sign in and change it immediately.`,
        )
      } else {
        setError("No account found with this email address")
      }
    } catch (err) {
      setError("Password reset failed. Please try again.")
    }

    setIsLoading(false)
  }

  const resetForm = () => {
    setLoginField("")
    setEmail("")
    setPassword("")
    setName("")
    setResetEmail("")
    setError("")
    setSuccess("")
    setPasswordStrength({ score: 0, message: "" })
    setAuthMode("signin")
  }

  return (
    <>
      {isLoggedIn ? (
        <div className="flex items-center gap-2">
          <div className="bg-white border-2 border-black rounded-lg px-2 py-1">
            <span className="text-black font-black text-xs">Welcome, {currentUser}</span>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/10 rounded-md px-2 py-1 h-auto"
          >
            <LogOut className="w-4 h-4 mr-1" />
            <span className="text-xs font-bold">Logout</span>
          </Button>
        </div>
      ) : (
        <Button
          onClick={() => setShowAuth(true)}
          variant="outline"
          size="sm"
          className="w-full border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800 hover:border-orange-300 bg-white"
        >
          <LogIn className="w-4 h-4 mr-2" />
          <span>Login</span>
        </Button>
      )}

      <Dialog
        open={showAuth}
        onOpenChange={(open) => {
          setShowAuth(open)
          if (!open) resetForm()
        }}
      >
        <DialogContent className="sm:max-w-md bg-white border-orange-200 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-orange-800 font-display text-2xl flex items-center gap-3">
              <Shield className="w-7 h-7" />
              {authMode === "signin" && "Sign In"}
              {authMode === "signup" && "Create Account"}
              {authMode === "reset" && "Reset Password"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="text-center">
              <p className="text-orange-600 mb-6">
                {authMode === "signin" && "Sign in to sync your bookshelf across devices and share recommendations."}
                {authMode === "signup" && "Create an account to save your reading progress and connect with friends."}
                {authMode === "reset" && "Enter your email address to reset your password."}
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-700">{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-700">{success}</span>
              </div>
            )}

            <div className="space-y-4">
              {authMode === "reset" && (
                <div>
                  <Label htmlFor="resetEmail" className="text-orange-700">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-orange-400" />
                    <Input
                      id="resetEmail"
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="border-orange-200 focus:border-orange-400 pl-10"
                    />
                  </div>
                </div>
              )}

              {authMode === "signup" && (
                <div>
                  <Label htmlFor="name" className="text-orange-700">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="border-orange-200 focus:border-orange-400"
                  />
                </div>
              )}

              {authMode === "signup" && (
                <div>
                  <Label htmlFor="email" className="text-orange-700">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-orange-400" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="border-orange-200 focus:border-orange-400 pl-10"
                    />
                  </div>
                </div>
              )}

              {authMode === "signin" && (
                <div>
                  <Label htmlFor="loginField" className="text-orange-700">
                    Username or Email
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-orange-400" />
                    <Input
                      id="loginField"
                      type="text"
                      value={loginField}
                      onChange={(e) => setLoginField(e.target.value)}
                      placeholder="Enter username or email"
                      className="border-orange-200 focus:border-orange-400 pl-10"
                    />
                  </div>
                </div>
              )}

              {(authMode === "signin" || authMode === "signup") && (
                <div>
                  <Label htmlFor="password" className="text-orange-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-orange-400" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="border-orange-200 focus:border-orange-400 pl-10"
                    />
                  </div>
                  {authMode === "signup" && password && (
                    <div className="mt-2 flex items-center gap-2">
                      {passwordStrength.score >= 4 ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-orange-500" />
                      )}
                      <span className={`text-sm ${passwordStrength.score >= 4 ? "text-green-600" : "text-orange-600"}`}>
                        {passwordStrength.message}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <Button
                onClick={
                  authMode === "signin" ? handleLogin : authMode === "signup" ? handleSignup : handleResetPassword
                }
                disabled={
                  isLoading ||
                  (authMode === "reset" && !resetEmail.trim()) ||
                  (authMode !== "reset" && !password.trim()) ||
                  (authMode === "signin" && !loginField.trim()) ||
                  (authMode === "signup" && (!name.trim() || !email.trim() || !validatePassword(password).isValid))
                }
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {authMode === "signin" && "Signing In..."}
                    {authMode === "signup" && "Creating Account..."}
                    {authMode === "reset" && "Resetting Password..."}
                  </div>
                ) : (
                  <>
                    {authMode === "signin" && (
                      <>
                        <LogIn className="w-5 h-5 mr-2" />
                        Sign In
                      </>
                    )}
                    {authMode === "signup" && (
                      <>
                        <UserPlus className="w-5 h-5 mr-2" />
                        Create Account
                      </>
                    )}
                    {authMode === "reset" && (
                      <>
                        <KeyRound className="w-5 h-5 mr-2" />
                        Reset Password
                      </>
                    )}
                  </>
                )}
              </Button>

              <div className="text-center space-y-2">
                {authMode === "signin" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setAuthMode("reset")}
                      className="text-sm text-orange-600 hover:text-orange-800 underline block w-full"
                    >
                      Forgot your password?
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode("signup")}
                      className="text-sm text-orange-600 hover:text-orange-800 underline"
                    >
                      Don't have an account? Sign up
                    </button>
                  </>
                )}
                {authMode === "signup" && (
                  <button
                    type="button"
                    onClick={() => setAuthMode("signin")}
                    className="text-sm text-orange-600 hover:text-orange-800 underline"
                  >
                    Already have an account? Sign in
                  </button>
                )}
                {authMode === "reset" && (
                  <button
                    type="button"
                    onClick={() => setAuthMode("signin")}
                    className="text-sm text-orange-600 hover:text-orange-800 underline"
                  >
                    Back to sign in
                  </button>
                )}
              </div>
            </div>

            <div className="text-center border-t pt-4">
              <p className="text-xs text-gray-500 mb-2">Demo Accounts:</p>
              <p className="text-xs text-gray-600">Admin: username "admin", password "Admin123!"</p>
              <p className="text-xs text-gray-600">Or create your own secure user account</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
