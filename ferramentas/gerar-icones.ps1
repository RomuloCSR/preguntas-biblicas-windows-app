# Preguntas Biblicas para Windows 1.0: gera o icone a partir do icone do site (ui\imagens\icone.png, 256 px).
#   windows\src\quiz.ico (16 a 256 px)
# Uso (na raiz do repositorio): powershell -ExecutionPolicy Bypass -File ferramentas\gerar-icones.ps1
Add-Type -AssemblyName System.Drawing
$app = Split-Path -Parent $PSScriptRoot  # raiz deste repositorio
$origem = Join-Path $app 'ui\imagens\icone.png'
$grande = [Drawing.Image]::FromFile($origem)
function Novo([int]$n) {
  $bmp = New-Object Drawing.Bitmap $n, $n, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([Drawing.Color]::Transparent)
  return @($bmp, $g)
}
function Bytes($bmp) { $ms = New-Object IO.MemoryStream; $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose(); return ,$ms.ToArray() }
function Inteiro([int]$n) { $b, $g = Novo $n; $g.DrawImage($grande, 0, 0, $n, $n); $g.Dispose(); return ,(Bytes $b) }
# Windows: .ico com imagens PNG dentro
$tamanhos = 16, 24, 32, 48, 64, 128, 256
$imgs = @(); foreach ($t in $tamanhos) { $imgs += ,(Inteiro $t) }
$ico = New-Object IO.MemoryStream
$w = New-Object IO.BinaryWriter $ico
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$tamanhos.Count)
$pos = 6 + 16 * $tamanhos.Count
for ($i = 0; $i -lt $tamanhos.Count; $i++) {
  $t = $tamanhos[$i]; $b = if ($t -ge 256) { 0 } else { $t }
  $w.Write([byte]$b); $w.Write([byte]$b); $w.Write([byte]0); $w.Write([byte]0)
  $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$imgs[$i].Length); $w.Write([uint32]$pos)
  $pos += $imgs[$i].Length
}
foreach ($x in $imgs) { $w.Write($x) }
$w.Flush()
$destIco = Join-Path $app 'windows\src\quiz.ico'
[IO.File]::WriteAllBytes($destIco, $ico.ToArray())
"$destIco  $($ico.Length) bytes"

$grande.Dispose()
