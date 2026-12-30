import { useEffect, useRef, useState } from "react";
import Esfera from "./Esfera";

const COLORES = { anillos: "#8b8b93", punto: "#a78bfa", texto: "#f4f4f5", fondo: "#0a0a0b" };
type Parte = keyof typeof COLORES;

export default function Demo() {
  const zona = useRef<HTMLDivElement>(null);
  const avance = useRef(0);
  const [nombre, setNombre] = useState("Tu nombre");
  const [anillos, setAnillos] = useState(11);
  const [grosor, setGrosor] = useState(16);
  const [velocidad, setVelocidad] = useState(1);
  const [color, setColor] = useState(COLORES);
  const [copiado, setCopiado] = useState(false);

  // Lo que llevas bajado de la zona, de 0 a 1
  useEffect(() => {
    const medir = () => {
      const r = zona.current!.getBoundingClientRect();
      avance.current = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    };
    medir(); addEventListener("scroll", medir, { passive: true });
    return () => removeEventListener("scroll", medir);
  }, []);

  const texto = nombre.trim() || "Tu nombre";
  const copiar = async () => {
    await navigator.clipboard.writeText(`<Esfera
  anillos={${anillos}}
  grosor={${grosor / 1000}}
  velocidad={${velocidad}}
  metal="${color.anillos}"
  punto="${color.punto}"
  style={{ height: "100vh", background: "${color.fondo}", color: "${color.texto}" }}
>
  <h1>${texto}</h1>
</Esfera>`);
    setCopiado(true); setTimeout(() => setCopiado(false), 1800);
  };
  return (
    <main>
      <div ref={zona} className="zona">
        <div className="escena">
          <Esfera avance={avance} anillos={anillos} grosor={grosor / 1000} velocidad={velocidad} metal={color.anillos} punto={color.punto}
            style={{ height: "100%", background: color.fondo, color: color.texto }}>
            <h1 style={{ fontSize: `min(${(128 / Math.max(6, texto.length)).toFixed(1)}vw, 13rem)` }}>{texto}</h1>
          </Esfera>
          <div className="controles">
            <label className="nombre">Escribe tu nombre
              <input value={nombre} maxLength={18} onChange={(e) => setNombre(e.target.value)} onFocus={(e) => e.target.select()} />
            </label>
            <label>Anillos <output>{anillos}</output>
              <input type="range" min={3} max={24} value={anillos} onChange={(e) => setAnillos(+e.target.value)} />
            </label>
            <label>Grosor <output>{grosor}</output>
              <input type="range" min={5} max={50} value={grosor} onChange={(e) => setGrosor(+e.target.value)} />
            </label>
            <label>Velocidad <output>{velocidad}</output>
              <input type="range" min={0} max={4} step={0.5} value={velocidad} onChange={(e) => setVelocidad(+e.target.value)} />
            </label>
            <div className="colores">
              {(Object.keys(COLORES) as Parte[]).map((p) => (
                <label key={p}>{p[0].toUpperCase() + p.slice(1)}
                  <input type="color" value={color[p]} onChange={(e) => setColor({ ...color, [p]: e.target.value })} />
                </label>
              ))}
            </div>
            <button type="button" className="copiar" onClick={copiar}>{copiado ? "Copiado" : "Copiar código"}</button>
          </div>
        </div>
      </div>
      <footer>
        <p>Los anillos se abren al bajar y el texto sigue siendo texto: se puede leer y buscar.</p>
        <p><a href="https://github.com/ZeroFuann-FS/esfera-3d">Código</a> <a href="https://zerofuann.vercel.app">Hecho por ZeroFuann</a></p>
      </footer>
    </main>
  );
}
