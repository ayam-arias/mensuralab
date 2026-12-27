# MensuraLab

Laboratorio virtual de instrumental topográfico y GNSS para estudiantes de geomensura y topografía. Funciona en el navegador, sin instalar nada.

**Abrir:** https://ayam-arias.github.io/mensuralab/

## Ecosistema: dos repositorios, seis versiones

| Laboratorio | Santo Tomás | AIEP | IPLACEX |
|---|---|---|---|
| **MensuraLab** (geomensura) | [abrir](https://ayam-arias.github.io/mensuralab/) | [abrir](https://ayam-arias.github.io/mensuralab/aiep/) | [abrir](https://ayam-arias.github.io/mensuralab/iplacex/) |
| **ObraLab** (construcción) | [abrir](https://ayam-arias.github.io/obralab/santotomas/) | [abrir](https://ayam-arias.github.io/obralab/aiep/) | [abrir](https://ayam-arias.github.io/obralab/) |

Las seis versiones se generan desde `nucleo/`. **No edite los `index.html` publicados**: se sobrescriben. Cambie el núcleo y ejecute:

```bash
python3 nucleo/build.py
```

ObraLab se publica en el repositorio [obralab](https://github.com/ayam-arias/obralab), que debe estar clonado al lado de este.

| Archivo | Qué controla | A quién afecta |
|---|---|---|
| `nucleo/build.py` | Colores, nombres y carreras de cada institución | Las seis |
| `nucleo/dron.js` | Fotogrametría con dron | Las seis |
| `nucleo/comun.js`, `comun.css` | Funciones y estilo compartidos | Las seis |
| `nucleo/terreno.js` | Visita a obra, muro y curvas | Las seis |
| `nucleo/obra.js` | Cubicación, enfierradura, trazado y programación | Las tres ObraLab |
| `nucleo/src/mensuralab.html` | Base de MensuraLab | Las tres MensuraLab |
| `nucleo/src/obralab/` | Base de ObraLab | Las tres ObraLab |

El módulo de dron se apoya en el [curso de fotogrametría con drones](https://ayam-arias.github.io/fotogrametria-aerocursos/).

## Uso de IA

Parte del código y de los textos se desarrolló con asistencia de Claude (Anthropic). El autor es responsable del contenido.

## Módulos

| Módulo | Qué se practica |
|---|---|
| Nivel y mira | Lectura de mira, hilo medio, estadimetría y nivelación, con ejercicios corregidos |
| Helmert 2D | Transformación de semejanza con ajuste por mínimos cuadrados |
| Coordenadas EPSG | Conversión entre sistemas de referencia usados en Chile |
| Poligonal | Cálculo de poligonales |
| Replanteo | Replanteo de puntos |
| Vuelo RPAS | Traslape longitudinal y lateral |
| Fotogrametría | GSD, plan de vuelo y RMSE con puntos de chequeo |
| Visita a obra | Terreno contra planos, con tolerancia definida por el usuario |
| Muro de contención | Eje, verticalidad y cota |
| Curvas | Horizontal, vertical y peralte |
| GNSS | Constelaciones y posicionamiento |
| Equipos | Catálogo de instrumental |
| Unidades | Conversión de unidades |

## Uso

Abra el enlace o descargue el repositorio y ejecute `python -m http.server` en la carpeta.

## Créditos

Las fotografías y los logos de equipos pertenecen a sus fabricantes y se muestran con fines docentes.

**Autor:** Ian Arias Carrasco · [GitHub](https://github.com/ayam-arias) · [LinkedIn](https://www.linkedin.com/in/ian-arias/)

## Cómo citar

Arias-Carrasco, I. (2026). *MensuraLab: laboratorio virtual de instrumental topográfico y GNSS* [Software]. GitHub. https://github.com/ayam-arias/mensuralab

GitHub también entrega la cita en APA y BibTeX con el botón "Cite this repository".

## Plan de estudio y cuentas (27-12-2026)

Cada versión tiene un plan de estudio por fases, evaluaciones de 5 preguntas con datos al azar (se aprueba con 80 %) y avance guardado. La cuenta pide nombre, correo, clave y asignatura; se puede borrar desde la misma página. Las claves se guardan cifradas (bcrypt) en Supabase, con el esquema `sql/aula.sql` del repositorio mensuralab. No hay recuperación de clave por correo. Las preguntas se generan y se corrigen en el servidor, y rendirlas requiere cuenta. Son práctica formativa, no calificación oficial. Al aprobar todo el plan se descarga un certificado GeoIAN en PDF con enlaces de contacto al docente, que vale por décimas según lo que se acuerde para cada asignatura. Fotografías de laboratorio: USGS, dominio público (crédito en cada imagen).

El plan completo entrega un certificado de "Logro académico" en PDF con código de verificación (se comprueba en la misma página). Es un reconocimiento del docente, no un certificado oficial de la institución.
