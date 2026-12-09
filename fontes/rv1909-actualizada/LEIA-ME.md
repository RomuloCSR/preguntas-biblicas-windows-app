# Reina-Valera 1909 (ortografía actualizada)

- `rv1909-ortografia-actualizada_vpl.txt`: o texto bíblico dos versículos do app. Mesmo formato do VPL original
  (`GEN 1:1 texto`, 31.102 linhas). Só a ortografia foi atualizada (ex.: "fué" -> "fue", "Josaphat" -> "Josafat");
  as palavras e o sentido são os da RV1909.
- De onde vem: projeto https://github.com/RomuloCSR/reina-valera-1909-ortografia-actualizada
  (arquivo `actualizada/rv1909-ortografia-actualizada_vpl.txt`, commit 9d71ea1), copiado em 09/12/2026.
- Licença: CC0 (domínio público), igual à RV1909 original.
- Uso no app: `dados/site/todas.js` (copiado do site 1.1) traz o texto de cada versículo já tirado deste VPL;
  `ferramentas/conferir_dados.py` confere que cada versículo do app é igual a este arquivo.
- O app 1.0 não tinha cópia do VPL original, então não há pasta `fontes/rv1909/`.
