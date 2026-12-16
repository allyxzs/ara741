#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (960x540): scanner corporal
de raio-X de aeroporto; o GIF desce a linha de varredura e acende os
pontos de alerta sobre a silhueta."""
from PIL import Image, ImageDraw, ImageFont
import math
import os

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
W, H = 960, 540


def fonte(tam, negrito=False):
    nome = ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
            else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    return ImageFont.truetype(nome, tam) if os.path.exists(nome) else ImageFont.load_default()


# (severidade, regra, linha) — recorte da demo
ALERTAS = [("critica", "sql-concatenado", 3), ("critica", "comando-shell", 10),
           ("critica", "eval", 13), ("alta", "segredo-no-codigo", 1),
           ("alta", "innerhtml", 7), ("alta", "tls-sem-verificar", 17),
           ("media", "crypto-fraco", 16), ("media", "cors-aberto", 18)]
CORES = {"critica": (214, 69, 65), "alta": (224, 123, 36),
         "media": (224, 161, 0), "baixa": (63, 174, 90)}


def silhueta(d, cx, topo):
    cor = (55, 200, 232)
    pele = (18, 58, 73)
    # pernas
    d.polygon([(cx - 30, topo + 250), (cx - 4, topo + 250), (cx - 8, topo + 428),
               (cx - 34, topo + 428)], fill=pele, outline=cor, width=3)
    d.polygon([(cx + 4, topo + 250), (cx + 30, topo + 250), (cx + 34, topo + 428),
               (cx + 8, topo + 428)], fill=pele, outline=cor, width=3)
    # braços levemente afastados
    d.polygon([(cx - 44, topo + 96), (cx - 26, topo + 88), (cx - 38, topo + 238),
               (cx - 56, topo + 230)], fill=pele, outline=cor, width=3)
    d.polygon([(cx + 26, topo + 88), (cx + 44, topo + 96), (cx + 56, topo + 230),
               (cx + 38, topo + 238)], fill=pele, outline=cor, width=3)
    # tronco
    d.polygon([(cx - 40, topo + 84), (cx + 40, topo + 84), (cx + 34, topo + 262),
               (cx - 34, topo + 262)], fill=pele, outline=cor, width=3)
    # pescoço e cabeça
    d.rectangle([cx - 10, topo + 62, cx + 10, topo + 88], fill=pele, outline=cor, width=2)
    d.ellipse([cx - 32, topo, cx + 32, topo + 70], fill=pele, outline=cor, width=3)
    # costelas / órgãos em raio-X
    for dy in (118, 150, 182):
        d.arc([cx - 32, topo + dy - 20, cx + 32, topo + dy + 20], 15, 165,
              fill=(110, 200, 225), width=2)
    d.ellipse([cx - 12, topo + 128, cx + 14, topo + 168], outline=(150, 220, 240), width=2)
    d.line([cx, topo + 84, cx, topo + 262], fill=(80, 160, 190), width=2)


def cena(quadro=99):
    img = Image.new("RGB", (W, H), (7, 20, 27))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 60], fill=(11, 30, 38))
    d.line([0, 60, W, 60], fill=(20, 88, 107), width=3)
    d.text((28, 30), "ARA 741 · Auditor de Segurança", font=fonte(24, True),
           fill=(217, 242, 247), anchor="lm")
    d.text((W - 28, 30), "nota 0/100 · não liberar", font=fonte(18, True),
           fill=(127, 231, 255), anchor="rm")
    # cabine do scanner
    d.rounded_rectangle([60, 84, 420, 516], 16, fill=(11, 30, 38), outline=(29, 106, 130), width=3)
    for x in (60, 406):
        for y in range(84, 516, 36):
            d.rectangle([x, y, x + 14, y + 18], fill=(29, 106, 130))
    silhueta(d, 240, 104)
    # linha de varredura desce com o quadro
    frac = min(quadro, 10) / 10
    y_scan = 100 + frac * 400
    d.line([78, y_scan, 402, y_scan], fill=(127, 231, 255), width=4)
    d.line([78, y_scan + 7, 402, y_scan + 7], fill=(55, 140, 170), width=2)
    # pontos de alerta acendem quando a varredura passa
    for i, (sev, regra, linha) in enumerate(ALERTAS):
        py = 120 + (linha / 18) * 380
        px = 240 + ((i % 3) - 1) * 34
        if y_scan >= py - 6 or quadro >= 99:
            r = 10 + (2 if quadro < 99 and (quadro + i) % 2 else 0)
            d.ellipse([px - r, py - r, px + r, py + r], fill=CORES[sev], outline=(255, 255, 255), width=2)
    # relatório à direita
    y = 96
    for sev, regra, linha in ALERTAS:
        d.rounded_rectangle([452, y, 932, y + 42], 6, fill=(11, 30, 38))
        d.rectangle([452, y, 458, y + 42], fill=CORES[sev])
        d.text((472, y + 21), f"[{sev}] linha {linha} · {regra}", font=fonte(16, True),
               fill=(217, 242, 247), anchor="lm")
        y += 50
    d.text((452, y + 8), "segredos mascarados · 14 regras · CWE em cada achado",
           font=fonte(14), fill=(143, 195, 207), anchor="lm")
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(99).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(q) for q in range(12)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=200, loop=0)
    print("print.png e demo.gif gerados")


if __name__ == "__main__":
    main()
