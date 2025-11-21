"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import { login } from "@/lib/features/auth/authSlice"
import { fetchActiveClientService } from "@/lib/features/client-service/clientServiceSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sofa, Lock, Mail, ArrowRight, Loader2, Sparkles, ShieldCheck, Zap, AlertCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const dispatch = useAppDispatch()
  const router = useRouter()
  const activeService = useAppSelector((state) => state.clientService.activeService)

  useEffect(() => {
    dispatch(fetchActiveClientService())
  }, [dispatch])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      await dispatch(login({ email, password })).unwrap()
      router.push("/dashboard")
      toast.success("Connexion réussie!")
    } catch (error: any) {
      console.error("Login error:", error)
      toast.error("Échec de la connexion", {
        description: error || "Veuillez vérifier vos identifiants",
        action: {
          label: "Réessayer",
          onClick: () => {}
        }
      })
    } finally {
      setIsLoading(false)
    }
  }

  const floatingElements = [
    { icon: Sparkles, delay: 0, duration: 3, x: "10%", y: "20%" },
    { icon: ShieldCheck, delay: 1, duration: 4, x: "80%", y: "30%" },
    { icon: Zap, delay: 2, duration: 3.5, x: "15%", y: "70%" },
    { icon: Sparkles, delay: 1.5, duration: 4.5, x: "85%", y: "75%" },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-yellow-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-yellow-950/10 p-4 relative overflow-hidden">
      {/* Enhanced animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient orbs */}
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-yellow-400/20 to-amber-400/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1, 1.3, 1],
            x: [0, -30, 0],
            y: [0, 50, 0],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-yellow-400/20 to-orange-400/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-amber-400/10 to-yellow-400/10 rounded-full blur-3xl"
        />

        {/* Floating icons */}
        {floatingElements.map((element, index) => {
          const Icon = element.icon
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: [0.1, 0.3, 0.1],
                scale: [1, 1.2, 1],
                y: [0, -20, 0],
              }}
              transition={{ 
                duration: element.duration,
                repeat: Infinity,
                delay: element.delay,
                ease: "easeInOut"
              }}
              className="absolute"
              style={{ left: element.x, top: element.y }}
            >
              <Icon className="w-8 h-8 text-primary/20" />
            </motion.div>
          )
        })}

        {/* Grid pattern */}
        <div className="absolute inset-0 bg-grid-slate-900/[0.02] dark:bg-grid-slate-100/[0.02] bg-[size:40px_40px]" />
      </div>

      {/* Main content */}
      <div className="w-full max-w-6xl relative z-10 grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="hidden lg:block space-y-8 px-8"
        >
          <div className="space-y-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 1, delay: 0.2 }}
              className="inline-block"
            >
              {activeService?.logoUrl ? (
                <div className="relative w-24 h-24 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-primary/20">
                  <Image
                    src={activeService.logoUrl}
                    alt={activeService.logoAltText || activeService.companyName || "Company Logo"}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="bg-gradient-to-br from-primary via-primary to-blue-600 text-white p-6 rounded-3xl shadow-2xl ring-4 ring-primary/20">
                  <Sofa className="h-12 w-12" />
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              <h1 className="text-5xl lg:text-6xl font-bold font-serif bg-gradient-to-r from-slate-900 via-yellow-700 to-amber-800 dark:from-slate-100 dark:via-yellow-200 dark:to-amber-100 bg-clip-text text-transparent leading-tight">
                {activeService?.companyName || "Bienvenue"}
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Gérez votre entreprise avec élégance et efficacité
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-4"
          >
            {[
              { icon: ShieldCheck, text: "Sécurisé et fiable" },
              { icon: Zap, text: "Rapide et performant" },
              { icon: Sparkles, text: "Interface moderne" },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="flex items-center gap-3 text-muted-foreground"
              >
                <div className="p-2 rounded-lg bg-primary/10">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm font-medium">{feature.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right side - Login form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md mx-auto"
        >
          <div className="relative">
            {/* Glow effect */}
            <motion.div
              animate={{
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -inset-1 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 rounded-3xl blur-2xl opacity-20"
            />
            
            {/* Card */}
            <div className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-yellow-200/30 dark:border-yellow-900/30 overflow-hidden">
              {/* Top gradient bar */}
              <div className="h-1.5 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600" />
              
              <div className="p-8 lg:p-10 space-y-8">
                {/* Mobile logo */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.6, delay: 0.2 }}
                  className="lg:hidden flex flex-col items-center gap-4"
                >
                  {activeService?.logoUrl ? (
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden shadow-xl ring-4 ring-primary/10">
                      <Image
                        src={activeService.logoUrl}
                        alt={activeService.logoAltText || activeService.companyName || "Company Logo"}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="bg-gradient-to-br from-primary to-blue-600 text-white p-5 rounded-2xl shadow-xl ring-4 ring-primary/10">
                      <Sofa className="h-10 w-10" />
                    </div>
                  )}
                  <h2 className="text-2xl font-bold font-serif text-center">
                    {activeService?.companyName || ""}
                  </h2>
                </motion.div>

                <div className="space-y-2 text-center lg:text-left">
                  <h2 className="text-2xl lg:text-3xl font-bold hidden lg:block">
                    Connexion
                  </h2>
                  <p className="text-muted-foreground">
                    Accédez à votre tableau de bord
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-2"
                  >
                    <Label htmlFor="email" className="text-sm font-semibold">
                      Adresse email
                    </Label>
                    <div className="relative group">
                      <div className={cn(
                        "absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity blur",
                        focusedField === "email" && "opacity-20"
                      )} />
                      <Mail className={cn(
                        "absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors z-10",
                        focusedField === "email" ? "text-primary" : "text-muted-foreground"
                      )} />
                      <Input
                        id="email"
                        type="email"
                        placeholder="nom@exemple.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setFocusedField("email")}
                        onBlur={() => setFocusedField(null)}
                        className="pl-12 h-12 bg-slate-50/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl text-base relative z-10"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-2"
                  >
                    <Label htmlFor="password" className="text-sm font-semibold">
                      Mot de passe
                    </Label>
                    <div className="relative group">
                      <div className={cn(
                        "absolute inset-0 bg-gradient-to-r from-amber-500 to-yellow-600 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity blur",
                        focusedField === "password" && "opacity-20"
                      )} />
                      <Lock className={cn(
                        "absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors z-10",
                        focusedField === "password" ? "text-primary" : "text-muted-foreground"
                      )} />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setFocusedField("password")}
                        onBlur={() => setFocusedField(null)}
                        className="pl-12 h-12 bg-slate-50/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl text-base relative z-10"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="pt-2"
                  >
                    <Button
                      type="submit"
                      className="w-full h-12 text-base font-semibold bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 hover:from-yellow-500 hover:via-amber-600 hover:to-yellow-700 text-slate-900 shadow-xl shadow-yellow-500/30 hover:shadow-2xl hover:shadow-yellow-600/40 transition-all duration-300 group rounded-xl relative overflow-hidden"
                      size="lg"
                      disabled={isLoading}
                    >
                      <AnimatePresence mode="wait">
                        {isLoading ? (
                          <motion.span
                            key="loading"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-2"
                          >
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Connexion en cours...
                          </motion.span>
                        ) : (
                          <motion.span
                            key="idle"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-2"
                          >
                            Se connecter
                            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                    </Button>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 via-amber-500/10 to-yellow-500/10 rounded-xl blur" />
                    <div className="relative text-xs text-muted-foreground text-center px-4 py-3 bg-yellow-50/50 dark:bg-yellow-900/10 rounded-xl border border-yellow-200/50 dark:border-yellow-800/30">
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
                        <span className="font-medium text-yellow-800 dark:text-yellow-200">Mode démo actif</span>
                      </span>
                      <p className="mt-1 text-xs opacity-75">
                        Utilisez n'importe quel email et mot de passe<br />
                        <span className="font-medium">admin@example.com / admin123</span> pour le mode admin
                      </p>
                    </div>
                  </motion.div>
                </form>
              </div>
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center mt-6 text-sm text-muted-foreground"
          >
            © {new Date().getFullYear()} {activeService?.companyName || "Dashboard"}
          </motion.p>
        </motion.div>
      </div>
    </div>
  )
}
