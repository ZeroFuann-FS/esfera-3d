/* Anillos 3D que atraviesan lo que pongas adentro. Se dibujan en dos mitades: la de atrás en un lienzo
   debajo del contenido y la de enfrente encima. Por eso el texto queda en medio y sigue siendo texto. */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  ACESFilmicToneMapping, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, PMREMGenerator,
  PointLight, Scene, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const FOV = 28, DISTANCIA = 7;
const ALTO_VISTA = 2 * DISTANCIA * Math.tan((FOV * Math.PI) / 360); // unidades de three que caben a lo alto

export interface EsferaProps {
  /** Lo que atraviesan los anillos: tu nombre, un título, un logo */
  children?: ReactNode;
  /** 0 = cerrada, 1 = abierta. Es una ref para moverla con el scroll sin volver a renderizar */
  avance?: { readonly current: number };
  anillos?: number;
  /** Grosor de cada anillo */
  grosor?: number;
  /** Color del metal */
  metal?: string;
  /** Color del punto que da vueltas */
  punto?: string;
  /** 1 = tamaño normal */
  tamano?: number;
  /** 1 = velocidad normal, 0 = quieta */
  velocidad?: number;
  className?: string;
  style?: CSSProperties;
}

const CAPA: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" };

export default function Esfera({
  children, avance, anillos = 11, grosor = 0.016, metal = "#8b8b93", punto = "#a78bfa", tamano = 1, velocidad = 1, className, style,
}: EsferaProps) {
  const atras = useRef<HTMLCanvasElement>(null);
  const frente = useRef<HTMLCanvasElement>(null);
  const pintarDe = useRef<((metal: string, punto: string) => void) | null>(null);

  useEffect(() => {
    const lienzo = frente.current!, caja = lienzo.parentElement!;
    let renders: WebGLRenderer[];
    try { renders = [atras.current!, lienzo].map((canvas) => new WebGLRenderer({ canvas, alpha: true, antialias: true })); }
    catch { return; } // sin WebGL se queda solo el contenido

    const quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tactil = matchMedia("(hover: none) and (pointer: coarse)").matches;
    const escena = new Scene(), camara = new PerspectiveCamera(FOV, 1, 0.1, 30);
    camara.position.z = DISTANCIA;

    const mitades = renders.map((render, i) => {
      render.toneMapping = ACESFilmicToneMapping;
      render.setClearColor(0x000000, 0);
      const pmrem = new PMREMGenerator(render), cuarto = new RoomEnvironment(), reflejo = pmrem.fromScene(cuarto, 0.03);
      cuarto.dispose(); pmrem.dispose();
      // El corte va después del reflejo: si no, el reflejo sale a la mitad
      render.clippingPlanes = [new Plane(new Vector3(0, 0, i ? 1 : -1), 0)];
      return { render, reflejo };
    });

    const material = new MeshStandardMaterial({ color: new Color(metal), metalness: 1, roughness: 0.16, envMapIntensity: 1.15 });
    const grupo = new Group();
    escena.add(grupo);
    const n = Math.max(2, Math.round(anillos));
    const lista = Array.from({ length: n }, (_, i) => {
      const f = (i / (n - 1)) * 2 - 1; // −1 abajo, 1 arriba
      const aro = new Mesh(new TorusGeometry(Math.sqrt(1 - f * f * 0.95), grosor, tactil ? 6 : 14, tactil ? 72 : 180), material);
      const eje = new Group();
      aro.rotation.x = Math.PI / 2;
      eje.add(aro); grupo.add(eje);
      return { eje, f };
    });
    const bola = new Mesh(new SphereGeometry(0.062, 24, 24), new MeshBasicMaterial({ color: punto, toneMapped: false }));
    const luz = new PointLight(punto, 5, 3);
    bola.add(luz); grupo.add(bola);

    let radio = 1, a = avance?.current ?? 0, tiempo = 1, antes = 0;
    const medir = () => {
      const w = caja.clientWidth, h = caja.clientHeight;
      if (!w || !h) return;
      for (const { render } of mitades) { render.setPixelRatio(Math.min(devicePixelRatio, tactil ? 1.25 : 1.75)); render.setSize(w, h, false); }
      camara.aspect = w / h; camara.updateProjectionMatrix();
      const diametro = w < 768 ? Math.min(w * 0.74, h * 0.62) : Math.min(h * 0.62, w * 0.44);
      radio = ((diametro * tamano) / h) * ALTO_VISTA / 2;
    };

    const meta = { x: 0, y: 0 }, raton = { x: 0, y: 0 };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      meta.x = (e.clientX / innerWidth) * 2 - 1; meta.y = (e.clientY / innerHeight) * 2 - 1;
    };

    const pintar = () => {
      raton.x += (meta.x - raton.x) * 0.06; raton.y += (meta.y - raton.y) * 0.06;
      const t = tiempo;
      grupo.scale.setScalar(radio * (1 + a * 0.55));
      grupo.rotation.set(0.3 + raton.y * 0.32 + a * 0.5, 0, -raton.x * 0.3 + a * 0.35);
      for (const { eje, f } of lista) {
        eje.position.set(raton.x * f * 0.16 + Math.sin(t * 0.9 + f * 3) * 0.02, f * 0.92 * (1 + a * 1.1), 0);
        eje.rotation.set(Math.sin(t * 0.7 + f * 2.4) * 0.05 + a * f * 0.8, 0, Math.cos(t * 0.6 + f * 2) * 0.05 + a * f * 0.5);
        eje.scale.setScalar(1 + Math.sin(t * 1.5 - Math.abs(f) * 1.6) * 0.03 + a * 0.5);
      }
      const v = t * 0.75 + 0.7, orbita = 1.2 + a * 0.6;
      bola.position.set(Math.cos(v) * orbita, Math.sin(v * 0.5) * 0.32, Math.sin(v) * orbita);
      for (const { render, reflejo } of mitades) { escena.environment = reflejo.texture; render.render(escena, camara); }
    };

    let id = 0, visible = true;
    const ciclo = (ms: number) => {
      const dt = antes ? Math.min(0.1, (ms - antes) / 1000) : 0; antes = ms;
      tiempo += dt * velocidad;
      a += ((avance?.current ?? 0) - a) * (1 - Math.exp(-dt * 14)); // suaviza los pasos del scroll
      pintar(); id = requestAnimationFrame(ciclo);
    };
    const arrancar = () => {
      cancelAnimationFrame(id); antes = 0;
      if (quieta) { a = 0; pintar(); } else if (visible && !document.hidden) id = requestAnimationFrame(ciclo);
    };
    // Fuera de pantalla no gasta batería
    const mira = new IntersectionObserver(([e]) => { visible = e.isIntersecting; arrancar(); });
    const tam = new ResizeObserver(() => { medir(); pintar(); });
    medir(); arrancar();
    pintarDe.current = (m, p) => { material.color.set(m); bola.material.color.set(p); luz.color.set(p); if (quieta) pintar(); };
    mira.observe(caja); tam.observe(caja);
    addEventListener("pointermove", mover, { passive: true });
    document.addEventListener("visibilitychange", arrancar);

    return () => {
      pintarDe.current = null;
      cancelAnimationFrame(id); mira.disconnect(); tam.disconnect();
      removeEventListener("pointermove", mover); document.removeEventListener("visibilitychange", arrancar);
      for (const { eje } of lista) (eje.children[0] as Mesh).geometry.dispose();
      bola.geometry.dispose(); bola.material.dispose(); material.dispose();
      for (const { render, reflejo } of mitades) { reflejo.dispose(); render.dispose(); }
    };
  }, [avance, anillos, grosor, tamano, velocidad]);

  // Los colores se cambian aparte, sin volver a armar la escena
  useEffect(() => pintarDe.current?.(metal, punto), [metal, punto]);

  return (
    <div className={className} style={{ position: "relative", isolation: "isolate", ...style }}>
      <canvas ref={atras} aria-hidden style={{ ...CAPA, zIndex: 0 }} />
      <div style={{ position: "relative", zIndex: 1, display: "grid", placeItems: "center", height: "100%" }}>{children}</div>
      <canvas ref={frente} aria-hidden style={{ ...CAPA, zIndex: 2 }} />
    </div>
  );
}
