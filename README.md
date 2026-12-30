# Esfera 3D

Anillos de metal que atraviesan tu nombre y se abren cuando bajas. La hice para la portada de [mi portafolio](https://zerofuann.vercel.app) y aquí está suelta, para que la uses en tu página.

**[Pruébala en vivo](https://esfera-3d.vercel.app)**

![El nombre ZeroFuann atravesado por anillos 3D que se abren y se cierran al bajar](img/esfera.gif)

**Hecha con** React, TypeScript y three.js.

## Úsala

1. Instala three.js: `npm install three` (con TypeScript, también `npm install -D @types/three`).
2. Copia [`src/Esfera.tsx`](src/Esfera.tsx) a tu proyecto. Es un solo archivo.
3. Ponle adentro lo que quieras que atraviese:

```tsx
<Esfera style={{ height: "100vh" }}>
  <h1>Tu nombre</h1>
</Esfera>
```

Necesita una altura, porque ocupa todo el espacio que le des.

### Que se abra al bajar

Pásale una ref con un número de 0 (cerrada) a 1 (abierta):

```tsx
const avance = useRef(0);

useEffect(() => {
  const medir = () => { avance.current = Math.min(1, scrollY / innerHeight); };
  addEventListener("scroll", medir, { passive: true });
  return () => removeEventListener("scroll", medir);
}, []);

<Esfera avance={avance} style={{ height: "100vh" }}>…</Esfera>
```

Es una ref y no un estado para que React no vuelva a dibujar todo en cada movimiento.

## Opciones

| Opción | Qué cambia | Normal |
|---|---|---|
| `anillos` | Cuántos anillos lleva | `11` |
| `grosor` | Qué tan gruesos son | `0.016` |
| `metal` | Color de los anillos | `#8b8b93` |
| `punto` | Color del punto que da vueltas | `#a78bfa` |
| `tamano` | 1 es el tamaño normal | `1` |
| `velocidad` | 0 la deja quieta | `1` |
| `avance` | Ref de 0 a 1 para abrirla | cerrada |

## Cómo funciona

El texto no es parte del 3D, es texto normal. El truco es que hay **dos lienzos**: uno detrás del texto con la mitad de atrás de los anillos, y otro enfrente con la mitad de adelante. Por eso parece que lo atraviesan, y el texto se puede seguir leyendo, seleccionando y buscando.

- Si no se ve en pantalla, deja de dibujar.
- En celular usa menos detalle.
- Si la persona pidió menos movimiento en su sistema, se queda quieta.
- Si el navegador no tiene WebGL, se queda solo tu texto.

## Prueba la demo en tu compu

```bash
npm install
npm run dev
```

## Licencia

MIT: úsala, cámbiala y publícala. Dirigida por mí, programada con herramientas de IA.
