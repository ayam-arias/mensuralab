#!/usr/bin/env python3
"""Genera las seis versiones desde nucleo/. Uso: python3 nucleo/build.py"""
import re, base64, pathlib, shutil
N = pathlib.Path(__file__).resolve().parent
R = N.parent
BASE = "https://ayam-arias.github.io/mensuralab/"
OBASE = "https://ayam-arias.github.io/obralab/"
ORAIZ = R.parent / "obralab"   # repositorio propio de ObraLab, clonado al lado de este
read = lambda p: (N / p).read_text(encoding="utf-8")

def logo_cert():
    # logo GeoIAN para el certificado
    import json
    return "window.GX_CFG.logo=" + json.dumps(read("geoian-logo-dark.svg")).replace("</", "<\\/") + ";\n"

def sub(s, old, new, count=0):
    """Reemplazo que falla si el texto ya no existe, para no publicar a medias."""
    assert old in s, "No se encontró: " + old[:70]
    return s.replace(old, new) if not count else s.replace(old, new, count)

INST = {
  "santotomas": dict(nom="Santo Tomás", largo="Instituto Profesional Santo Tomás", p="#00573f", d="#003d2c", s="#e6f0ec", a="#f2a900", at="#201700",
                     carrera="Ingeniería en Geomensura", sede=", sede Online"),
  "aiep": dict(nom="AIEP", largo="Instituto Profesional AIEP", p="#102A8A", d="#182844", s="#EEF3FC", a="#AA0000", at="#ffffff",
               carrera="Técnico de Nivel Superior en Topografía", sede=""),
  "iplacex": dict(nom="IPLACEX", largo="Instituto Profesional IPLACEX", p="#15157a", d="#0d0d52", s="#eef0ff", a="#f5b800", at="#201700",
                  carrera="Área de Geomensura y Construcción", sede=""),
}
OBRA_CARRERA = "Técnico en Construcción · Ingeniería en Construcción · Construcción Civil"
VERS = [("MensuraLab","santotomas",""),("MensuraLab","aiep","aiep/"),("MensuraLab","iplacex","iplacex/"),
        ("ObraLab","iplacex",""),("ObraLab","santotomas","santotomas/"),("ObraLab","aiep","aiep/")]

def url(p, r): return (OBASE if p == "ObraLab" else BASE) + r

def eco(prod, actual):
    a = " ".join(f'<a href="{url(p,r)}">{p} · {INST[i]["nom"]}</a>' for p,i,r in VERS if (p, r) != (prod, actual))
    return (f'<div class="gx-eco">Ecosistema GeoIAN: {a} <a href="https://ayam-arias.github.io/fotogrametria-aerocursos/">Curso de fotogrametría con drones</a> '
            '<a href="https://ayam-arias.github.io/">Portafolio</a></div>')

def estilo(i):
    extra = f".btn.am{{background:{i['a']}!important}}.hd .by b{{color:#fff}}" if i["a"] == "#AA0000" else ""
    return f"<style>:root{{--gx-ac:{i['a']}}}\n{read('comun.css')}.btn.am,.mod .n{{color:{i['at']}}}{extra}</style>"

ST_LOGO = re.search(r'<img src="(data:image/png;base64,[^"]+)" alt="Santo Tomás">', read("src/mensuralab.html")).group(1)
def data_uri(p):
    mime = "image/png" if p.suffix == ".png" else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()
IPX_LOGO = data_uri(N / "src/obralab/img/logo_white.png")
def logo(k):
    if k == "santotomas": return f'<img src="{ST_LOGO}" alt="Santo Tomás">'
    if k == "iplacex": return f'<img src="{IPX_LOGO}" alt="IPLACEX">'
    propio = N / "src" / "logo-aiep.png"   # dejar aquí el logo oficial y volver a generar
    return f'<img src="{data_uri(propio)}" alt="AIEP">' if propio.exists() else '<span class="gx-marca">AIEP</span>'

