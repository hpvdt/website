"""Copy the homepage navbar to the other static pages and set the active link."""
from pathlib import Path
import re
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[1]
navbar = re.compile(r'<nav class="site-header".*?</nav>', re.DOTALL)
current = ' aria-current="page"'
home = (root / "index.html").read_text(encoding="utf-8")
template = navbar.search(home).group().replace(current, "")

for page in root.glob("*.html"):
    text = page.read_text(encoding="utf-8")
    if page.name == "index.html" or not navbar.search(text):
        continue
    # Keep the full href, including any cache version, when marking the active page.
    links = [href for href in re.findall(r'href="([^"]+)"', template)
             if urlsplit(href).path == page.name]
    if len(links) != 1:
        raise ValueError(f"Expected one link to {page.name} in the homepage navbar")
    link = f'href="{links[0]}"'
    updated = navbar.sub(lambda _: template.replace(link, link + current), text)
    if text != updated:
        page.write_bytes(updated.encode("utf-8"))
        print(f"Updated {page.name}")
