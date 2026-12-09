# Preguntas Bíblicas – App para computadora Windows

Un juego de preguntas bíblicas gratis para su computadora con Windows: 1338 preguntas de los 66 libros de la Biblia.

## 🪟 [DESCARGAR PARA WINDOWS (haga clic aquí)](https://github.com/RomuloCSR/preguntas-biblicas-windows-app/releases/latest/download/PreguntasBiblicas-Windows.zip)

**Gratis • Sin anuncios • Funciona sin internet • Sin instalación • Siempre la versión más nueva**

**Compártala:** copie este enlace y envíelo:

```
https://github.com/RomuloCSR/preguntas-biblicas-windows-app/releases/latest/download/PreguntasBiblicas-Windows.zip
```

---

## Cómo usar (sin instalación)

1. Haga clic en **DESCARGAR PARA WINDOWS** arriba. Se descarga el archivo `PreguntasBiblicas-Windows.zip`.
2. En la carpeta *Descargas*, haga clic derecho en el archivo → **Extraer todo...** → **Extraer**.
3. Abra la carpeta `PreguntasBiblicas` y haga **doble clic** en `PreguntasBiblicas.exe`.

> Si aparece la pantalla azul **"Windows protegió su PC"**, haga clic en **Más información** y después en **Ejecutar de todas formas**.

### Para llevarla en una memoria USB

Copie la carpeta entera `PreguntasBiblicas` a la memoria USB. En cualquier computadora con Windows, abra la carpeta y haga doble clic en `PreguntasBiblicas.exe`.
Mantenga `PreguntasBiblicas.exe`, `WebView2Loader.dll` y la carpeta `ui` juntos en la misma carpeta; sin ellos la app no abre.

### ¿Es segura? (sobre "Windows protegió su PC")

Sí. Windows muestra este aviso con cualquier programa nuevo que no está firmado con un certificado pagado ni se vende en la Microsoft Store.

* La app es gratuita y no se vende en una tienda. Esa es la única razón del aviso.
* Funciona sin internet y no recoge datos.
* Todo el código está abierto en esta página, para que cualquiera lo compruebe.

### Requisitos

* **Windows 11** o un **Windows 10** actualizado (64 bits).
* **Microsoft Edge WebView2 Runtime**, que ya viene con Windows 10 y 11 actualizados. Si falta, la app le avisa.

---

## Lo que hace la app

* **1338 preguntas** de los 66 libros de la Biblia.
* Juegue **General**, **Antiguo Testamento**, **Nuevo Testamento** o **por libro**.
* **3 respuestas** y una es correcta. Si tiene dudas, la **pista** muestra el versículo.
* Después de responder, lea el **versículo** y el **aprendizaje**.
* **Resultado final** al terminar cada ronda y un próximo desafío, siempre un poco mayor.
* Las preguntas salen **sin repetir**, y su progreso se guarda en la computadora.
* **4 colores** y modo **claro u oscuro**.
* El botón **Recomendar la app** copia la invitación para pegarla en WhatsApp o en un correo.
* **Texto bíblico:** Reina-Valera 1909 (ortografía actualizada), una Biblia en español de dominio público. Solo se actualizó la ortografía del texto de 1909 (por ejemplo, «fué» pasó a «fue»); las palabras y el sentido no cambiaron. Proyecto: [reina-valera-1909-ortografia-actualizada](https://github.com/RomuloCSR/reina-valera-1909-ortografia-actualizada).
* **Gratis, sin anuncios, sin registro, sin recoger datos, y funciona sin internet.**

## Enlaces

* **Juegue en el sitio:** [biblialivre.app.br/preguntas-biblicas](https://www.biblialivre.app.br/preguntas-biblicas/)
* **Preguntas Bíblicas para celular Android:** [preguntas-biblicas-celular-android-apk](https://github.com/RomuloCSR/preguntas-biblicas-celular-android-apk)
* **Preguntas Bíblicas para Linux:** [preguntas-biblicas-linux-app](https://github.com/RomuloCSR/preguntas-biblicas-linux-app)

**¿Encontró un error?** Avise solo por GitHub, en la pestaña [Issues](https://github.com/RomuloCSR/preguntas-biblicas-windows-app/issues). Escriba el libro, la pregunta y lo que está mal.

**Donativos voluntarios al ministerio por PayPal:** rocosari@gmail.com

---

## Para desarrolladores

Todo lo que la app necesita está en este repositorio; no se lee nada de otras carpetas.

| Carpeta / archivo | Qué es |
|---|---|
| `ui/` | la pantalla de preguntas (HTML, CSS y JavaScript); `ui/dados/perguntas.js` se genera, no lo edite a mano |
| `windows/src/app.cpp` | la ventana de Windows (WebView2) que abre `ui/index.html` |
| `windows/kit/` | archivos del SDK Microsoft WebView2 (`WebView2.h` y `WebView2Loader.dll`) |
| `windows/compilar.ps1` / `windows/empacotar.ps1` | crean `PreguntasBiblicas.exe` / `release-1.1\PreguntasBiblicas-Windows.zip` |
| `windows/capturar-janela.ps1` / `windows/testar-indicar.ps1` | prueba: captura de la ventana real / prueba de "Recomendar la app" |
| `dados/preguntas-es/` | las preguntas, un archivo JSON por libro (01-GEN a 66-REV) |
| `dados/site/` | `livros.js` (nombres de los libros) y `todas.js` (referencia y texto del versículo), copiados del sitio |
| `fontes/rv1909-actualizada/` | el texto Reina-Valera 1909 con ortografía actualizada (CC0); vea su `LEIA-ME.md` |
| `ferramentas/gerar_dados.py` / `ferramentas/conferir_dados.py` | crean / comprueban `ui/dados/perguntas.js` desde `dados/` (y cada versículo contra `fontes/rv1909-actualizada/`) |
| `ferramentas/gerar-icones.ps1` | crea `windows/src/quiz.ico` desde `ui/imagens/icone.png` |
| `ferramentas/testes.ps1` | todas las pruebas: sorteo, capturas en Edge, la app real, palabras prohibidas |

**Compilar y comprobar** (PowerShell, en la raíz del repositorio; necesita GCC / MinGW-w64 con `g++` y `windres`, y WSL con Python 3 para los datos):

```powershell
wsl -e sh -c "python3 -B ferramentas/gerar_dados.py && python3 -B ferramentas/conferir_dados.py"
powershell -ExecutionPolicy Bypass -File windows\compilar.ps1
powershell -ExecutionPolicy Bypass -File windows\empacotar.ps1
powershell -ExecutionPolicy Bypass -File ferramentas\testes.ps1
```

La comprobación debe decir `RESULTADO: OK, iguais`. El zip va a `release-1.1\PreguntasBiblicas-Windows.zip` y las capturas a
`release-1.1\_capturas\` (los dos fuera de git). La app guarda sus datos en `%LOCALAPPDATA%\PreguntasBiblicas`.

## Licencia

El código y las preguntas están bajo la [GNU GPL v3](LICENSE). Los versículos bíblicos vienen de un texto de dominio público.