def mensuralab(k, ruta):
    i = INST[k]; s = read("src/mensuralab.html"); arriba = "../" * ruta.count("/")
    if k != "santotomas":
        head_logo = re.search(r'<img src="data:image/png;base64,[^"]+" alt="Santo Tomás">', s).group(0)
        s = sub(s, head_logo, logo(k), 1)
        s = re.sub(r'<img class="about-logo" src="[^"]+" alt="Santo Tomás">', "", s)
        s = sub(s, "<title>MensuraLab · Santo Tomás</title>", f"<title>MensuraLab · {i['nom']}</title>")
        s = sub(s, "Laboratorio virtual de topografía y geodesia · Ingeniería en Geomensura", f"Laboratorio virtual de topografía y geodesia · {i['carrera']}")
        s = sub(s, "para la carrera de Ingeniería en Geomensura del Instituto Profesional Santo Tomás, sede Online.", f"para {i['carrera']}, {i['largo']}.")
        s = sub(s, "<b>Desarrollo:</b> Ian Arias Carrasco, docente de Ingeniería en Geomensura.", f"<b>Desarrollo:</b> Ian Arias Carrasco, docente de {i['nom']}.")
        s = sub(s, "dos aplicaciones académicas previas de la carrera:", "dos aplicaciones académicas previas de Ingeniería en Geomensura del IP Santo Tomás:")
        s = sub(s, "MensuraLab · Instituto Profesional Santo Tomás · Ingeniería en Geomensura · Uso académico", f"MensuraLab · {i['largo']} · {i['carrera']} · Uso académico")
        claro, oscuro = {"aiep": ("#0065DC","#0d1430"), "iplacex": ("#2a2ad0","#08083a")}[k]
        def tono(m):
            g = m.group(0)
            for old in ("#00795a","#12a67c","#0a8a66","#0a9a72"): g = g.replace(old, claro)
            for old in ("#00261b","#07130f","#0d2a20"): g = g.replace(old, oscuro)
            for old in ("#e4eef2","#f4f7f5","#f7faf8","#eaf3ef","#dfeee8","#e3f1ec"): g = g.replace(old, i["s"])
            if k == "aiep": g = g.replace("#ffc53d", i["a"])
            return g
        s = re.sub(r"(?:linear|radial)-gradient\([^;}]*", tono, s)
        for old,new in (("#00573f",i["p"]),("#003d2c",i["d"]),("#e6f0ec",i["s"]),("#f2a900",i["a"])): s = s.replace(old,new)
    # fotos y logos de equipos: una sola copia en /assets para todas las versiones
    s = sub(s, "`assets/logos/${", f"`{arriba}assets/logos/${{"); s = sub(s, "`assets/equipos/${", f"`{arriba}assets/equipos/${{")
    # módulo compartido de dron
    s = sub(s, '<button data-t="gnss">GNSS</button>', '<button data-t="foto">Fotogrametría</button>\n    <button data-t="gnss">GNSS</button>')
    s = sub(s, '<section id="gnss">', '<section id="foto"><div id="gx-dron"></div></section>\n<section id="gnss">')
    s = sub(s, "  uni: '<path", "  foto: '<rect x=\"3\" y=\"6\" width=\"18\" height=\"14\" rx=\"2\"/><circle cx=\"12\" cy=\"13\" r=\"4\"/><path d=\"M8 6l2-3h4l2 3\"/>',\n  uni: '<path")
    s = sub(s, '  gnss: ["GNSS', '  foto: ["Fotogrametría con dron", "GSD, plan de vuelo y control de calidad con puntos de chequeo.", "#2b6f3e"],\n  gnss: ["GNSS')
    s = sub(s, '<button data-t="gnss">GNSS</button>', "".join(f'<button data-t="{t}">{nom}</button>\n    ' for t,nom,_ in TERRENO) + '<button data-t="gnss">GNSS</button>')
    s = sub(s, '<section id="gnss">', "".join(f'<section id="{t}"><div id="gx-{t}"></div></section>\n' for t,_,_ in TERRENO) + '<section id="gnss">')
    s = sub(s, "  uni: '<path", "".join(f"  {t}: '{ICONOS[t]}',\n" for t,_,_ in TERRENO) + "  uni: '<path")
    s = sub(s, '  gnss: ["GNSS', "".join(f'  {t}: ["{tit}", "{d}", "{ICOLOR[t]}"],\n' for t,(tit,d) in TITULOS.items()) + '  gnss: ["GNSS')
    # aula: plan de estudio y teoría de errores
    s = sub(s, '<button data-t="mira">', '<button data-t="plan">Plan de estudio</button>\n    <button data-t="err">Errores</button>\n    <button data-t="mira">')
    s = sub(s, '<section id="foto">', '<section id="plan"><div id="gx-plan"></div></section>\n<section id="err"><div id="gx-err"></div></section>\n<section id="foto">')
    s = sub(s, "  uni: '<path", "".join(f"  {t}: '{ICONOS[t]}',\n" for t in ("plan","err")) + "  uni: '<path")
    s = sub(s, '  gnss: ["GNSS', '  plan: ["Plan de estudio", "Su cuenta, sus fases y sus evaluaciones.", "#1f5c8b"],\n  err: ["Teoría de errores", "Mida, repita y estime la precisión.", "#7b3f7d"],\n  gnss: ["GNSS')
    s = sub(s, "<footer>", eco("MensuraLab", ruta) + "\n<footer>")
    s = sub(s, '<h3>Referencias</h3>', '<h3>Referencias</h3>\n    <p class="ref">American Association of State Highway and Transportation Officials. (2018). <i>A policy on geometric design of highways and streets</i> (7.ª ed.). AASHTO.</p>\n    <p class="ref">Dirección de Vialidad. (s. f.). <i>Manual de carreteras</i> (Vol. 3). Ministerio de Obras Públicas de Chile.</p>')
    i_body = s.rindex("</body>")
    js = f"<script>window.GX_CFG={{lab:'mensuralab',inst:'{i['nom']}'}}</script>\n<script>\n{read('comun.js')}\n{read('dron.js')}\n{read('terreno.js')}\n{logo_cert()}{read('aula.js')}\n</script>\n"
    s = s[:i_body] + js + s[i_body:]
    h = s.index("</head>"); return s[:h] + estilo(i) + s[h:]

