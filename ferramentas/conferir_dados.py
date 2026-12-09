#!/usr/bin/env python3
"""Preguntas Biblicas - apps 1.1: confere, campo a campo, que ui/dados/perguntas.js e igual aos 66 JSON
de dados/preguntas-es (id, question, options, correct, lesson, na mesma ordem) e que a referencia
e o texto de cada versiculo sao os mesmos do site (dados/site/todas.js, copia do site 1.1), inclusive a
resposta certa guardada la de forma codificada.
1.1: o texto de cada versiculo tambem e conferido com o VPL atualizado
(fontes/rv1909-actualizada/rv1909-ortografia-actualizada_vpl.txt, Reina-Valera 1909 com ortografia atualizada).
Uso (WSL, na raiz do repositorio):  python3 -B ferramentas/conferir_dados.py
Saida final: "RESULTADO: OK, iguais" ou "RESULTADO: FALHOU".
"""
import glob
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)  # raiz deste repositorio
ES = os.path.join(RAIZ, "dados", "preguntas-es")
SITE = os.path.join(RAIZ, "dados", "site")
JS = os.path.join(RAIZ, "ui", "dados", "perguntas.js")
VPL = os.path.join(RAIZ, "fontes", "rv1909-actualizada", "rv1909-ortografia-actualizada_vpl.txt")
PREFIXO = "window.QUIZ_DADOS = "
CAMPOS = ("id", "question", "options", "correct", "lesson")


def certo_do_site(q):
    """Mesma conta do quiz.js do site (indiceCerto)."""
    s = sum(ord(c) for c in q["id"])
    return "ABC"[(q["c"] - (s % 3) + 3) % 3]


def ler_vpl():
    """1.1: {(n do livro, cap, vers): texto} do VPL atualizado. Os 66 codigos do VPL vem na ordem dos livros."""
    rv, codigos = {}, []
    for l in open(VPL, encoding="utf-8"):
        m = re.match(r"^(\S+) (\d+):(\d+) ?(.*)$", l.rstrip("\r\n"))
        if not m:
            continue
        if m.group(1) not in codigos:
            codigos.append(m.group(1))
        if m.group(4).strip():
            rv[(len(codigos), int(m.group(2)), int(m.group(3)))] = m.group(4)
    return rv, len(codigos)


def texto_vpl(rv, num, verse):
    """Mesmo formato do site: um versiculo = o texto; intervalo 13:8-9 = "8 <texto> 9 <texto>"."""
    m = re.search(r"(\d+):(\d+)(?:-(\d+))?$", verse)
    if not m:
        return None
    cap, ini = int(m.group(1)), int(m.group(2))
    fim = int(m.group(3) or ini)
    if fim == ini:
        return rv.get((num, cap, ini))
    partes = []
    for v in range(ini, fim + 1):
        if (num, cap, v) not in rv:
            return None
        partes.append(f"{v} {rv[(num, cap, v)]}")
    return " ".join(partes)


def main():
    rv, n_livros_vpl = ler_vpl()
    linha = next(l for l in open(JS, encoding="utf-8").read().splitlines() if l.startswith(PREFIXO))
    app = json.loads(linha[len(PREFIXO):].rstrip(";"))
    meta = json.loads(re.search(r"QUIZ\.livros = (\[.*\]);", open(os.path.join(SITE, "livros.js"), encoding="utf-8").read()).group(1))
    todas = {}
    for l in open(os.path.join(SITE, "todas.js"), encoding="utf-8"):
        m = re.match(r"QUIZ\.p\[(\d+)\] = (\[.*\]);$", l.strip())
        if m:
            todas[int(m.group(1))] = {q["id"]: q for q in json.loads(m.group(2))}

    erros = []
    arquivos = sorted(glob.glob(os.path.join(ES, "[0-9][0-9]-*.json")))
    if len(arquivos) != 66 or len(app["livros"]) != 66:
        erros.append(f"livros: json={len(arquivos)} app={len(app['livros'])}")
    total_json = campos = 0
    for caminho, livro, m in zip(arquivos, app["livros"], meta):
        base = os.path.basename(caminho)
        if base[:6] != f"{livro['num']:02d}-{livro['sigla']}" or livro["nome"] != m["nome"] or livro["testamento"] != m["t"]:
            erros.append(f"livro: {base} x {livro['num']} {livro['sigla']} {livro['nome']}")
        originais = json.load(open(caminho, encoding="utf-8"))
        total_json += len(originais)
        if len(originais) != len(livro["perguntas"]):
            erros.append(f"{base}: {len(originais)} no JSON, {len(livro['perguntas'])} no app")
        for o, a in zip(originais, livro["perguntas"]):
            for k in CAMPOS:
                campos += 1
                if o[k] != a.get(k):
                    erros.append(f"{o['id']}: campo {k} diferente")
            extra = set(a) - set(CAMPOS) - {"verse", "text"}
            if extra:
                erros.append(f"{o['id']}: campos a mais {sorted(extra)}")
            s = todas.get(livro["num"], {}).get(o["id"])
            if not s:
                erros.append(f"{o['id']}: nao esta no site")
                continue
            campos += 3
            if a["verse"] != s["v"] or s["d"] != "Pista: lea " + s["v"]:
                erros.append(f"{o['id']}: referencia diferente do site")
            if a["text"] != s["t"]:
                erros.append(f"{o['id']}: texto do versiculo diferente do site")
            campos += 1
            if a["text"] != texto_vpl(rv, livro["num"], a["verse"]):
                erros.append(f"{o['id']}: texto do versiculo diferente do VPL atualizado")
            if certo_do_site(s) != o["correct"]:
                erros.append(f"{o['id']}: resposta certa diferente do site")
    total_app = sum(len(l["perguntas"]) for l in app["livros"])
    print(f"JSON: {len(arquivos)} livros, {total_json} perguntas")
    print(f"App:  {len(app['livros'])} livros, {total_app} perguntas (campo total = {app['total']}), {campos} campos conferidos")
    if n_livros_vpl != 66:
        erros.append(f"VPL com {n_livros_vpl} livros")
    if not (total_app == total_json == app["total"] == 1338):
        erros.append("totais diferentes de 1338")
    for e in erros[:30]:
        print("ERRO:", e)
    ok = not erros
    print("RESULTADO: OK, iguais" if ok else f"RESULTADO: FALHOU ({len(erros)} erros)")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
