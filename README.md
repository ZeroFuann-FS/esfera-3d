# Esfera 3D

Anillos de metal que atraviesan tu nombre y se abren cuando bajas. La hice para la portada de mi portafolio, me gustó mucho cómo quedó y la saqué aparte para que cualquiera la pueda usar en su página.

![El nombre ZeroFuann atravesado por anillos 3D que se abren y se cierran al bajar](img/esfera.gif)

<p><a href="https://esfera-3d.vercel.app"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/demo-dark.svg"><img src="img/botones/demo-light.svg" alt="Pruébala con tu nombre: Escoge los colores y copia el código" width="50%"></picture></a><a href="src/Esfera.tsx"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/archivo-dark.svg"><img src="img/botones/archivo-light.svg" alt="Esfera.tsx: El único archivo que necesitas" width="50%"></picture></a></p>

**Hecha con** React, TypeScript y three.js.

## Cómo funciona

El nombre no está dentro del 3D, es texto normal de la página. Lo que pasa es que la esfera se dibuja en dos mitades, y tu texto queda en medio:

![Media esfera atrás, el texto en medio y la otra media enfrente. Juntas parecen una sola esfera que atraviesa el texto](img/capas.png)

Lo hice así para que el texto se siga pudiendo leer, seleccionar y encontrar en Google. Si estuviera dibujado en 3D sería como una imagen.

## Ponla en tu página

Necesitas un proyecto con React. Son tres pasos:

**1.** Instala three.js, que es lo que dibuja el 3D:

```bash
npm install three
npm install -D @types/three   # solo si usas TypeScript
```

**2.** Copia el archivo `src/Esfera.tsx` a tu proyecto. Es el único que necesitas.

**3.** Ponle adentro lo que quieres que atraviese:

```tsx
import Esfera from "./Esfera";

<Esfera style={{ height: "100vh" }}>
  <h1>Tu nombre</h1>
</Esfera>
```

La altura sí es obligatoria, porque la esfera ocupa el espacio que le des. Adentro puede ir un título, un logo o lo que quieras.

## Que se abra al bajar

La esfera se abre con un número: `0` es cerrada y `1` es abierta. Aquí ese número sale de cuánto llevas bajado:

```tsx
const avance = useRef(0);

useEffect(() => {
  const medir = () => { avance.current = Math.min(1, scrollY / innerHeight); };
  addEventListener("scroll", medir, { passive: true });
  return () => removeEventListener("scroll", medir);
}, []);

return (
  <Esfera avance={avance} style={{ height: "100vh" }}>
    <h1>Tu nombre</h1>
  </Esfera>
);
```

Uso `useRef` y no `useState` porque con un estado React volvería a dibujar todo cada vez que mueves la página, y se sentiría trabado.

## Cámbiala a tu gusto

![Cuatro versiones: con 5 anillos gruesos, con 24 delgados, dorada y abierta](img/opciones.png)

| Opción | Qué cambia | Si no la pones |
|---|---|---|
| `anillos` | Cuántos anillos lleva | `11` |
| `grosor` | Qué tan gruesos son | `0.016` |
| `metal` | El color de los anillos | `#8b8b93` |
| `punto` | El color del punto que da vueltas | `#a78bfa` |
| `tamano` | `0.5` es la mitad y `2` el doble | `1` |
| `velocidad` | Con `0` se queda quieta | `1` |
| `avance` | Qué tan abierta está, de 0 a 1 | cerrada |

El color del texto y el del fondo van en `style`, como en cualquier etiqueta:

```tsx
<Esfera metal="#d9a441" punto="#ff3355" style={{ height: "100vh", background: "#f2ede4", color: "#1a1a1a" }}>
  <h1>Tu nombre</h1>
</Esfera>
```

No tienes que adivinar los códigos: en la demo escoges los colores que quieras, lo ves al momento y con **Copiar código** te llevas todo ya puesto.

## Lo que ya trae resuelto

| Situación | Qué hace |
|---|---|
| No se ve en pantalla | Deja de dibujar, para no gastar batería |
| Se abre en un celular | Usa menos detalle, para que no se trabe |
| Alguien pidió menos movimiento en su sistema | Se queda quieta |
| El navegador no puede con el 3D | Se ve solo tu texto |

## Prueba la demo en tu compu

```bash
git clone https://github.com/ZeroFuann-FS/esfera-3d
cd esfera-3d
npm install
npm run dev
```

## Licencia

MIT: úsala, cámbiala y publícala. Si la pones en tu página, me encantaría verla.

Dirigida por mí, programada con herramientas de IA.

<p><a href="https://zerofuann.vercel.app"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/portafolio-dark.svg"><img src="img/botones/portafolio-light.svg" alt="Mi portafolio: Aquí la uso yo" width="50%"></picture></a><a href="https://www.instagram.com/zerofuann.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/instagram-dark.svg"><img src="img/botones/instagram-light.svg" alt="Instagram: @zerofuann.dev" width="50%"></picture></a></p>
