import { NextResponse } from "next/server";
import {
  AUTH_SCRIPT_URL,
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  type SessionUser,
} from "@/lib/auth";

interface AppsScriptAuthResponse {
  ok?: boolean;
  acceso?: boolean;
  mensaje?: string;
  usuario?: string;
  nombre?: string;
  rol?: string;
  user?: {
    usuario?: string;
    nombre?: string;
    rol?: string;
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      usuario?: unknown;
      password?: unknown;
    } | null;

    const usuario =
      typeof body?.usuario === "string" ? body.usuario.trim() : "";
    const password =
      typeof body?.password === "string" ? body.password : "";

    if (!usuario || !password) {
      return NextResponse.json(
        { ok: false, acceso: false, mensaje: "Debe ingresar usuario y contraseña." },
        { status: 400 }
      );
    }

    const upstreamRes = await fetch(AUTH_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ usuario, password }),
      redirect: "follow",
      cache: "no-store",
    });

    const rawText = await upstreamRes.text();
    let data: AppsScriptAuthResponse | null = null;
    try {
      data = JSON.parse(rawText) as AppsScriptAuthResponse;
    } catch {
      return NextResponse.json(
        {
          ok: false,
          acceso: false,
          mensaje:
            "El servicio de autenticación devolvió una respuesta inválida. Intente nuevamente.",
        },
        { status: 502 }
      );
    }

    const isAuthorized = Boolean(data?.ok && data?.acceso);

    if (!isAuthorized) {
      return NextResponse.json(
        {
          ok: false,
          acceso: false,
          mensaje: data?.mensaje || "Usuario o contraseña incorrectos.",
        },
        { status: 401 }
      );
    }

    const sessionUser: SessionUser = {
      usuario:
        (typeof data?.usuario === "string" && data.usuario.trim()) ||
        (typeof data?.user?.usuario === "string" && data.user.usuario.trim()) ||
        usuario,
      nombre:
        (typeof data?.nombre === "string" && data.nombre.trim()) ||
        (typeof data?.user?.nombre === "string" && data.user.nombre.trim()) ||
        undefined,
      rol:
        (typeof data?.rol === "string" && data.rol.trim()) ||
        (typeof data?.user?.rol === "string" && data.user.rol.trim()) ||
        undefined,
    };

    const token = createSessionToken(sessionUser);
    const response = NextResponse.json({
      ok: true,
      acceso: true,
      mensaje: data?.mensaje || "Acceso autorizado.",
      user: sessionUser,
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error) {
    console.error("Error en /api/auth/login:", error);
    return NextResponse.json(
      {
        ok: false,
        acceso: false,
        mensaje:
          "No se pudo conectar con el servicio de validación de usuarios. Verifique su conexión e intente nuevamente.",
      },
      { status: 500 }
    );
  }
}
