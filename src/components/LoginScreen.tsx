"use client";

import { useState, type FormEvent } from "react";
import type { SessionUser } from "@/lib/auth";

interface LoginScreenProps {
  onSuccess: (user: SessionUser) => void;
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedUser = usuario.trim();
    if (!trimmedUser || !password) {
      setErrorMessage("Debe ingresar usuario y contraseña.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: trimmedUser, password }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        acceso?: boolean;
        mensaje?: string;
        user?: SessionUser;
      } | null;

      if (!res.ok || !data?.ok || !data?.user) {
        setErrorMessage(data?.mensaje || "Usuario o contraseña incorrectos.");
        return;
      }

      onSuccess(data.user);
    } catch {
      setErrorMessage(
        "No se pudo conectar con el servidor de autenticación. Intente nuevamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#f8f9fa] flex flex-col">
      {/* Barra superior institucional */}
      <header className="w-full h-9 bg-[#0d3b2e] px-4 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="text-[14px] font-semibold text-white tracking-[-0.01em] leading-none">
            Gestor de Monitoreos
          </span>
          <span className="px-2 py-0.5 text-[9px] uppercase font-semibold tracking-[0.06em] bg-white/12 text-white/90 rounded-full border border-white/20 leading-tight">
            WEB · MAC 01
          </span>
        </div>
        <span className="text-[11px] text-white/75 hidden sm:inline">
          Control de acceso autorizado
        </span>
      </header>

      {/* Contenedor central de inicio de sesión */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-[400px] bg-white rounded-xl border border-[#dadce0] shadow-[0_6px_24px_rgba(13,59,46,0.08)] overflow-hidden">
          {/* Cabecera de la tarjeta */}
          <div className="bg-[#0d3b2e] px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/12 border border-white/20 flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5 text-[#34d399]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div>
                <h1 className="text-[16px] font-semibold tracking-[-0.01em] leading-tight">
                  Iniciar sesión
                </h1>
                <p className="text-[12px] text-white/75 mt-0.5">
                  Ingrese sus credenciales autorizadas para continuar
                </p>
              </div>
            </div>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-usuario"
                className="block text-[12px] font-medium text-[#3c4043] mb-1.5"
              >
                Usuario
              </label>
              <input
                id="login-usuario"
                name="usuario"
                type="text"
                autoComplete="username"
                autoFocus
                required
                disabled={isSubmitting}
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Ingrese su usuario"
                className="w-full h-10 px-3 rounded-lg border border-[#dadce0] bg-white text-[13px] text-[#202124] placeholder:text-[#9aa0a6] focus:outline-none focus:border-[#0d3b2e] focus:ring-2 focus:ring-[#0d3b2e]/15 transition disabled:bg-[#f1f3f4] disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[12px] font-medium text-[#3c4043] mb-1.5"
              >
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                  className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#dadce0] bg-white text-[13px] text-[#202124] placeholder:text-[#9aa0a6] focus:outline-none focus:border-[#0d3b2e] focus:ring-2 focus:ring-[#0d3b2e]/15 transition disabled:bg-[#f1f3f4] disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isSubmitting}
                  tabIndex={-1}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5f6368] hover:text-[#202124] p-1 rounded cursor-pointer disabled:opacity-50"
                >
                  {showPassword ? (
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[12px] flex items-start gap-2"
              >
                <svg
                  className="w-4 h-4 shrink-0 mt-0.5 text-[#dc2626]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-lg bg-[#0d3b2e] hover:bg-[#114d3c] active:bg-[#092b21] text-white text-[13px] font-semibold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Validando credenciales...</span>
                </>
              ) : (
                <span>Ingresar al visor</span>
              )}
            </button>

            <p className="text-[11px] text-center text-[#5f6368] pt-1">
              Validación en línea con el registro de usuarios autorizados.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