TERRENO = [("vis","Visita a obra","Terreno contra planos, punto por punto."),("muro","Muro","Eje, verticalidad y cota de un muro de contención."),
           ("curv","Curvas","Replanteo horizontal, vertical y peralte.")]
TITULOS = {t: (tit, d) for (t,_,d), tit in zip(TERRENO, ("Visita técnica a obra", "Control de muro de contención", "Curvas de caminos y peralte"))}
ICONOS = {"vis": '<path d="M5 4h14v17H5z"/><path d="M9 4V2h6v2M8 12l3 3 5-6"/>', "muro": '<path d="M4 6h16v14H4zM4 11h16M4 16h16M10 6v5M14 11v5M10 16v4"/>', "curv": '<path d="M4 21C4 11 11 4 21 4"/><path d="M10 21c0-6 5-11 11-11"/>'}
ICONOS.update({"plan": '<path d="M4 5h16v15H4z"/><path d="M8 3v4M16 3v4M4 10h16M8 15l3 3 5-5"/>', "err": '<path d="M3 19h18"/><path d="M4 19c4 0 4-13 8-13s4 13 8 13"/>'})
ICOLOR = {"vis": "#7a5c1e", "muro": "#8a4b2f", "curv": "#35618e"}
SUELOS = [("hum","Humedad","Ensayo de humedad y grado de compactación."),("gran","Granulometría","Tamizado y curva granulométrica.")]
NUEVOS = [*SUELOS,("cub","Cubicación","Hormigón y movimiento de tierras desde cotas."),("fie","Enfierradura","Peso teórico de las barras de acero."),
          ("tra","Trazado","Escuadra con el método 3-4-5."),("pro","Programación","Ruta crítica y carta Gantt."),
          *TERRENO,
          ("dron","Dron","Fotogrametría: plan de vuelo y control de calidad.")]

