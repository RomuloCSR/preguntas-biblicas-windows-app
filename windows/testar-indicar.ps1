# Teste: abre o PreguntasBiblicas.exe, toca em "Recomendar la app" (UI Automation) e confere a area de transferencia.
param([string]$Exe)
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms
Set-Clipboard -Value "vazio"
$p = Start-Process -FilePath $Exe -PassThru
$h = [IntPtr]::Zero
for ($i = 0; $i -lt 40 -and $h -eq [IntPtr]::Zero; $i++) { Start-Sleep -Milliseconds 250; $p.Refresh(); $h = $p.MainWindowHandle }
Start-Sleep -Seconds 4
$raiz = [Windows.Automation.AutomationElement]::FromHandle($h)
$cond = New-Object Windows.Automation.PropertyCondition ([Windows.Automation.AutomationElement]::ControlTypeProperty), ([Windows.Automation.ControlType]::Button)
$botao = $null
foreach ($b in $raiz.FindAll([Windows.Automation.TreeScope]::Descendants, $cond)) {
  if ($b.Current.Name -like "*Recomendar la app*") { $botao = $b; break }
}
if (-not $botao) { "BOTAO NAO ACHADO" } else {
  $botao.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke()
  Start-Sleep -Seconds 2
  $txt = Get-Clipboard -Raw
  if ($txt -like "Preguntas B*blicas - Sabidur*a y Conocimiento*Android (celular): https://github.com/RomuloCSR/preguntas-biblicas-celular-android-apk*Windows (computadora): https://github.com/RomuloCSR/preguntas-biblicas-windows-app*Linux (computadora): https://github.com/RomuloCSR/preguntas-biblicas-linux-app*Juegue en el sitio: https://www.biblialivre.app.br/preguntas-biblicas/*PayPal: rocosari@gmail.com*") { "COPIAR_OK" } else { "COPIAR_FALHOU: [$txt]" }
  ($txt -split "`n")[0]
}
$p.CloseMainWindow() | Out-Null; Start-Sleep -Seconds 2
if (-not $p.HasExited) { Stop-Process -Id $p.Id -Force }
"fechado: $($p.HasExited)"
