"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import type { SessionUser } from "@/lib/auth";

interface LoginScreenProps {
  onSuccess: (user: SessionUser) => void;
}

interface ParticleNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseR: number;
  r: number;
  alpha: number;
  color: string;
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [logoSrc, setLogoSrc] = useState(
    "https://lh3.googleusercontent.com/d/13-oMK3vLTRWGTkCiCLtDvXrlJjJmeZgX?v=2"
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationId = 0;

    const pointer: {
      x: number | null;
      y: number | null;
      smoothX: number | null;
      smoothY: number | null;
      radius: number;
    } = { x: null, y: null, smoothX: null, smoothY: null, radius: 185 };

    let nodes: ParticleNode[] = [];

    const createNode = (): ParticleNode => {
      const baseR = Math.random() * 1.8 + 1.0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        baseR,
        r: baseR,
        alpha: Math.random() * 0.42 + 0.22,
        color: Math.random() > 0.45 ? "#34d399" : "#10b981",
      };
    };

    const setupCanvas = () => {
      width = document.documentElement.clientWidth || window.innerWidth;
      height = document.documentElement.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(85, Math.max(36, Math.floor((width * height) / 15500)));
      nodes = Array.from({ length: count }, createNode);
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.x !== null && pointer.y !== null) {
        if (pointer.smoothX === null || pointer.smoothY === null) {
          pointer.smoothX = pointer.x;
          pointer.smoothY = pointer.y;
        } else {
          pointer.smoothX += (pointer.x - pointer.smoothX) * 0.12;
          pointer.smoothY += (pointer.y - pointer.smoothY) * 0.12;
        }

        const glow = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          0,
          pointer.smoothX,
          pointer.smoothY,
          260
        );
        glow.addColorStop(0, "rgba(52, 211, 153, 0.18)");
        glow.addColorStop(0.5, "rgba(16, 185, 129, 0.07)");
        glow.addColorStop(1, "rgba(2, 18, 12, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        if (pointer.smoothX !== null && pointer.smoothY !== null) {
          const dx = pointer.smoothX - n.x;
          const dy = pointer.smoothY - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointer.radius && dist > 1) {
            const force = (pointer.radius - dist) / pointer.radius;
            n.x -= (dx / dist) * force * 1.9;
            n.y -= (dy / dist) * force * 1.9;
            n.r = n.baseR + force * 2.2;
          } else {
            n.r += (n.baseR - n.r) * 0.08;
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.globalAlpha = n.alpha;
        ctx.fill();
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.strokeStyle = "#34d399";
            ctx.globalAlpha = (1 - dist / 135) * 0.16;
            ctx.lineWidth = 0.9;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }

        if (pointer.smoothX !== null && pointer.smoothY !== null) {
          const pDist = Math.hypot(
            nodes[i].x - pointer.smoothX,
            nodes[i].y - pointer.smoothY
          );
          if (pDist < 175) {
            ctx.beginPath();
            ctx.strokeStyle = "#6ee7b7";
            ctx.globalAlpha = (1 - pDist / 175) * 0.36;
            ctx.lineWidth = 1.05;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(pointer.smoothX, pointer.smoothY);
            ctx.stroke();
          }
        }
      }

      animationId = window.requestAnimationFrame(render);
    };

    const handleMouseMove = (e: globalThis.MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const handleMouseLeave = () => {
      pointer.x = null;
      pointer.y = null;
      pointer.smoothX = null;
      pointer.smoothY = null;
    };

    window.addEventListener("resize", setupCanvas);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    setupCanvas();
    render();

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", setupCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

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
    <div
      className="relative min-h-[100dvh] w-screen overflow-x-hidden flex flex-col items-center justify-center px-5 py-10 text-white"
      style={{
        fontFamily:
          "var(--font-montserrat), 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        backgroundColor: "#02120c",
      }}
    >
      {/* Fondo atmosférico verde oscuro estilo HolApp */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(16, 185, 129, 0.30), transparent 68%), radial-gradient(ellipse 60% 45% at 85% 95%, rgba(52, 211, 153, 0.14), transparent 65%), linear-gradient(180deg, #06291e 0%, #02120c 100%)",
        }}
      />

      {/* Red de partículas interactivas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-screen h-screen z-0 pointer-events-none block"
      />

      {/* Contenido principal */}
      <main className="relative z-10 w-full max-w-[440px] flex flex-col items-center">
        {/* Logo flotante HOLAPP */}
        <div
          className="w-[clamp(200px,30vw,310px)] h-[clamp(36px,5vw,56px)] overflow-hidden flex items-center justify-center mb-6"
          style={{
            filter: "drop-shadow(0 8px 24px rgba(52, 211, 153, 0.26))",
            animation: "holappLogoFloat 4.2s ease-in-out infinite",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            onError={() =>
              setLogoSrc(
                "https://drive.google.com/thumbnail?id=13-oMK3vLTRWGTkCiCLtDvXrlJjJmeZgX&sz=w1000&v=2"
              )
            }
            alt="HOLAPP"
            className="w-[164%] max-w-none h-auto block select-none"
            style={{ transform: "translateY(0.6%)" }}
            draggable={false}
          />
        </div>

        {/* Encabezado tipográfico */}
        <header className="text-center mb-7">
          <div className="text-[0.62rem] font-semibold tracking-[0.22em] uppercase text-[#34d399] mb-2">
            Ecosistema HolApp · MAC 01
          </div>
          <h1
            className="text-[clamp(1.25rem,2.4vw,1.65rem)] font-bold tracking-[-0.015em] leading-[1.25] mb-2"
            style={{
              background:
                "linear-gradient(95deg, #ffffff 18%, #a7f3d0 68%, #34d399 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Gestor de Monitoreos Ambientales
          </h1>
          <p className="text-[0.78rem] text-[#94b8a8] max-w-[380px] mx-auto leading-[1.55]">
            Ingresa tus credenciales autorizadas para acceder al visor geoespacial y evaluación normativa.
          </p>
        </header>

        {/* Tarjeta glassmórfica de inicio de sesión */}
        <div
          ref={cardRef}
          onMouseMove={handleCardMouseMove}
          className="holapp-glass-card w-full rounded-[18px] p-6 sm:p-7"
        >
          <form onSubmit={handleSubmit} className="relative z-10 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-usuario"
                className="block text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#a7f3d0]/90 mb-2"
              >
                Usuario
              </label>
              <div className="flex items-center gap-2.5 rounded-[12px] px-3.5 h-11 bg-[#031a12]/70 border border-[#34d399]/22 focus-within:border-[#34d399]/65 focus-within:shadow-[0_0_0_3px_rgba(52,211,153,0.12)] transition">
                <svg
                  className="w-4 h-4 text-[#34d399] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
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
                  placeholder="Ingresa tu usuario"
                  className="w-full bg-transparent border-none outline-none text-[0.88rem] font-medium text-white placeholder:text-[#6b9080] disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#a7f3d0]/90 mb-2"
              >
                Contraseña
              </label>
              <div className="flex items-center gap-2.5 rounded-[12px] px-3.5 h-11 bg-[#031a12]/70 border border-[#34d399]/22 focus-within:border-[#34d399]/65 focus-within:shadow-[0_0_0_3px_rgba(52,211,153,0.12)] transition">
                <svg
                  className="w-4 h-4 text-[#34d399] shrink-0"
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
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full bg-transparent border-none outline-none text-[0.88rem] font-medium text-white placeholder:text-[#6b9080] disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isSubmitting}
                  tabIndex={-1}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                  className="text-[#86b3a0] hover:text-[#a7f3d0] p-1 rounded cursor-pointer transition disabled:opacity-50"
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
                className="px-3.5 py-2.5 rounded-[12px] text-[0.78rem] font-medium text-[#fca5a5] bg-[#ef4444]/14 border border-[#f87171]/38 flex items-start gap-2"
              >
                <svg
                  className="w-4 h-4 shrink-0 mt-0.5 text-[#f87171]"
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
              className="w-full h-11 mt-1 rounded-[11px] text-white text-[0.82rem] font-bold tracking-[0.04em] uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed hover:-translate-y-[1px]"
              style={{
                background: "linear-gradient(135deg, #059669 0%, #10b981 55%, #34d399 100%)",
                boxShadow: "0 4px 20px rgba(16, 185, 129, 0.38)",
              }}
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verificando credenciales...</span>
                </>
              ) : (
                <span>Ingresar al visor</span>
              )}
            </button>

            <div className="pt-2 flex items-center justify-center gap-2 text-[0.68rem] text-[#86b3a0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]" />
              <span>Control de accesos validado en línea · Sesión activa por 12 h</span>
            </div>
          </form>
        </div>
      </main>

      <style jsx>{`
        @keyframes holappLogoFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        .holapp-glass-card {
          position: relative;
          background: rgba(6, 36, 26, 0.56);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(52, 211, 153, 0.22);
          box-shadow: 0 18px 44px rgba(0, 14, 9, 0.62);
          overflow: hidden;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .holapp-glass-card:focus-within {
          border-color: rgba(52, 211, 153, 0.52);
          box-shadow: 0 18px 48px rgba(16, 185, 129, 0.22);
        }
        .holapp-glass-card::after {
          content: "";
          position: absolute;
          inset: 0;
          background: radial-gradient(
            260px circle at var(--mx, 50%) var(--my, 50%),
            rgba(52, 211, 153, 0.14),
            transparent 65%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .holapp-glass-card:hover::after {
          opacity: 1;
        }
      `}</style>
    </div>
  );
}