def obralab(k, ruta):
    i = INST[k]; s = read("src/obralab/index.html"); js = read("src/obralab/app.js"); css = read("src/obralab/style.css")
    s = sub(s, '<img src="img/logo_white.png" alt="IPLACEX">', logo(k))
    s = sub(s, "<title>ObraLab · Topografía para la Construcción · IPLACEX</title>", f"<title>ObraLab · Construcción · {i['nom']}</title>")
    s = sub(s, "<h1>ObraLab · Topografía para la Construcción</h1>", "<h1>ObraLab · Laboratorio virtual de Construcción</h1>")
    s = s.replace("Ian Franco Arias Carrasco", "Ian Arias Carrasco")
    curso = "Taller de Topografía Aplicada TPA0523 · " if k == "iplacex" else ""
    s = re.sub(r"<p>Taller de Topografía Aplicada TPA0523 · [^<]*</p>", f"<p>{curso}{OBRA_CARRERA}</p>", s)
    s = sub(s, '<button data-t="reto">8 · Desafío</button>', "".join(f'<button data-t="{t}">{8+x} · {nom}</button>' for x,(t,nom,_) in enumerate(NUEVOS)) + f'\n    <button data-t="reto">{8+len(NUEVOS)} · Desafío</button>')
    s = sub(s, '<button data-t="mira">', '<button data-t="plan">Plan de estudio</button>\n    <button data-t="mira">') if '<button data-t="mira">' in s else s
    secs = '<section id="s-plan"><div id="gx-plan"></div></section>\n' + "".join(f'<section id="s-{t}"><div id="gx-{t}"></div></section>\n' for t,_,_ in NUEVOS)
    s = sub(s, '<section id="s-reto">', secs + '<section id="s-reto">')
    s = sub(s, "<li>Pon a prueba lo aprendido (módulo 8).</li>", f"<li>Ensaya suelos, cubica, traza, programa y controla la obra, y planifica un vuelo con dron (módulos 8 a {7+len(NUEVOS)}).</li>\n        <li>Pon a prueba lo aprendido (módulo {8+len(NUEVOS)}) y sigue tu plan de estudio.</li>")
    refs = ('<div class="card" style="max-width:1200px;margin:0 auto 14px"><h3>Referencias</h3><p class="sub">Ghilani, C. D., y Wolf, P. R. (2015). <i>Elementary surveying: An introduction to geomatics</i> (14.ª ed.). Pearson.</p>'
            '<p class="sub">American Association of State Highway and Transportation Officials. (2018). <i>A policy on geometric design of highways and streets</i> (7.ª ed.). AASHTO.</p>'
            '<p class="sub">Dirección de Vialidad. (s. f.). <i>Manual de carreteras</i> (Vol. 3). Ministerio de Obras Públicas de Chile.</p>'
            '<p class="sub">Project Management Institute. (2021). <i>A guide to the project management body of knowledge (PMBOK guide)</i> (7.ª ed.). Project Management Institute.</p></div>')
    s = re.sub(r"<footer>.*?</footer>", lambda m: refs + eco("ObraLab", ruta) + f"\n<footer>ObraLab · {i['largo']} · Aplicación didáctica creada por el docente <b>Ian Arias Carrasco</b> · Uso académico.<br>Fotografías de equipos con fines ilustrativos (Topcon, Sokkia, Leica Geosystems, CHCNAV, Emlid, South). Mira virtual adaptada de MensuraLab.</footer>", s, flags=re.S)
    mods = "".join(f" ['{t}','{8+x}','{nom}','{d}'],\n" for x,(t,nom,d) in enumerate(NUEVOS))
    mods0 = " ['plan','★','Plan de estudio','Tu cuenta, tus fases y tus evaluaciones.'],\n"
    js = sub(js, " ['mira','1',", mods0 + " ['mira','1',")
    js = sub(js, " ['reto','8','Desafío'", mods + f" ['reto','{8+len(NUEVOS)}','Desafío'")
    if k != "iplacex":
        for old,new in (("#0000fc",i["p"]),("#15157a",i["d"]),("#1f1fb0",i["p"]),("#f5b800",i["a"]),("#eef0ff",i["s"])):
            css = css.replace(old,new); js = js.replace(old,new); s = s.replace(old,new)
    for p in (N / "src/obralab/img").glob("*"):
        u = data_uri(p); s = s.replace(f"img/{p.name}", u); js = js.replace(f"img/{p.name}", u)
    s = sub(s, '<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>\n{estilo(i)}")
    return sub(s, '<script src="app.js"></script>', f"<script>\n{js}\n</script>\n<script>window.GX_CFG={{lab:'obralab',inst:'{i['nom']}'}}</script>\n<script>\n{read('comun.js')}\n{read('dron.js')}\n{read('obra.js')}\n{read('terreno.js')}\n{logo_cert()}{read('aula.js')}\n</script>")

for prod, k, ruta in VERS:
    d = (ORAIZ if prod == "ObraLab" else R) / ruta; d.mkdir(parents=True, exist_ok=True)
    html = (mensuralab if prod == "MensuraLab" else obralab)(k, ruta)
    (d / "index.html").write_text(html, encoding="utf-8")
    print(f"{prod:11} {k:11} {ruta or './':22} {len(html)//1024} KB")
