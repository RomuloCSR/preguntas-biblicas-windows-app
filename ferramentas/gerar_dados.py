#!/usr/bin/env python3
"""Preguntas Biblicas - apps 1.1: gera ui/dados/perguntas.js.

Fontes (deste repositorio, so leitura; copiadas do site 1.1, branch rv1909-actualizada):
  dados/preguntas-es/NN-XXX.json          as 1.338 perguntas em espanhol (id, question, options, correct, lesson)
  dados/site/livros.js                    nomes dos livros em espanhol (mesmos do site /preguntas-biblicas/)
  dados/site/todas.js                     referencia e texto do versiculo (Reina-Valera 1909, ortografia atualizada,
                                          dominio publico), como no site; conferido com fontes/rv1909-actualizada/
Campos internos do JSON ("note", "ref") nao vao para o app; "ref" ja esta dentro de "verse" (copiado do site).
Uso (WSL, na raiz do repositorio):  python3 -B ferramentas/gerar_dados.py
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
SAIDA = os.path.join(RAIZ, "ui", "dados", "perguntas.js")
PREFIXO = "window.QUIZ_DADOS = "
CAMPOS = ("id", "question", "options", "correct", "lesson")


def ler_site():
    meta = json.loads(re.search(r"QUIZ\.livros = (\[.*\]);", open(os.path.join(SITE, "livros.js"), encoding="utf-8").read()).group(1))
    todas = {}
    for linha in open(os.path.join(SITE, "todas.js"), encoding="utf-8"):
        m = re.match(r"QUIZ\.p\[(\d+)\] = (\[.*\]);$", linha.strip())
        if m:
            todas[int(m.group(1))] = json.loads(m.group(2))
    return meta, todas


def main():
    meta, todas = ler_site()
    arquivos = sorted(glob.glob(os.path.join(ES, "[0-9][0-9]-*.json")))
    if len(arquivos) != 66 or len(meta) != 66:
        sys.exit(f"esperava 66 livros: json={len(arquivos)} site={len(meta)}")
    livros = []
    for caminho, m in zip(arquivos, meta):
        base = os.path.basename(caminho)
        num, sigla = int(base[:2]), base[3:6]
        if num != m["n"]:
            sys.exit("ordem dos livros: " + base)
        es = json.load(open(caminho, encoding="utf-8"))
        site = {q["id"]: q for q in todas[num]}
        perguntas = []
        for q in es:
            s = site[q["id"]]
            item = {k: q[k] for k in CAMPOS}
            item["verse"] = s["v"]
            item["text"] = s["t"]
            perguntas.append(item)
        livros.append({"num": num, "sigla": sigla, "nome": m["nome"], "testamento": m["t"], "perguntas": perguntas})
    total = sum(len(l["perguntas"]) for l in livros)
    dados = {"total": total, "livros": livros}
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    with open(SAIDA, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("/* Preguntas Biblicas - generado por ferramentas/gerar_dados.py desde dados/preguntas-es (66 JSON) "
                 "y los versiculos del sitio (Reina-Valera 1909, ortografia actualizada, dominio publico). No editar a mano. */\n")
        fh.write(PREFIXO + json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"livros={len(livros)} perguntas={total} saida={SAIDA}")


if __name__ == "__main__":
    main()
