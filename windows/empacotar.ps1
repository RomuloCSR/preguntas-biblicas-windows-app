# empacotar.ps1 - gera release-1.1\PreguntasBiblicas-Windows.zip (pasta PreguntasBiblicas com PreguntasBiblicas.exe,
# WebView2Loader.dll, ui\ e LEAME.txt). A pasta ui\ e copiada de ui\ (raiz do repositorio) a cada vez.
# Rode antes o compilar.ps1.
# Uso: powershell -ExecutionPolicy Bypass -File windows\empacotar.ps1 [nome-do-zip]

param([string]$Nome = "PreguntasBiblicas-Windows.zip")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$raiz  = (Resolve-Path "..").Path  # raiz deste repositorio
$pasta = "build\pacote\PreguntasBiblicas"
$saida = Join-Path $raiz "release-1.1"
$zip   = Join-Path $saida $Nome

Remove-Item -Recurse -Force "build\pacote" -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $pasta, $saida | Out-Null
Copy-Item "build\PreguntasBiblicas.exe", "kit\WebView2Loader.dll" $pasta
Copy-Item "..\ui" $pasta -Recurse

$leia = @"
Preguntas Bíblicas - Sabiduría y Conocimiento - App para Windows 1.1

Para abrir: haga doble clic en PreguntasBiblicas.exe.
No necesita instalación y funciona sin internet.
Para llevarla en una memoria USB: copie esta carpeta entera.

Si aparece "Windows protegió su PC":
haga clic en "Más información" y después en "Ejecutar de todas formas".
Este mensaje aparece porque la app es gratuita y no se vende en una tienda.

Texto bíblico: Reina-Valera 1909, ortografía actualizada (dominio público)
Solo se actualizó la ortografía; las palabras y el sentido no cambiaron:
https://github.com/RomuloCSR/reina-valera-1909-ortografia-actualizada
Proyecto abierto: https://github.com/RomuloCSR/preguntas-biblicas-windows-app
Sitio: https://www.biblialivre.app.br/preguntas-biblicas/
¿Encontró un error? Avise solo por GitHub, en la pestaña Issues.
Donativos voluntarios al ministerio por PayPal: rocosari@gmail.com
"@
[IO.File]::WriteAllText((Join-Path (Resolve-Path $pasta) "LEAME.txt"), $leia.Replace("`r`n", "`n").Replace("`n", "`r`n"), (New-Object Text.UTF8Encoding($true)))

Remove-Item $zip -ErrorAction SilentlyContinue
Compress-Archive -Path $pasta -DestinationPath $zip
Write-Host "Pronto: $zip ($([math]::Round((Get-Item $zip).Length/1MB,2)) MB)"
(Get-FileHash $zip -Algorithm SHA256).Hash.ToLower()
