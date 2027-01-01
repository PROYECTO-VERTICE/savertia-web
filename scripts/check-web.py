"""Comprobaciones estáticas de la web. Sin dependencias ni red."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import sys
import xml.etree.ElementTree as ET


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.forms = []
        self.fields = set()
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if values.get("id"):
            self.ids.add(values["id"])
        for attr in ("href", "src", "action", "poster"):
            if values.get(attr):
                self.links.append(values[attr])
        if tag == "form":
            self.forms.append(values)
        if tag in {"input", "select", "textarea"} and values.get("name"):
            self.fields.add(values["name"])


def check(root):
    root = root.resolve()
    errors = []
    pages = {}
    for path in sorted(root.glob("*.html")):
        page = Page()
        page.feed(path.read_text(encoding="utf-8"))
        pages[path.resolve()] = page
    for path, page in pages.items():
        for raw in page.links:
            link = urlsplit(raw)
            if link.scheme and link.scheme not in {"https", "http"}:
                continue
            if link.netloc and link.netloc not in {"www.savertia.com", "savertia.com"}:
                continue
            if not link.path:
                target = path if not link.netloc else root / "index.html"
            elif link.path.startswith("/") or link.netloc:
                target = root / unquote(link.path).lstrip("/")
            else:
                target = path.parent / unquote(link.path)
            target = target.resolve()
            if target.is_dir():
                target = target / "index.html"
            elif not target.exists() and not target.suffix and target.with_suffix(".html").is_file():
                target = target.with_suffix(".html")
            if root not in target.parents or not target.is_file():
                errors.append(f"{path.name}: enlace local no encontrado: {raw}")
            elif link.fragment and target in pages and unquote(link.fragment) not in pages[target].ids:
                errors.append(f"{path.name}: ancla no encontrada: {raw}")
    for file, name, fields in [
        ("index.html", "contacto", {"form-name"}),
        ("diagnostico.html", "diagnostico", {"form-name", "origen", "link_token", "via"}),
    ]:
        page = pages.get(root / file)
        if not page or not any(f.get("name") == name and f.get("method", "").upper() == "POST" and f.get("data-netlify") == "true" for f in page.forms):
            errors.append(f"{file}: formulario Netlify {name} no encontrado")
        elif not fields.issubset(page.fields):
            errors.append(f"{file}: faltan campos requeridos {fields-page.fields}")
    pdf = root / "catalogo-520-intervenciones.pdf"
    if not pdf.exists() or pdf.open("rb").read(5) != b"%PDF-":
        errors.append("El catálogo público no es un PDF válido")
    if not any("catalogo-520-intervenciones.pdf" in x for x in pages.get(root / "index.html", Page()).links):
        errors.append("No se encuentra el enlace al catálogo en portada")
    sitemap = ET.parse(root / "sitemap.xml")
    for item in sitemap.iter():
        if item.tag.endswith("}loc") and item.text:
            local = root / unquote(urlsplit(item.text).path).lstrip("/")
            if local.is_dir():
                local = local / "index.html"
            elif not local.exists() and not local.suffix and local.with_suffix(".html").is_file():
                local = local.with_suffix(".html")
            if not local.is_file():
                errors.append(f"Sitemap: no existe {item.text}")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"OK: {len(pages)} páginas, enlaces internos, formularios, catálogo y sitemap.")


if __name__ == "__main__":
    check(Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1])
